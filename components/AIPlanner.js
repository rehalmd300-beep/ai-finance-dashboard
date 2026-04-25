'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';

export default function AIPlanner({ transactions, role }) {
  const { t, language } = useLanguage();
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (transactions && transactions.length > 0) {
      generatePlan();
    }
  }, [transactions]);

  const generatePlan = async () => {
    setLoading(true);
    
    setTimeout(() => {
      const incomeTxs = transactions.filter(t => t.type === 'Income');
      const expenseTxs = transactions.filter(t => t.type === 'Expense');
      
      const totalIncome = incomeTxs.reduce((sum, t) => sum + t.amount, 0);
      const totalExpenses = expenseTxs.reduce((sum, t) => sum + t.amount, 0);
      
      const predictedTotal = totalExpenses * 1.1; // 10% expected growth
      const savingsTarget = totalIncome * 0.2; // 20% savings rule
      
      const categorySums = {};
      expenseTxs.forEach(tx => {
        categorySums[tx.category] = (categorySums[tx.category] || 0) + tx.amount;
      });
      
      // Top 5 highest categories, suggest 10% cut
      const recommendedBudget = Object.keys(categorySums)
        .map(cat => ({ category: cat, limit: categorySums[cat] * 0.9 }))
        .sort((a, b) => b.limit - a.limit)
        .slice(0, 5);
      
      const recommendations = [];
      if (totalExpenses > totalIncome && totalIncome > 0) {
        recommendations.push(t('ai_planner.rec_overspending') || "Critical: Your expenses exceed your income. Immediate reduction in discretionary spending is needed.");
      } else if (totalIncome > 0) {
        recommendations.push(t('ai_planner.rec_safe') || "You are spending within your means. Maintain your current budget.");
      }
      
      if (totalExpenses > 0) {
         recommendations.push(t('ai_planner.rec_cutback') || "Consider cutting back on top spending categories by 10% to boost your savings.");
      }
      recommendations.push(t('ai_planner.rec_automate') || "Automate your savings by setting aside 20% of your income at the start of the month.");
      
      setPrediction({
        predictedTotal,
        savingsTarget,
        recommendedBudget,
        recommendations
      });
      setLoading(false);
    }, 600);
  };

  if (!transactions || transactions.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>{t('ai_planner.no_transactions_title') || "AI Planner"}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{t('ai_planner.no_transactions') || "Add transactions to see insights"}</p>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{t('ai_planner.title') || "AI Financial Planner"}</h2>
        <button onClick={generatePlan} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }} disabled={loading}>
          {loading ? (t('ai_planner.analyzing') || "Analyzing...") : (t('ai_planner.refresh') || "Refresh")}
        </button>
      </div>

      {prediction ? (
        <div className="animate-slide-up">
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
            {t('ai_planner.subtitle_start') || "Personalized plan for "}{t(`roles.${role?.toLowerCase()}`) || role}{t('ai_planner.subtitle_end') || ""}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {/* Prediction Card */}
            <div style={{ padding: '1.5rem', backgroundColor: 'var(--surface-color)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', borderLeft: '4px solid #ef4444' }}>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{t('ai_planner.est_spending') || "Est. Next Month Spending"}</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                ₹{prediction.predictedTotal.toFixed(2)}
              </div>
            </div>

            {/* Savings Target Card */}
            <div style={{ padding: '1.5rem', backgroundColor: 'var(--surface-color)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', borderLeft: '4px solid #10b981' }}>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{t('ai_planner.savings_target') || "Monthly Savings Target"}</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                ₹{prediction.savingsTarget.toFixed(2)}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
            
            {/* Budget Plan Card */}
            <div style={{ padding: '1.5rem', backgroundColor: 'rgba(99, 102, 241, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: 'var(--primary-color)' }}>{t('ai_planner.recommended_limits') || "Recommended Limits"}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {prediction.recommendedBudget.length > 0 ? prediction.recommendedBudget.map(cat => (
                  <div key={cat.category} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>{t(`categories.${cat.category}`) || cat.category}</span>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>{t('ai_planner.limit') || "Limit"}: ₹{cat.limit.toFixed(2)}</span>
                  </div>
                )) : <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('ai_planner.log_more') || "Log more expenses"}</span>}
              </div>
            </div>

            {/* Financial Recommendations List */}
            <div style={{ padding: '1.5rem', backgroundColor: 'var(--surface-color)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: 'var(--text-primary)' }}>{t('ai_planner.financial_insights') || "Actionable Plan"}</h3>
              <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', margin: 0 }}>
                {prediction.recommendations.map((rec, i) => (
                  <li key={i} style={{ lineHeight: '1.5' }}>{rec}</li>
                ))}
              </ul>
            </div>
          </div>

        </div>
      ) : (
        <div style={{ padding: '3rem', textAlign: 'center' }}>
          {loading ? (
             <div style={{ color: 'var(--primary-color)' }}>{t('ai_planner.running') || "Running prediction engine..."}</div>
          ) : (
             <p style={{ color: 'var(--text-secondary)' }}>{t('ai_planner.no_prediction') || "No prediction generated."}</p>
          )}
        </div>
      )}
    </div>
  );
}
