import dbConnect from '@/lib/mongodb';
import Cibil from '@/models/Cibil';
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

const calculateCibilScore = (transactions, manualConfig) => {
    // 1. Group transactions by month
    const monthlyData = {};
    const sortedTransactions = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));

    sortedTransactions.forEach(t => {
        const monthKey = new Date(t.date).toISOString().substring(0, 7);
        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = { income: 0, expense: 0, emi: 0, discretionary: 0 };
        }
        if (t.type === 'Income') {
            monthlyData[monthKey].income += t.amount;
        } else {
            monthlyData[monthKey].expense += t.amount;
            if (t.category === 'EMI / Loans') {
                monthlyData[monthKey].emi += t.amount;
            } else if (!['Rent / Housing', 'Groceries', 'Utility Bills', 'Insurance', 'Taxes'].includes(t.category)) {
                monthlyData[monthKey].discretionary += t.amount;
            }
        }
    });

    const months = Object.keys(monthlyData).sort();
    
    // Base score initialization
    let currentScore = 650;
    const history = [];
    let runningAverageExpense = 0;

    months.forEach((month, idx) => {
        const data = monthlyData[month];
        
        // --- Outlier Prevention (Shock Protection) ---
        let effectiveExpense = data.expense;
        if (idx > 0 && runningAverageExpense > 0) {
            if (data.expense > runningAverageExpense * 2) {
                // Ignore abnormal spikes: treat as outlier and limit its impact
                effectiveExpense = runningAverageExpense * 1.5; 
            }
        }
        // Update running average for next iteration
        runningAverageExpense = ((runningAverageExpense * idx) + data.expense) / (idx + 1);

        const income = data.income;
        const emi = data.emi;
        const discretionary = data.discretionary;

        // Weights
        let wPayment = 0.35, wUtil = 0.25, wSavings = 0.15, wDiscipline = 0.15, wStability = 0.10;

        // --- Factors ---
        
        // 1. Payment Consistency (High Impact)
        // Assume consistent unless they have NO income but lots of EMIs
        let paymentScore = 1.0; 
        if (emi > 0 && income < emi) {
            paymentScore = 0.5; // Likely missing payments or taking debt
        }

        // 2. Credit Utilization (Hybrid)
        let utilScore = 1.0;
        if (manualConfig && manualConfig.creditLimit > 0) {
            // Using real credit data
            const utilization = (data.expense / manualConfig.creditLimit) * 100;
            if (utilization > 50) utilScore = 0.3;
            else if (utilization > 30) utilScore = 0.7;
            else utilScore = 1.0;
        } else {
            // Fallback approximation
            // Estimated utilization based on non-essential subset vs income
            let estUtil = income > 0 ? (discretionary / income) * 100 : (discretionary > 0 ? 100 : 0);
            estUtil = Math.min(estUtil, 60); // Cap at 60%
            
            if (estUtil > 40) utilScore = 0.5;
            else if (estUtil > 20) utilScore = 0.8;
            else utilScore = 1.0;

            // Reduce weight since it's an estimate
            wUtil = 0.15;
            wPayment = 0.40;
            wDiscipline = 0.20;
        }

        // 3. Savings Ratio
        let savingsScore = 0;
        if (income > 0) {
            const savingsRatio = (income - effectiveExpense) / income;
            if (savingsRatio >= 0.2) savingsScore = 1.0;
            else if (savingsRatio >= 0.1) savingsScore = 0.7;
            else if (savingsRatio >= 0) savingsScore = 0.4;
            else savingsScore = 0.0;
        } else if (effectiveExpense > 0) {
            savingsScore = 0.0; // Negative savings
        } else {
            savingsScore = 0.5; // Neutral
        }

        // 4. Spending Discipline
        let disciplineScore = 1.0;
        if (idx > 0 && runningAverageExpense > 0) {
            if (effectiveExpense > runningAverageExpense * 1.2) disciplineScore = 0.4;
            else if (effectiveExpense > runningAverageExpense) disciplineScore = 0.7;
        }

        // 5. Income Stability
        let stabilityScore = 1.0;
        const prevIncome = idx > 0 ? monthlyData[months[idx-1]].income : 0;
        if (idx > 0 && prevIncome > 0) {
            if (income < prevIncome * 0.5) stabilityScore = 0.4; // Big income drop
        }

        // Compute Target Score for this month
        const factorSum = (paymentScore * wPayment) + (utilScore * wUtil) + (savingsScore * wSavings) + (disciplineScore * wDiscipline) + (stabilityScore * wStability);
        // Factor sum is 0.0 to 1.0. Map to 300-900 (range 600)
        let targetScore = 300 + (600 * factorSum);

        // --- Volatility Control: Smoothing (Moving Average) ---
        // Get last 3 months average for long term trend
        let last3Avg = currentScore;
        if (history.length > 0) {
            const recentHistory = history.slice(-3);
            last3Avg = recentHistory.reduce((sum, h) => sum + h.estimatedScore, 0) / recentHistory.length;
        }

        let smoothedScore = Math.round((0.7 * last3Avg) + (0.3 * targetScore));

        // --- Volatility Control: Score Change Limits ---
        let delta = smoothedScore - currentScore;
        if (delta > 15) delta = 15;
        if (delta < -20) delta = -20;

        currentScore = currentScore + delta;
        
        // Clamp bounds just in case
        if (currentScore > 900) currentScore = 900;
        if (currentScore < 300) currentScore = 300;

        history.push({ month, estimatedScore: currentScore, savingsScore, utilScore });
    });

    // Generate Insights and Alerts based on the last month's data
    const insights = [];
    const alerts = [];
    
    if (history.length > 0) {
        const lastData = history[history.length - 1];
        if (lastData.savingsScore < 0.5) {
            insights.push("low_savings");
        } else {
            insights.push("good_savings");
        }

        if (lastData.utilScore < 0.7) {
            alerts.push("high_utilization");
            insights.push("reduce_discretionary");
        }

        if (months.length > 1) {
            const monthData = monthlyData[months[months.length - 1]];
            const prevExp = runningAverageExpense;
            if (monthData.expense > prevExp * 1.5) {
               alerts.push("spending_spikes");
            }
        }
    } else {
        insights.push("need_more_data");
    }

    return {
        estimatedScore: currentScore,
        history,
        insights,
        alerts
    };
};

