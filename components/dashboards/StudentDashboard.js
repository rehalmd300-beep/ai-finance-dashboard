'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import AIInsights from '@/components/AIInsights';
import DashboardCharts from '@/components/DashboardCharts';
import CibilSection from '@/components/CibilSection';
import GoalPlanner from '@/components/GoalPlanner';

export default function StudentDashboard({ user }) {
  const { t, language } = useLanguage();

  const localeMap = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN' };

  const noteMap = {
    'Monthly Expense': 'monthly_expense', 'Monthly Income': 'monthly_income',
    rent: 'rent', Rent: 'rent', bonus: 'bonus', Bonus: 'bonus',
    salary: 'salary', Salary: 'salary', 'pocket money': 'pocket_money',
    'Pocket Money': 'pocket_money', stipend: 'stipend', Stipend: 'stipend',
    gift: 'gift', Gift: 'gift', groceries: 'groceries', Groceries: 'groceries',
    utilities: 'utilities', Utilities: 'utilities', shopping: 'shopping',
    Shopping: 'shopping', medical: 'medical', Medical: 'medical',
    entertainment: 'entertainment', Entertainment: 'entertainment',
    transport: 'transport', Transport: 'transport',
  };

  const [transactions, setTransactions] = useState([]);
  const currentDate = new Date();
  const defaultMonthStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState(defaultMonthStr);

  const incomeCategories = ['salary', 'bonus', 'investments', 'freelance', 'reimbursements', 'other'];
  const expenseCategories = ['rent', 'groceries', 'commute', 'food', 'utilities', 'insurance', 'emi', 'shopping', 'entertainment', 'healthcare', 'personal', 'misc'];

  const [income, setIncome] = useState({ amount: '', category: incomeCategories[0], description: '', date: new Date().toISOString().split('T')[0] });
  const [expense, setExpense] = useState({ amount: '', category: expenseCategories[0], description: '', date: new Date().toISOString().split('T')[0] });
  const [loadingIncome, setLoadingIncome] = useState(false);
  const [loadingExpense, setLoadingExpense] = useState(false);

  const fetchTransactions = async () => {
    try {
      const res = await fetch('/api/transactions', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      const data = await res.json();
      if (!res.ok) { console.error('FULL ERROR:', data); return; }
      if (data.success) setTransactions(data.data);
    } catch (err) { console.error('FULL ERROR:', err); }
  };

  useEffect(() => { fetchTransactions(); }, []);

  const handleIncomeSubmit = async (e) => {
    e.preventDefault(); setLoadingIncome(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ type: 'Income', amount: Number(income.amount), category: income.category, description: income.description, date: income.date }),
      });
      const data = await res.json();
      if (!res.ok) { alert(data.details || data.error || JSON.stringify(data)); return; }
      if (data.success) { setIncome({ amount: '', category: incomeCategories[0], description: '', date: new Date().toISOString().split('T')[0] }); fetchTransactions(); }
    } catch (err) { console.error('FULL ERROR:', err); alert(err.message || 'Something went wrong'); }
    finally { setLoadingIncome(false); }
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault(); setLoadingExpense(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ type: 'Expense', amount: Number(expense.amount), category: expense.category, description: expense.description, date: expense.date }),
      });
      const data = await res.json();
      if (!res.ok) { alert(data.details || data.error || JSON.stringify(data)); return; }
      if (data.success) { setExpense({ amount: '', category: expenseCategories[0], description: '', date: new Date().toISOString().split('T')[0] }); fetchTransactions(); }
    } catch (err) { console.error('FULL ERROR:', err); alert(err.message || 'Something went wrong'); }
    finally { setLoadingExpense(false); }
  };

  const deleteTx = async (id) => {
    try {
      const res = await fetch(`/api/transactions?id=${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      const data = await res.json();
      if (!res.ok) { alert(data.details || data.error || JSON.stringify(data)); return; }
      fetchTransactions();
    } catch (err) { console.error('FULL ERROR:', err); alert(err.message || 'Something went wrong'); }
  };

  const monthlyTransactions = transactions.filter(tx =>
    (typeof tx.date === 'string' ? tx.date.substring(0, 7) : new Date(tx.date).toISOString().substring(0, 7)) === selectedMonth
  );

  return (
    <div className="animate-slide-up">

      {/* ── CIBIL & Goals ── */}
      <div className="section-spacing"><CibilSection user={user} /></div>
      <div className="section-spacing"><GoalPlanner user={user} /></div>

      {/* ── Charts ── */}
      <div className="section-spacing">
        <DashboardCharts transactions={transactions} selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />
      </div>

      {/* ── Income & Expense — Two Separate Cards ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.25rem' }}>

        {/* Monthly Income Card */}
        <div className="tx-card tx-card-income">
          <div className="tx-card-title">
            <span className="accent-income">↑</span>
            {t('dash.monthly_income')}
          </div>

          <form onSubmit={handleIncomeSubmit}>
            {/* Category chips */}
            <div style={{ marginBottom: '0.875rem' }}>
              <label className="form-label" style={{ marginBottom: '0.4rem' }}>{t('dash.income_category')}</label>
              <div className="chip-container">
                {incomeCategories.map(cat => (
                  <button key={cat} type="button"
                    className={`category-chip ${income.category === cat ? 'active-income' : ''}`}
                    onClick={() => setIncome({ ...income, category: cat })}
                  >{t(`category.${cat}`)}</button>
                ))}
              </div>
            </div>

            {/* Amount · Description · Date */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">{t('dash.amount')} (₹) <span className="required">*</span></label>
                <input type="number" step="0.01" min="0" placeholder={t('amount_placeholder')}
                  value={income.amount} onChange={e => setIncome({ ...income, amount: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">{t('dash.description')}</label>
                <input type="text" placeholder={t('description_placeholder')}
                  value={income.description} onChange={e => setIncome({ ...income, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">{t('dash.date')}</label>
                <input type="date" value={income.date} onChange={e => setIncome({ ...income, date: e.target.value })} required />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-button" disabled={loadingIncome}
                style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}>
                {loadingIncome ? t('dash.adding') : t('dash.add_income')}
              </button>
            </div>
          </form>
        </div>

        {/* Monthly Expense Card */}
        <div className="tx-card tx-card-expense">
          <div className="tx-card-title">
            <span className="accent-expense">↓</span>
            {t('dash.monthly_expense')}
          </div>

          <form onSubmit={handleExpenseSubmit}>
            {/* Category chips */}
            <div style={{ marginBottom: '0.875rem' }}>
              <label className="form-label" style={{ marginBottom: '0.4rem' }}>{t('dash.expense_category')}</label>
              <div className="chip-container">
                {expenseCategories.map(cat => (
                  <button key={cat} type="button"
                    className={`category-chip ${expense.category === cat ? 'active-expense' : ''}`}
                    onClick={() => setExpense({ ...expense, category: cat })}
                  >{t(`category.${cat}`)}</button>
                ))}
              </div>
            </div>

            {/* Amount · Description · Date */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">{t('dash.amount')} (₹) <span className="required">*</span></label>
                <input type="number" step="0.01" min="0" placeholder={t('amount_placeholder')}
                  value={expense.amount} onChange={e => setExpense({ ...expense, amount: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">{t('dash.description')}</label>
                <input type="text" placeholder={t('description_placeholder')}
                  value={expense.description} onChange={e => setExpense({ ...expense, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">{t('dash.date')}</label>
                <input type="date" value={expense.date} onChange={e => setExpense({ ...expense, date: e.target.value })} required />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-button" disabled={loadingExpense}
                style={{ background: 'linear-gradient(135deg,#ef4444,#dc2626)' }}>
                {loadingExpense ? t('dash.adding') : t('dash.add_expense')}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ── AI Insights ── */}
      <div className="section-spacing">
        <AIInsights transactions={transactions} role="Student" />
      </div>

      {/* ── Transaction Records ── */}
      <div className="glass-panel" style={{ padding: '1.25rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.75rem' }}>
          {t('dash.records_for')}{' '}
          {new Date(selectedMonth.split('-')[0], selectedMonth.split('-')[1] - 1)
            .toLocaleString(localeMap[language] || 'en-IN', { month: 'long', year: 'numeric' })}
        </h2>
        <div style={{ borderTop: '1px solid var(--border-color)', marginBottom: '0.75rem' }} />

        {monthlyTransactions.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{t('dash.no_transactions')}</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  {[t('dash.date'), t('dash.table_type'), t('dash.table_category'), t('dash.notes'), t('dash.amount'), ''].map((h, i) => (
                    <th key={i} style={{ padding: '0.6rem 0.4rem', fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: i === 4 ? 'right' : 'left' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthlyTransactions.map(tx => (
                  <tr key={tx._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.6rem 0.4rem', color: 'var(--text-secondary)' }}>{new Date(tx.date).toLocaleDateString()}</td>
                    <td style={{ padding: '0.6rem 0.4rem' }}>
                      <span style={{ padding: '0.15rem 0.5rem', borderRadius: '1rem', fontSize: '0.75rem', backgroundColor: tx.type === 'Income' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: tx.type === 'Income' ? '#10b981' : '#ef4444' }}>
                        {t(`types.${tx.type.toLowerCase()}`) || tx.type}
                      </span>
                    </td>
                    <td style={{ padding: '0.6rem 0.4rem' }}>{t(`category.${tx.category}`)}</td>
                    <td style={{ padding: '0.6rem 0.4rem', color: 'var(--text-secondary)' }}>{t(`notes.${noteMap[tx.description]}`) || t(`category.${tx.category}`) || tx.description}</td>
                    <td style={{ padding: '0.6rem 0.4rem', textAlign: 'right', fontWeight: '600', color: tx.type === 'Income' ? '#10b981' : '#ef4444' }}>
                      {tx.type === 'Income' ? '+' : '-'}₹{tx.amount.toFixed(2)}
                    </td>
                    <td style={{ padding: '0.6rem 0.4rem', textAlign: 'right' }}>
                      <button onClick={() => deleteTx(tx._id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.75rem' }}>
                        {t('dash.delete')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
