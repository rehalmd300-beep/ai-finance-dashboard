'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';

export default function GoalPlanner({ user }) {
  const { t, language } = useLanguage();

  const localeMap = {
    en: "en-IN",
    hi: "hi-IN",
    te: "te-IN"
  };

  const [goals, setGoals] = useState([]);
  const [avgSavings, setAvgSavings] = useState(0);
  const [avgLast3MonthsSavings, setAvgLast3MonthsSavings] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  
  const [formData, setFormData] = useState({ name: '', targetAmount: '', priority: 'Medium' });
  const [showOverrideDate, setShowOverrideDate] = useState(false);
  const [overrideDate, setOverrideDate] = useState('');
  
  const [prediction, setPrediction] = useState(null);
  const [simulationAmounts, setSimulationAmounts] = useState({});
  const [allocateAmounts, setAllocateAmounts] = useState({});

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const res = await fetch('/api/goals', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (!res.ok) {
        console.error("FULL ERROR:", data);
        return;
      }
      if (data.success) {
        setGoals(data.data);
        setAvgSavings(data.avgMonthlySavings);
        setAvgLast3MonthsSavings(data.avgLast3MonthsSavings || 0);
      }
    } catch (e) {
      console.error("FULL ERROR:", e);
    } finally {
      setLoading(false);
    }
  };

  const calculatePrediction = (amount, savingsRate) => {
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      setPrediction(null);
      return;
    }

    const savings = savingsRate > 0 ? savingsRate : avgSavings;
    
    if (savings <= 0) {
      setPrediction({ error: t('goals.negative_savings') });
      return;
    }

    const months = Math.ceil(amt / savings);
    const date = new Date();
    date.setMonth(date.getMonth() + months);
    
    setPrediction({
      months,
      rawDate: date,
      date: date.toLocaleString(localeMap[language] || "en-IN", { month: 'long', year: 'numeric' })
    });
  };

  const handleFormChange = (field, value) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);
    if (field === 'targetAmount') {
      calculatePrediction(value, avgLast3MonthsSavings);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!prediction && !showOverrideDate) return;

    // Use predicted date or manual override
    const targetDate = showOverrideDate && overrideDate 
      ? overrideDate 
      : prediction?.rawDate?.toISOString().split('T')[0];

    if (!targetDate) {
        alert("Please ensure a prediction or target date is available.");
        return;
    }

    try {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          name: formData.name,
          targetAmount: Number(formData.targetAmount),
          targetDate: targetDate,
          priority: formData.priority
        })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.details || data.error || JSON.stringify(data));
        return;
      }
      if (data.success) {
        setIsCreating(false);
        setFormData({ name: '', targetAmount: '', priority: 'Medium' });
        setOverrideDate('');
        setShowOverrideDate(false);
        setPrediction(null);
        fetchGoals();
      }
    } catch (e) {
      console.error("FULL ERROR:", e);
      alert(e.message || "Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/goals?id=${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.details || data.error || JSON.stringify(data));
        return;
      }
      fetchGoals();
    } catch (e) {
      console.error("FULL ERROR:", e);
      alert(e.message || "Something went wrong");
    }
  };

  const allocateFunds = async (id) => {
    const amount = Number(allocateAmounts[id] || 0);
    if (amount <= 0) return;
    
    try {
      const res = await fetch(`/api/goals?id=${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ addSavings: amount })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.details || data.error || JSON.stringify(data));
        return;
      }
      setAllocateAmounts({ ...allocateAmounts, [id]: '' });
      fetchGoals();
    } catch (e) {
      console.error("FULL ERROR:", e);
      alert(e.message || "Something went wrong");
    }
  };

  const handleSimulationChange = (id, amount) => {
      setSimulationAmounts({...simulationAmounts, [id]: amount});
  };

  if (loading) {
     return <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>{t('goals.loading') || 'Loading Goal Planner...'}</div>;
  }

  // Calculate required savings for override comparison
  let overrideInsight = null;
  if (showOverrideDate && overrideDate && formData.targetAmount) {
     const target = new Date(overrideDate);
     const now = new Date();
     const months = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
     if (months > 0) {
        const required = Number(formData.targetAmount) / months;
        overrideInsight = `To reach by this date, you need to save ₹${Math.ceil(required).toLocaleString(localeMap[language] || "en-IN")}/mo`;
     }
  }

  return (
    <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {t('goals.title') || '🎯 AI Financial Goal Planner'}
        </h2>
        <button onClick={() => {
            setIsCreating(!isCreating);
            setPrediction(null);
            setFormData({ name: '', targetAmount: '', priority: 'Medium' });
        }} className="submit-button" style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
          {isCreating ? (t('goals.cancel') || 'Cancel') : (t('goals.new_goal') || '+ New Goal')}
        </button>
      </div>

      <div style={{ marginBottom: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', gap: '1.5rem' }}>
          <div>{t('goals.hist_avg_savings') || 'Historical Avg Savings:'} <strong style={{ color: 'var(--text-primary)' }}>₹{avgSavings.toFixed(0)}/mo</strong></div>
          <div>{t('goals.recent_trend') || 'Recent Trend (3mo):'} <strong style={{ color: avgLast3MonthsSavings >= avgSavings ? '#10b981' : '#ef4444' }}>₹{avgLast3MonthsSavings.toFixed(0)}/mo</strong></div>
      </div>

      {isCreating && (
         <div className="animate-slide-up" style={{ background: 'var(--bg-color)', padding: '2rem', borderRadius: '1.25rem', marginBottom: '2rem', border: '1px solid var(--border-color)', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
             <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', fontWeight: '700', color: 'var(--primary-color)' }}>{t('goals.setup_ai_goal') || 'Setup Fully AI-Driven Goal'}</h3>
             <form onSubmit={handleCreateSubmit}>
                 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
                     <div className="form-group">
                         <label className="form-label">{t('goals.goal_name') || 'Goal Name'}</label>
                         <input type="text" placeholder={t('goals.eg_name') || 'e.g. Dream House, EV Car'} value={formData.name} onChange={e => handleFormChange('name', e.target.value)} required />
                     </div>
                     <div className="form-group">
                         <label className="form-label">{t('goals.target_amount') || 'Target Amount (₹)'}</label>
                         <input type="number" min="1" placeholder={t('goals.how_much') || 'How much do you need?'} value={formData.targetAmount} onChange={e => handleFormChange('targetAmount', e.target.value)} required />
                     </div>
                     <div className="form-group">
                         <label className="form-label">{t('goals.priority') || 'Priority'}</label>
                         <select value={formData.priority} onChange={e => handleFormChange('priority', e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-primary)' }}>
                             <option value="High">{t('goals.high') || 'High'}</option>
                             <option value="Medium">{t('goals.medium') || 'Medium'}</option>
                             <option value="Low">{t('goals.low') || 'Low'}</option>
                         </select>
                     </div>
                 </div>

                 {/* Prediction Result Block */}
                 {prediction && (
                    <div className="animate-fade-in" style={{ 
                      padding: '1.5rem', 
                      borderRadius: '1rem', 
                      background: prediction.error ? 'rgba(239, 68, 68, 0.08)' : 'rgba(99, 102, 241, 0.08)', 
                      border: `1px solid ${prediction.error ? 'rgba(239, 68, 68, 0.3)' : 'rgba(99, 102, 241, 0.3)'}`,
                      marginBottom: '1.5rem',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.95rem', color: prediction.error ? '#ef4444' : 'var(--primary-color)', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                         {prediction.error ? '⚠️ AI Advisory' : '✨ Automated Achievement Prediction'}
                      </div>
                      {prediction.error ? (
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.5' }}>{prediction.error}</p>
                      ) : (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                          <div>
                            <p style={{ fontSize: '1.1rem', color: 'var(--text-primary)', margin: 0, fontWeight: '600' }}>
                              Achievable in <span style={{ color: 'var(--primary-color)' }}>{prediction.months} {t('goals.months') || 'months'}</span>
                            </p>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                              {t('goals.completion_target') || 'Completion Target:'} <strong style={{ color: 'var(--text-primary)' }}>{prediction.date}</strong>
                            </p>
                          </div>
                          <div style={{ padding: '0.5rem 1rem', background: 'var(--primary-color)', color: 'white', borderRadius: '0.75rem', fontSize: '0.8rem', fontWeight: 'bold' }}>
                             {t('goals.ai_optimized') || 'AI OPTIMIZED'}
                          </div>
                        </div>
                      )}
                    </div>
                 )}

                 {/* Optional Date Override */}
                 <div style={{ marginBottom: '1.5rem' }}>
                    <button 
                        type="button" 
                        onClick={() => setShowOverrideDate(!showOverrideDate)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
                    >
                        {showOverrideDate ? (t('goals.hide_manual') || '- Hide manual deadline') : (t('goals.set_deadline') || '+ Set a desired deadline (optional)')}
                    </button>
                    {showOverrideDate && (
                        <div className="animate-fade-in" style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div className="form-group">
                                <label className="form-label" style={{ fontSize: '0.8rem' }}>{t('goals.when_reach') || 'When do you WANT to reach this?'}</label>
                                <input type="date" value={overrideDate} onChange={e => setOverrideDate(e.target.value)} style={{ fontSize: '0.9rem', padding: '0.5rem' }} />
                            </div>
                            {overrideInsight && (
                                <p style={{ fontSize: '0.8rem', color: '#0ea5e9', fontWeight: '500', background: 'rgba(14, 165, 233, 0.1)', padding: '0.5rem', borderRadius: '0.5rem' }}>
                                    💡 {overrideInsight}
                                </p>
                            )}
                        </div>
                    )}
                 </div>

                 <button type="submit" className="btn-premium" style={{ width: '100%' }}>
                    {prediction?.error ? (t('goals.create_anyway') || 'Create Anyway') : (t('goals.confirm_save') || 'Confirm & Save Goal')}
                 </button>
             </form>
         </div>
      )}

      {goals.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>{t('goals.no_active') || 'No active goals. Start planning your future!'}</p>
      ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {goals.map(goal => {
                  const progressPercentage = Math.min(100, Math.max(0, (goal.savedAmount / goal.targetAmount) * 100));
                  const isCompleted = goal.savedAmount >= goal.targetAmount;
                  
                  const simulateExtra = Number(simulationAmounts[goal._id] || 0);
                  const simulatedSavings = avgSavings + simulateExtra;
                  const amtRem = goal.targetAmount - goal.savedAmount;
                  
                  let simulatedMonthsText = '';
                  if (amtRem > 0 && simulatedSavings > 0) {
                      const m = Math.ceil(amtRem / simulatedSavings);
                      simulatedMonthsText = t('goals.achievable_in_simulation', { months: m });
                  } else if (amtRem > 0) {
                      simulatedMonthsText = t('goals.cannot_achieve_sim');
                  }

                  return (
                      <div key={goal._id} style={{ border: '1px solid var(--border-color)', borderRadius: '1rem', padding: '1.5rem', background: 'var(--surface-color)' }}>
                          
                          {/* Header / Info */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                              <div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                      <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{goal.name}</h3>
                                      <span style={{ 
                                          fontSize: '0.7rem', 
                                          padding: '0.2rem 0.5rem', 
                                          borderRadius: '1rem', 
                                          background: goal.priority === 'High' ? 'rgba(239,68,68,0.1)' : goal.priority === 'Medium' ? 'rgba(234,179,8,0.1)' : 'rgba(56,189,248,0.1)', 
                                          color: goal.priority === 'High' ? '#ef4444' : goal.priority === 'Medium' ? '#eab308' : '#38bdf8' 
                                      }}>
                                          {t('goals.' + goal.priority.toLowerCase()) || goal.priority}
                                      </span>
                                  </div>
                                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{t('goals.target_date') || 'Target Date:'} {new Date(goal.targetDate).toLocaleDateString()} ({goal.monthsRemaining} {t('goals.months_left') || 'months left'})</p>
                              </div>
                              <div style={{ textAlign: 'right' }}>
                                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>₹{goal.savedAmount.toLocaleString(localeMap[language] || "en-IN")}</div>
                                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('goals.of')} ₹{goal.targetAmount.toLocaleString(localeMap[language] || "en-IN")} {t('goals.goal')}</div>
                              </div>
                          </div>

                          {/* Progress Bar */}
                          <div style={{ marginTop: '1.5rem', position: 'relative' }}>
                             <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                                 <span style={{ color: 'var(--text-secondary)' }}>{progressPercentage.toFixed(1)}% {t('goals.completed')}</span>
                                 <span style={{ color: 'var(--text-secondary)' }}>₹{amtRem.toLocaleString(localeMap[language] || "en-IN")} {t('goals.remaining')}</span>
                             </div>
                             <div style={{ width: '100%', height: '12px', background: 'var(--bg-color)', borderRadius: '6px', overflow: 'hidden' }}>
                                 <div style={{ width: `${progressPercentage}%`, height: '100%', background: isCompleted ? '#10b981' : 'var(--primary-color)', transition: 'width 0.5s ease' }}></div>
                             </div>
                          </div>

                          {/* Action Bar */}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '1.5rem', alignItems: 'center' }}>
                             <div style={{ display: 'flex', gap: '0.5rem' }}>
                                 <input type="number" placeholder={t('goals.add_placeholder') || '₹ to add...'} value={allocateAmounts[goal._id] || ''} onChange={e => setAllocateAmounts({...allocateAmounts, [goal._id]: e.target.value})} style={{ padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', width: '120px', background: 'var(--bg-color)', color: 'var(--text-primary)' }} />
                                 <button onClick={() => allocateFunds(goal._id)} style={{ padding: '0.5rem 1rem', background: '#10b981', color: 'white', borderRadius: '0.5rem', border: 'none', cursor: 'pointer' }}>{t('goals.allocate') || 'Allocate'}</button>
                             </div>
                             <button onClick={() => handleDelete(goal._id)} style={{ padding: '0.5rem 1rem', border: '1px solid #ef4444', color: '#ef4444', background: 'transparent', borderRadius: '0.5rem', cursor: 'pointer', marginLeft: 'auto' }}>{t('goals.delete_goal') || 'Delete Goal'}</button>
                          </div>

                          {/* AI Insights */}
                          {!isCompleted && (
                              <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
                                  <div style={{ flex: '1 1 300px' }}>
                                      <h4 style={{ fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>{t('goals.ai_tracker') || '🤖 AI Tracker Alerts'}</h4>
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                          {goal.alerts.map((a, i) => {
                                              const text = typeof a === 'object' ? t(`goals.${a.key}`, a.params) : a;
                                              const isWarning = typeof a === 'object' ? a.key === 'falling_behind' : a.includes('falling behind');
                                              return (
                                                <div key={i} style={{ padding: '0.75rem', borderRadius: '0.5rem', fontSize: '0.875rem', backgroundColor: isWarning ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: isWarning ? '#ef4444' : '#10b981' }}>
                                                  {text}
                                                </div>
                                              );
                                          })}
                                          {goal.insights.map((a, i) => {
                                              const text = typeof a === 'object' ? t(`goals.${a.key}`, a.params) : a;
                                              return (
                                                <div key={i} style={{ padding: '0.75rem', borderRadius: '0.5rem', fontSize: '0.875rem', backgroundColor: 'var(--bg-color)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                                                  {text}
                                                </div>
                                              );
                                          })}
                                      </div>
                                  </div>

                                  {/* AI Simulator */}
                                  <div style={{ flex: '1 1 300px', background: 'var(--bg-color)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid var(--border-color)' }}>
                                       <h4 style={{ fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{t('goals.scenario_sim') || '🔭 Scenario Simulation'}</h4>
                                       <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{t('goals.sim_desc') || 'See what happens if you adjust your average monthly savings.'}</p>
                                       
                                       <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                                           <span style={{ fontSize: '0.875rem' }}>{t('goals.increase_savings') || 'Increase savings by: ₹'}</span>
                                           <input 
                                             type="number" 
                                             min="0"
                                             value={simulateExtra} 
                                             onChange={e => handleSimulationChange(goal._id, e.target.value)}
                                             style={{ padding: '0.3rem', width: '100px', borderRadius: '0.3rem', border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-primary)' }}
                                           />
                                       </div>
                                       
                                       <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(56, 189, 248, 0.1)', color: '#0ea5e9', fontSize: '0.875rem', fontWeight: '500' }}>
                                           {simulatedMonthsText}
                                       </div>
                                  </div>
                              </div>
                          )}

                      </div>
                  );
              })}
          </div>
      )}
    </div>
  );
}