export async function GET(req) {
  try {
    await dbConnect();
    const userId = protect(req);

    const cibilDb = await Cibil.findOne({ user: userId });
    const transactions = await Transaction.find({ user: userId });

    const cibilResult = calculateCibilScore(transactions, cibilDb);

    let trend = 'stable';
    if (cibilResult.history.length >= 2) {
        const curr = cibilResult.history[cibilResult.history.length - 1].estimatedScore;
        const prev = cibilResult.history[cibilResult.history.length - 2].estimatedScore;
        if (curr > prev) trend = 'increasing';
        if (curr < prev) trend = 'decreasing';
    }

    const payload = {
        score: cibilResult.estimatedScore,
        trend,
        insights: cibilResult.insights,
        alerts: cibilResult.alerts,
        creditLimit: cibilDb ? cibilDb.creditLimit : null,
        history: cibilResult.history
    };

    return new Response(JSON.stringify({ success: true, data: payload }), { status: 200 });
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
    data.lastUpdated = new Date();

    const existingCibil = await Cibil.findOne({ user: userId });
    if (existingCibil) {
        const updated = await Cibil.findByIdAndUpdate(existingCibil._id, data, { new: true });
        return new Response(JSON.stringify({ success: true, data: updated }), { status: 200 });
    } else {
        const cibil = await Cibil.create(data);
        return new Response(JSON.stringify({ success: true, data: cibil }), { status: 201 });
    }
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: error.message }), { status: 400 });
  }
}
