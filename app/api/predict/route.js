import dbConnect from '@/lib/mongodb';
import Transaction from '@/models/Transaction';
import jwt from 'jsonwebtoken';
import { generateInsights } from '@/lib/ml/gemini_engine';

const protect = (req) => {
  let token;
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer')) token = authHeader.split(' ')[1];
  if (!token) throw new Error('Not authorized');
  return jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
};

export async function POST(req) {
  try {
    await dbConnect();
    const user = protect(req);
    const { role, language = 'en' } = await req.json();

    // Fetch user transactions from MongoDB
    const transactions = await Transaction.find({ user: user.id });

    if (!transactions || transactions.length < 5) {
      return Response.json({ 
        success: false, 
        error: 'Insufficient data for AI Financial Guardian',
        details: 'Please log at least 5 transactions.' 
      }, { status: 400 });
    }

    console.log("INSIGHTS API: REQUEST RECEIVED FROM USER:", user.id);
    console.log("API KEY EXISTS:", !!process.env.GEMINI_API_KEY);

    // Build context for Gemini based on real transaction data
    const expenses = transactions.filter(t => t.type === 'Expense');
    const incomes = transactions.filter(t => t.type === 'Income');
    
    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
    const totalIncome = incomes.reduce((sum, t) => sum + t.amount, 0);
    
    // Simple heuristic for safe limit if not provided
    const safeLimit = totalIncome > 0 ? totalIncome * 0.8 : totalExpenses * 1.2;

    // Call the FastAPI ML Service
    const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';
    
    const mlPredictionPromise = fetch(`${ML_SERVICE_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: user.id
      }),
    });

    // Timeout protection for ML Service
    const mlTimeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('ML service is currently unavailable or timed out')), 5000)
    );

    let mlResult = null;
    try {
      const mlResponse = await Promise.race([mlPredictionPromise, mlTimeoutPromise]);
      if (mlResponse.ok) {
        mlResult = await mlResponse.json();
      } else {
        console.warn("ML Service error response:", await mlResponse.text());
      }
    } catch (mlError) {
      console.warn("ML Service unavailable, falling back to basic projection:", mlError.message);
    }

    const predictedExpense = mlResult?.predicted_expense || (totalExpenses * 1.05);
    const confidence = mlResult?.confidence || "MEDIUM";
    const anomalyDetected = mlResult?.anomaly_detected || false;
    const modelUsedEngine = mlResult?.reasoning ? mlResult.reasoning[0] : "Rule-based Fallback";
    const mlWarning = mlResult?.warning || "";

    const predictionContext = {
      budget_status: {
        safeLimit: safeLimit,
        remainingBalance: safeLimit - predictedExpense,
        status: predictedExpense > safeLimit ? "OVERSPENDING" : "SAFE",
        usagePercentage: (predictedExpense / safeLimit) * 100,
        dailySafeSpend: safeLimit / 30
      },
      behavior_profile: {
        healthScore: Math.min(100, Math.max(0, (totalIncome - predictedExpense) / (totalIncome || 1) * 100)),
        growthRate: 2.5,
        savingsRate: totalIncome > 0 ? ((totalIncome - predictedExpense) / totalIncome * 100) : 0,
        anomalies: anomalyDetected ? ["Unusual spending detected by ML model"] : [],
        riskScore: predictedExpense > safeLimit ? "MEDIUM" : "LOW"
      },
      current_month_data: {
        income: totalIncome,
        expenses: totalExpenses,
        balance: totalIncome - totalExpenses
      }
    };

    // Timeout protection for Gemini
    const geminiTimeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('AI service is currently unavailable or timed out')), 15000)
    );

    try {
      const insightsPromise = generateInsights(predictionContext, role || "User", 0.9, language);
      const aiResult = await Promise.race([insightsPromise, geminiTimeoutPromise]);
      
      console.log("INSIGHTS API: GEMINI RESPONSE RECEIVED");

      return Response.json({ 
        success: true, 
        data: {
            predicted_expense: predictedExpense,
            predicted_daily_expenses: mlResult?.predicted_daily_expenses || [],
            confidence: confidence,
            anomaly_detected: anomalyDetected,
            warning: mlWarning || aiResult.risk_alerts?.[0] || "",
            recommended_budget: mlResult?.recommended_budget || safeLimit,
            budget_status: aiResult.risk_level || (predictedExpense > safeLimit ? "RISK" : "SAFE"),
            insights: mlResult?.insights ? [...mlResult.insights, ...(aiResult.action_plan || [])] : (aiResult.action_plan || []),
            saving_plan: mlResult?.saving_plan ? [...mlResult.saving_plan, ...(aiResult.savings_opportunities || [])] : (aiResult.savings_opportunities || []),
            reasoning: [
               aiResult.guardian_summary,
               `Scan confidence: ${confidence === 'HIGH' ? '90%' : '70%'}`,
               `Prediction Engine: ${modelUsedEngine}`,
               `Insights Engine: Gemini 1.5 Flash`
            ],
            last_updated: new Date().toISOString()
        }
      }, { status: 200 });

    } catch (aiError) {
      console.error("GEMINI ERROR:", aiError);
      
      // If Gemini fails but ML service succeeded, still return ML data
      if (mlResult) {
          return Response.json({
              success: true,
              data: {
                  ...mlResult,
                  reasoning: mlResult.reasoning || ["ML Prediction Successful, Insights AI failed"],
                  warning: "AI insights generation failed. Displaying core prediction models.",
                  last_updated: new Date().toISOString()
              }
          }, { status: 200 });
      }

      return Response.json({ 
        success: false, 
        error: 'AI analysis failed',
        details: aiError.message.includes('timeout') ? 'AI service timed out. Try again.' : aiError.message
      }, { status: aiError.message.includes('timeout') ? 504 : 500 });
    }

  } catch (error) {
    console.error("FULL ERROR:", error);
    return Response.json({ 
      success: false, 
      error: 'Internal system error during prediction',
      details: error.message 
    }, { status: 500 });
  }
}
