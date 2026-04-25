'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';

export default function AIInsights({ transactions, role }) {
  const { t, language } = useLanguage();

  const localeMap = {
    en: "en-IN",
    hi: "hi-IN",
    te: "te-IN"
  };

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const generateAIPrediction = () => {
    if (!transactions || transactions.length === 0) {
      setData({ empty: true });
      return;
    }

    setLoading(true);

    // Simulate short processing for better UX
    setTimeout(() => {
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      // Filter current month expenses
      const currentMonthExpenses = transactions.filter(t => {
        if (t.type !== 'Expense') return false;
        const d = new Date(t.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      });

      // Step 1: Basic Calculations
      const totalIncome = transactions
        .filter(t => t.type === 'Income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const totalExpenses = currentMonthExpenses.reduce((sum, t) => sum + t.amount, 0);

      // Get unique days tracked this month
      const uniqueDays = new Set(currentMonthExpenses.map(t => new Date(t.date).toDateString())).size || 1;
      const dailyAvg = totalExpenses / uniqueDays;

      // Step 2: Prediction with Trend Adjustment
      let predictedExpense = dailyAvg * 30;
      
      // Trend: Last 7 days vs Average
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(now.getDate() - 7);
      const last7DaysExpenses = currentMonthExpenses.filter(t => new Date(t.date) >= sevenDaysAgo);
      const last7DaysTotal = last7DaysExpenses.reduce((sum, t) => sum + t.amount, 0);
      const last7DaysAvg = last7DaysTotal / 7;

      if (last7DaysAvg > dailyAvg) {
        predictedExpense *= 1.1; // 10% increase for upward trend
      }

      // Step 3: Expected Savings
      const expectedSavings = totalIncome - predictedExpense;

      // Step 4: Financial Status
      let financialStatus = "SAFE";
      if (expectedSavings < 0) {
        financialStatus = "RISK";
      } else if (expectedSavings < totalIncome * 0.2) {
        financialStatus = "WARNING";
      }

      // Step 5: Category Analysis
      const catTotals = {};
      currentMonthExpenses.forEach(t => {
        catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
      });

      let highestCat = null;
      let highestAmt = 0;
      for (const cat in catTotals) {
        if (catTotals[cat] > highestAmt) {
          highestAmt = catTotals[cat];
          highestCat = cat;
        }
      }

      // Insights & Plan Arrays
      const insights = [];
      const goodSigns = [];
      const savingPlan = [];

      // Logic for Insights
      if (highestCat) {
        const catPercent = (highestAmt / (totalIncome || 1)) * 100;
        if (highestCat.toLowerCase().includes('med') || highestCat.toLowerCase().includes('health')) {
          insights.push(`🏥 ${t(`category.${highestCat}`)}: ${t("ai_planner.medical_note")}`);
        } else if (catPercent > 30) {
          insights.push(`⚠️ ${t("ai_planner.overspending_category").replace('{category}', t(`category.${highestCat}`))} (${catPercent.toFixed(1)}% ${t("dash.income")})`);
        }
      }

      if (last7DaysAvg > dailyAvg) {
        insights.push(`📈 ${t("ai_planner.trend_alert")}`);
      }

      const dailyLimit = Math.max(0, (totalIncome - (totalExpenses * 0.5)) / 30);
      insights.push(`📌 ${t("ai_planner.daily_limit_suggestion")}: ₹${dailyLimit.toFixed(0)}`);

      // Good Signs
      if (financialStatus === "SAFE") {
        goodSigns.push(`💰 ${t("ai_planner.saving_positive")}`);
      }
      if (totalIncome > totalExpenses) {
        goodSigns.push(`✅ ${t("ai_planner.positive_cashflow")}`);
      }

      // Saving Plan (Step 7)
      savingPlan.push(`🛡️ ${t("ai_planner.emergency_fund")}`);
      if (highestCat && !highestCat.toLowerCase().includes('med')) {
        savingPlan.push(`📉 ${t("ai_planner.reduce_cat").replace('{category}', t(`category.${highestCat}`))} ${t("ai_planner.by_percent")}`);
      }
      savingPlan.push(`📊 ${t("ai_planner.budget_rule")}`);
      savingPlan.push(`✂️ ${t("ai_planner.cut_subs")}`);
      savingPlan.push(`🎯 ${t("ai_planner.target_savings")}`);

      setData({
        empty: false,
        predictedExpense,
        expectedSavings,
        financialStatus,
        insights,
        goodSigns,
        savingPlan
      });
      setLoading(false);
    }, 600);
  };

  useEffect(() => {
    generateAIPrediction();
  }, [transactions, language]);

  if (!transactions || transactions.length === 0 || (data && data.empty)) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--text-primary)' }}>➡️ {t("financial_insights")}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{t("ai_planner.add_expenses_generate")}</p>
      </div>
    );
  }

  if (loading) return (
    <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
      <div className="ai-loader" style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>🛡️ {t("ai_planner.analyzing_patterns")}</div>
      <div className="progress-bar-loading" style={{ height: '4px', background: 'var(--primary-color)', animation: 'pulse 1.5s infinite' }} />
    </div>
  );

  if (!data) return null;

  const statusColor = data.financialStatus === "SAFE" ? "#10b981" : data.financialStatus === "WARNING" ? "#f59e0b" : "#ef4444";

  return (
    <div className="glass-panel animate-slide-up" style={{ padding: '2rem' }}>
      
      {/* TITLE */}
      <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        ➡️ {t("financial_insights")}
      </h2>
      
      {/* 3 COLUMN STATS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Next Month Estimate */}
        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '8px', borderLeft: '4px solid #ef4444' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{t("next_month_estimate")}</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
            ₹{Math.round(data.predictedExpense).toLocaleString(localeMap[language] || "en-IN")}
          </div>
        </div>

        {/* Expected Savings */}
        <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '8px', borderLeft: `4px solid ${data.expectedSavings > 0 ? '#10b981' : '#f59e0b'}` }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{t("expected_savings")}</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
            ₹{Math.round(data.expectedSavings).toLocaleString(localeMap[language] || "en-IN")}
          </div>
        </div>

        {/* Financial Status */}
        <div style={{ padding: '1rem', background: `rgba(${statusColor === '#10b981' ? '16, 185, 129' : statusColor === '#f59e0b' ? '245, 158, 11' : '239, 68, 68'}, 0.05)`, borderRadius: '8px', borderLeft: `4px solid ${statusColor}` }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{t("financial_status")}</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: statusColor }}>
            {t(`ai_planner.${data.financialStatus.toLowerCase()}`)}
          </div>
        </div>

      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
        
        {/* ⚠️ Insights */}
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>⚠️</span> {t("ai_planner.insights")}
          </h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {data.insights.length > 0 ? data.insights.map((insight, i) => (
              <li key={i} style={{ fontSize: '0.9rem', color: 'var(--text-primary)', padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '6px', borderLeft: '3px solid #ef4444' }}>
                {insight}
              </li>
            )) : (
              <li style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{t("ai_planner.no_warnings")}</li>
            )}
          </ul>
        </div>

        {/* 👍 Good Signs */}
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>👍</span> {t("ai_planner.good_signs")}
          </h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {data.goodSigns.length > 0 ? data.goodSigns.map((sign, i) => (
              <li key={i} style={{ fontSize: '0.9rem', color: 'var(--text-primary)', padding: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '6px', borderLeft: '3px solid #10b981' }}>
                {sign}
              </li>
            )) : (
              <li style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{t("ai_planner.no_positive_signs")}</li>
            )}
          </ul>
        </div>

      </div>

      {/* 💡 Smart Saving Plan */}
      <div>
        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>💡</span> {t("ai_planner.smart_saving_plan")}
        </h3>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {data.savingPlan.length > 0 ? data.savingPlan.map((plan, i) => (
            <li key={i} style={{ fontSize: '0.9rem', color: 'var(--text-primary)', padding: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '6px', borderLeft: '3px solid #3b82f6' }}>
              {plan}
            </li>
          )) : (
            <li style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{t("ai_planner.no_saving_plan")}</li>
          )}
        </ul>
      </div>

    </div>
  );
}
