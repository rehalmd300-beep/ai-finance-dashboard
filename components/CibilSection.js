'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';

export default function CibilSection({ user }) {
  const { t, language } = useLanguage();
  const eligibleRoles = ['Employee', 'Freelancer / Self-Employed', 'Freelancer'];
  const isEligible = eligibleRoles.includes(user?.role);

  const [cibilData, setCibilData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [creditLimit, setCreditLimit] = useState('');

  useEffect(() => {
    if (isEligible) {
      fetchCibilData();
    } else {
      setLoading(false);
    }
  }, [isEligible]);

  const fetchCibilData = async () => {
    try {
      const res = await fetch('/api/cibil', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (data.success && data.data) {
        setCibilData(data.data);
        if (data.data.creditLimit) {
            setCreditLimit(data.data.creditLimit);
        }
      }
    } catch (e) {
      console.error("Error fetching AI CIBIL data", e);
    } finally {
      setLoading(false);
    }
  };

  const handleManualLimitSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/cibil', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          creditLimit: creditLimit ? Number(creditLimit) : null
        })
      });
      if (res.ok) {
        setIsEditing(false);
        // Refetch to get newly recalculated score based on accurate util
        setLoading(true);
        fetchCibilData();
      }
    } catch (e) {
      console.error("Error saving CIBIL data", e);
    }
  };

  if (!isEligible) {
    return (
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', backgroundColor: 'var(--surface-color)', borderLeft: '4px solid var(--border-color)', opacity: 0.8 }}>
        <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem' }}>
           {t('cibil.title') || '🛡️ AI Credit Health Advisor'}
        </h3>
        <p style={{ color: 'var(--text-secondary)' }}>
          {t('cibil.not_eligible') || 'This feature is available only for users with active financial and credit-related activity.'}
        </p>
      </div>
    );
  }

  if (loading) {
     return <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>{t('cibil.loading') || 'Loading AI Credit Advisor...'}</div>;
  }

  if (!cibilData) {
      return <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>{t('cibil.error') || 'Failed to load Advisor. Please try again later.'}</div>;
  }

  // Determine styles from data payload
  let scoreCategory = "poor";
  let scoreColor = "#ef4444"; // red
  if (cibilData.score >= 750) {
    scoreCategory = "excellent";
    scoreColor = "#10b981"; // green
  } else if (cibilData.score >= 650) {
    scoreCategory = "good";
    scoreColor = "#eab308"; // yellow
  } else if (cibilData.score >= 550) {
    scoreCategory = "fair";
    scoreColor = "#f97316"; // orange
  }

  const scorePercentage = Math.max(0, Math.min(100, ((cibilData.score - 300) / 600) * 100));

  if (isEditing) {
    return (
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>{t('cibil.config_limit') || '🛡️ Configure Real Credit Limit'}</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.875rem' }}>
            {t('cibil.config_desc') || 'Providing your actual total credit limit helps our AI simulate a much more accurate Credit Utilization score. Leave blank for fallback approximation.'}
        </p>
        <form onSubmit={handleManualLimitSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">{t('cibil.total_limit') || 'Total Credit Limit (₹)'}</label>
              <input type="number" min="0" placeholder="Optional..." value={creditLimit} onChange={(e) => setCreditLimit(e.target.value)} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button type="submit" className="submit-button" style={{ background: 'var(--primary-color)' }}>{t('cibil.recalc') || 'Recalculate AI Score'}</button>
            <button type="button" onClick={() => setIsEditing(false)} className="submit-button" style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>{t('cibil.cancel') || 'Cancel'}</button>
          </div>
        </form>
      </div>
    );
  }

  // Extract last known stats if they exist
  let historicalSavingsRate = '-';
  let historicalUtilRate = '-';
  if (cibilData.history && cibilData.history.length > 0) {
      const lastHist = cibilData.history[cibilData.history.length - 1];
      historicalSavingsRate = `${Math.round(lastHist.savingsScore * 100)}% ${t('cibil.quality')}`;
      historicalUtilRate = `${Math.round(lastHist.utilScore * 100)}% ${t('cibil.health')}`;
  }

  return (
    <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {t('cibil.title')}
        </h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {cibilData.trend === 'increasing' && <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.875rem' }}>{t('cibil.trend_up') || 'Trending Up 📈'}</span>}
            {cibilData.trend === 'decreasing' && <span style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '0.875rem' }}>{t('cibil.trend_down') || 'Trending Down 📉'}</span>}
            <button onClick={() => setIsEditing(true)} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: '0.875rem', textDecoration: 'underline' }}>
                {t('cibil.add_limit') || 'Add Context Limit'}
            </button>
        </div>
      </div>
      
      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', fontStyle: 'italic' }}>
          {t('cibil.disclaimer') || '* Estimated CIBIL Score based dynamically on your logged financial behavior, not an official score from credit bureaus.'} 
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        {/* Score Card Display */}
        <div style={{ background: 'var(--bg-color)', borderRadius: '1rem', padding: '1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>{t('cibil.ai_estimated') || 'AI Estimated Score'}</span>
          
          <div style={{ position: 'relative', width: '150px', height: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '1rem 0' }}>
            <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', position: 'absolute' }}>
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="var(--surface-color)"
                strokeWidth="3"
                style={{ strokeDasharray: '100, 100' }}
              />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke={scoreColor}
                strokeWidth="3"
                strokeDasharray={`${scorePercentage}, 100`}
                style={{ transition: 'stroke-dasharray 1s ease' }}
              />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
               <span style={{ fontSize: '2.5rem', fontWeight: 'bold', lineHeight: 1, color: scoreColor }}>{cibilData.score}</span>
               <span style={{ fontSize: '0.875rem', color: scoreColor, fontWeight: '500', marginTop: '0.25rem' }}>{t('cibil.status.' + scoreCategory)}</span>
            </div>
          </div>
          
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            <span>300 (Min)</span>
            <span>900 (Max)</span>
          </div>
        </div>

        {/* AI Factors & Insights */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          <div style={{ display: 'flex', gap: '1rem' }}>
             <div style={{ flex: 1, background: 'var(--bg-color)', borderRadius: '0.75rem', padding: '1rem', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
               <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('cibil.savings_ratio') || 'Savings Ratio Status'}</span>
               <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{historicalSavingsRate}</span>
             </div>
             <div style={{ flex: 1, background: 'var(--bg-color)', borderRadius: '0.75rem', padding: '1rem', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
               <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('cibil.utilization') || 'Utilization'} {cibilData.creditLimit ? (t('cibil.real') || '(Real)') : (t('cibil.hybrid_est') || '(Hybrid Est)')}</span>
               <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{historicalUtilRate}</span>
             </div>
          </div>

          <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {cibilData.alerts?.map((alert, idx) => (
               <div key={`alert-${idx}`} style={{ padding: '0.75rem', borderRadius: '0.5rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '0.875rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                  <span>⚠️</span> <span style={{ lineHeight: 1.4 }}>{t(`cibil_insights.${alert}`) || alert}</span>
               </div>
            ))}
            {cibilData.insights?.map((tip, idx) => (
               <div key={`tip-${idx}`} style={{ padding: '0.75rem', borderRadius: '0.5rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', fontSize: '0.875rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                  <span>💡</span> <span style={{ lineHeight: 1.4 }}>{t(`cibil_insights.${tip}`) || tip}</span>
               </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
