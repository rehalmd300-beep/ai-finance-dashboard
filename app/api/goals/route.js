import dbConnect from '@/lib/mongodb';
import Goal from '@/models/Goal';
import Transaction from '@/models/Transaction';
import jwt from 'jsonwebtoken';

const protect = (req) => {
  let token;
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer')) {
    token = authHeader.split(' ')[1];
  }
  if (!token) throw new Error('Not authorized');
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    return decoded.id;
  } catch (error) {
    throw new Error('Not authorized');
  }
};

const getMonthsBetween = (d1, d2) => {
    let months;
    months = (d2.getFullYear() - d1.getFullYear()) * 12;
    months -= d1.getMonth();
    months += d2.getMonth();
    return months <= 0 ? 0 : months;
};

export async function GET(req) {
  try {
    await dbConnect();
    const userId = protect(req);

    // Fetch goals ordered by priority
    const priorityOrder = { 'High': 1, 'Medium': 2, 'Low': 3 };
    let goals = await Goal.find({ user: userId }).lean();
    goals.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    // Fetch transactions for AI savings calculation
    const transactions = await Transaction.find({ user: userId });
    
    // Calculate average true monthly savings
    let totalIncome = 0;
    let totalExpense = 0;
    const categoryExpenses = {};
    const monthsSet = new Set();

    transactions.forEach(t => {
       const monthKey = new Date(t.date).toISOString().substring(0, 7);
       monthsSet.add(monthKey);
       if (t.type === 'Income') {
           totalIncome += t.amount;
       } else {
           totalExpense += t.amount;
           categoryExpenses[t.category] = (categoryExpenses[t.category] || 0) + t.amount;
       }
    });

    const numMonths = Math.max(monthsSet.size, 1);
    const avgMonthlyIncome = totalIncome / numMonths;
    const avgMonthlyExpense = totalExpense / numMonths;
    const avgMonthlySavings = avgMonthlyIncome - avgMonthlyExpense; // Allow negative for raw logic

    // Calculate last 3 months average for trend analysis
    const sortedServiceMonths = Array.from(monthsSet).sort().reverse();
    const last3Months = sortedServiceMonths.slice(0, 3);
    let last3Income = 0;
    let last3Expense = 0;
    
    transactions.forEach(t => {
      const mKey = new Date(t.date).toISOString().substring(0, 7);
      if (last3Months.includes(mKey)) {
        if (t.type === 'Income') last3Income += t.amount;
        else last3Expense += t.amount;
      }
    });
    
    const count3 = Math.max(last3Months.length, 1);
    const avgLast3MonthsSavings = (last3Income - last3Expense) / count3;

    // Sort categories to find discretionary spending recommendations
    const sortedCategories = Object.keys(categoryExpenses).sort((a, b) => categoryExpenses[b] - categoryExpenses[a]);
    const topDiscretionary = sortedCategories.find(c => ['Entertainment', 'Shopping', 'Personal Care', 'Food / Dining', 'Miscellaneous'].includes(c));

    const enrichedGoals = goals.map(goal => {
        const now = new Date();
        const targetDate = new Date(goal.targetDate);
        let monthsRemaining = getMonthsBetween(now, targetDate);
        if (monthsRemaining === 0) monthsRemaining = 1; // Prevent division by zero

        const amountRemaining = Math.max(goal.targetAmount - goal.savedAmount, 0);
        const requiredMonthly = amountRemaining / monthsRemaining;
        
        const isRealistic = avgMonthlySavings >= requiredMonthly;
        let realisticMonths = 0;
        if (avgMonthlySavings > 0) {
            realisticMonths = Math.ceil(amountRemaining / avgMonthlySavings);
        }

        const alerts = [];
        const insights = [];

        if (amountRemaining === 0) {
            alerts.push({ key: "reached_goal", params: { name: goal.name } });
        } else {
            insights.push({ key: "need_to_save", params: { amount: requiredMonthly.toFixed(2) } });
            
            if (isRealistic) {
                alerts.push({ key: "on_track", params: { name: goal.name } });
            } else {
                alerts.push({ key: "falling_behind", params: { name: goal.name, required: requiredMonthly.toFixed(0), avg: avgMonthlySavings.toFixed(0) } });
                
                if (realisticMonths > 0) {
                    insights.push({ key: "realistic_months", params: { months: realisticMonths, target: monthsRemaining } });
                } else {
                    insights.push({ key: "negative_savings" });
                }
                
                if (topDiscretionary) {
                    const topAvg = categoryExpenses[topDiscretionary] / numMonths;
                    insights.push({ key: "reduce_category", params: { category: topDiscretionary, amount: topAvg.toFixed(0) } });
                }
            }
        }

        return {
            ...goal,
            monthsRemaining,
            requiredMonthly,
            avgMonthlySavings,
            isRealistic,
            realisticMonths,
            alerts,
            insights
        };
    });

    return new Response(JSON.stringify({ 
      success: true, 
      data: enrichedGoals, 
      avgMonthlySavings: Math.max(avgMonthlySavings, 0),
      avgLast3MonthsSavings 
    }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: error.message }), { status: 401 });
  }
}

export async function POST(req) {
  try {
    await dbConnect();
    const userId = protect(req);
    const data = await req.json();
    data.user = userId;

    const goal = await Goal.create(data);
    return new Response(JSON.stringify({ success: true, data: goal }), { status: 201 });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: error.message }), { status: 400 });
  }
}

export async function PUT(req) {
    try {
      await dbConnect();
      const userId = protect(req);
      const data = await req.json();
      
      const { searchParams } = new URL(req.url);
      const id = searchParams.get('id');
      if (!id) return new Response(JSON.stringify({ success: false, error: 'Missing ID' }), { status: 400 });

      // If user is allocating savings manually
      if (data.addSavings) {
          const goal = await Goal.findOne({ _id: id, user: userId });
          goal.savedAmount += Number(data.addSavings);
          await goal.save();
          return new Response(JSON.stringify({ success: true, data: goal }), { status: 200 });
      } else {
          // Standard update
          const goal = await Goal.findOneAndUpdate({ _id: id, user: userId }, data, { new: true });
          return new Response(JSON.stringify({ success: true, data: goal }), { status: 200 });
      }
    } catch (error) {
      return new Response(JSON.stringify({ success: false, error: error.message }), { status: 400 });
    }
}

export async function DELETE(req) {
    try {
      await dbConnect();
      const userId = protect(req);
      
      const { searchParams } = new URL(req.url);
      const id = searchParams.get('id');
      if (!id) return new Response(JSON.stringify({ success: false, error: 'Missing ID' }), { status: 400 });
  
      await Goal.findOneAndDelete({ _id: id, user: userId });
      return new Response(JSON.stringify({ success: true, data: {} }), { status: 200 });
    } catch (error) {
      return new Response(JSON.stringify({ success: false, error: error.message }), { status: 400 });
    }
}
