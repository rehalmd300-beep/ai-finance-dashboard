/**
 * Gemini Insights Engine for natural language financial advice.
 * Uses Google Gemini 1.5 Flash via direct REST API for intelligent insights.
 */

console.log("AI ENGINE: API KEY EXISTS:", !!process.env.GEMINI_API_KEY);

/**
 * Generates financial insights using the Financial Guardian AI model.
 * @param {Object} predictionContext - Context including budget status and behavior.
 * @param {String} role - User role.
 * @param {String} language - Target language for response.
 */
export async function generateInsights(predictionContext, role, confidence, language = 'en') {
  console.log("AI INSIGHTS REQUEST RECEIVED");
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
      console.warn("AI ENGINE: GEMINI_API_KEY not configured.");
      return fallbackInsights(predictionContext, role, language);
  }

  const { 
    budget_status, 
    behavior_profile, 
    predictions, 
    current_month_data 
  } = predictionContext;

  const langMap = { 'en': 'English', 'hi': 'Hindi', 'te': 'Telugu' };
  const selectedLanguage = langMap[language] || 'English';

  const prompt = `
    You are a professional financial assistant.
    Analyze the user's income and expense data below.

    IMPORTANT:
    - Respond ONLY in this language: ${selectedLanguage}
    - Do NOT use English unless the language is "English"
    - Use simple, natural, user-friendly sentences

    DATA CONTEXT:
    - User Role: ${role}
    - Current Income: ₹${current_month_data.income.toFixed(2)}
    - Current Expenses: ₹${current_month_data.expenses.toFixed(2)}
    - Safe Monthly Limit: ₹${budget_status.safeLimit.toFixed(2)}
    - Predicted Next Month Expense: ₹${budget_status.safeLimit.toFixed(2)}
    - Financial Health Score: ${behavior_profile.healthScore}/100

    ANALYSIS TASKS:
    1. Explain if they are overspending or saving well based on real data.
    2. If overspending -> warn clearly.
    3. If healthcare/medical spending is high -> suggest emergency planning.
    4. Provide a smart saving plan (5-6 actionable steps).

    Return ONLY a valid JSON object with these keys:
    {
      "guardian_summary": "Short summary of financial status",
      "risk_level": "SAFE" | "WARNING" | "RISK",
      "action_plan": ["Insight 1", "Insight 2", ...],
      "risk_alerts": ["Alert 1", ...],
      "savings_opportunities": ["Positive Sign 1", ...],
      "saving_plan": ["Action 1", "Action 2", "Action 3", "Action 4", "Action 5"],
      "explanation": "Brief reasoning"
    }
    
    Ensure ALL string values in the JSON are in ${selectedLanguage}.
  `;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash-latest:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const jsonStr = text.replace(/```json|```/g, '').trim();
    console.log("GEMINI INSIGHTS RESPONSE RECEIVED (JSON)");
    try {
      return JSON.parse(jsonStr);
    } catch (parseError) {
      console.error("Invalid JSON from Gemini (Insights):", jsonStr);
      return fallbackInsights(predictionContext, role, language);
    }
  } catch (error) {
    console.error("Gemini API Error (Insights):", error);
    return fallbackInsights(predictionContext, role, language);
  }
}

/**
 * Enhanced localized fallback if Gemini API fails.
 */
function fallbackInsights(predictionContext, role, language) {
  const { budget_status, behavior_profile } = predictionContext;
  
  const fallbacks = {
    en: {
      summary: `Your financial health score is ${behavior_profile.healthScore}/100. Currently in ${budget_status.status} mode.`,
      plan: [`Keep daily spending below ₹${budget_status.dailySafeSpend.toFixed(2)} to stay within budget.`, "Review highest expenses."],
      opportunities: ["Positive Sign: Consistent tracking.", "Automated savings."],
      saving_plan: ["Build an emergency fund.", "Track daily expenses.", "Reduce non-essential shopping.", "Save 20% of income.", "Invest in mutual funds."],
      explanation: "Fallback insights generated locally."
    },
    hi: {
      summary: `आपका वित्तीय स्वास्थ्य स्कोर ${behavior_profile.healthScore}/100 है। वर्तमान में ${budget_status.status} मोड में है।`,
      plan: [`बजट के भीतर रहने के लिए दैनिक खर्च ₹${budget_status.dailySafeSpend.toFixed(2)} से कम रखें।`, "उच्चतम खर्चों की समीक्षा करें।"],
      opportunities: ["सकारात्मक संकेत: लगातार ट्रैकिंग।", "स्वचालित बचत।"],
      saving_plan: ["आपातकालीन निधि बनाएं।", "दैनिक खर्चों को ट्रैक करें।", "गैर-जरूरी खरीदारी कम करें।", "आय का 20% बचाएं।", "म्यूचुअल फंड में निवेश करें।"],
      explanation: "स्थानीय रूप से उत्पन्न फॉलबैक अंतर्दृष्टि।"
    },
    te: {
      summary: `మీ ఆర్థిక ఆరోగ్య స్కోర్ ${behavior_profile.healthScore}/100. ప్రస్తుతం ${budget_status.status} మోడ్‌లో ఉంది.`,
      plan: [`బడ్జెట్‌లో ఉండటానికి రోజువారీ ఖర్చులను ₹${budget_status.dailySafeSpend.toFixed(2)} కంటే తక్కువగా ఉంచండి.`, "అత్యధిక ఖర్చులను సమీక్షించండి."],
      opportunities: ["సానుకూల సంకేతం: స్థిరమైన ట్రాకింగ్.", "ఆటోమేటెడ్ సేవింగ్స్."],
      saving_plan: ["అత్యవసర నిధిని నిర్మించండి.", "రోజువారీ ఖర్చులను ట్రాక్ చేయండి.", "అనవసరమైన షాపింగ్‌ను తగ్గించండి.", "ఆదాయంలో 20% ఆదా చేయండి.", "మ్యూచువల్ ఫండ్స్‌లో పెట్టుబడి పెట్టండి."],
      explanation: "స్థానికంగా రూపొందించబడిన ఫాల్‌బ్యాక్ అంతర్దృష్టులు."
    }
  };

  const f = fallbacks[language] || fallbacks.en;

  return {
    guardian_summary: f.summary,
    risk_level: budget_status.status === "SAFE" ? "SAFE" : "WARNING",
    action_plan: f.plan,
    risk_alerts: [],
    savings_opportunities: f.opportunities,
    saving_plan: f.saving_plan,
    explanation: f.explanation
  };
}
