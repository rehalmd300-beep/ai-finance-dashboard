'use client';

import { 
  PieChart, Pie, Cell, Tooltip as PieTooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as BarTooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import Counter from '@/components/Counter';

// Modern, dynamic color palette for charts
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export default function DashboardCharts({ transactions, selectedMonth, onMonthChange }) {
  const { t, language } = useLanguage();
  const currentDate = new Date();
  
  const localeMap = {
    'en': 'en-US',
    'hi': 'hi-IN',
    'te': 'te-IN'
  };
  const activeLocale = localeMap[language] || 'en-US';
  
  const currentMonthStr = selectedMonth || `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

  const allAvailableMonths = Array.from(new Set(transactions.map(t => typeof t.date === 'string' ? t.date.substring(0, 7) : new Date(t.date).toISOString().substring(0, 7))));
  if (!allAvailableMonths.includes(currentMonthStr)) {
    allAvailableMonths.push(currentMonthStr);
  }
  allAvailableMonths.sort().reverse();

  // 1. Process Data for Pie Chart (Current Month Expense Distribution)
  const currentMonthExpensesByCategory = transactions
    .filter(t => t.type === 'Expense' && t.date.substring(0, 7) === currentMonthStr)
    .reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {});

  const pieData = Object.keys(currentMonthExpensesByCategory).map(key => ({
    name: t(`category.${key}`), // dynamically translates the category name
    value: currentMonthExpensesByCategory[key]
  })).sort((a, b) => b.value - a.value);

  // 2. Process Data for Bar Chart & Line Chart (Monthly Trends)
  const monthlyDataMap = transactions.reduce((acc, curr) => {
    const date = new Date(curr.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const label = date.toLocaleString(activeLocale, { month: 'short' });

    if (!acc[monthKey]) {
      acc[monthKey] = { label, sortKey: monthKey, Income: 0, Expense: 0, Savings: 0 };
    }
    acc[monthKey][curr.type] += curr.amount;
    
    acc[monthKey].Savings = acc[monthKey].Income - acc[monthKey].Expense;
    return acc;
  }, {});

  const trendData = Object.values(monthlyDataMap)
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .slice(-6);

  // Correct Month-over-Month calculation using calendar months
  let momText = t('dash_charts.no_prev');
  let momColor = "var(--text-secondary)";
  
  const [sYear, sMonth] = currentMonthStr.split('-');
  const sDate = new Date(sYear, sMonth - 1, 1);
  const lastDate = new Date(sYear, sMonth - 1, 1);
  lastDate.setMonth(lastDate.getMonth() - 1);
  const lastMonthStr = `${lastDate.getFullYear()}-${String(lastDate.getMonth() + 1).padStart(2, '0')}`;
  
  // Format Data strictly for Current vs Last month regardless of logging gaps
  const currentVsLastMonthData = [
    { 
       label: lastDate.toLocaleString(activeLocale, { month: 'short' }), 
       Expense: monthlyDataMap[lastMonthStr]?.Expense || 0 
    },
    { 
       label: sDate.toLocaleString(activeLocale, { month: 'short' }), 
       Expense: monthlyDataMap[currentMonthStr]?.Expense || 0 
    }
  ];

  const currentMonthExpenses = monthlyDataMap[currentMonthStr]?.Expense || 0;
  const lastMonthExpenses = monthlyDataMap[lastMonthStr]?.Expense || 0;

  if (lastMonthExpenses > 0) {
    const diff = ((currentMonthExpenses - lastMonthExpenses) / lastMonthExpenses) * 100;
    if (diff > 0) {
      momText = `↑ ${diff.toFixed(1)}% ${t('dash_charts.more_than_last')}`;
      momColor = '#ef4444'; // Red for more expenses
    } else if (diff < 0) {
      momText = `↓ ${Math.abs(diff).toFixed(1)}% ${t('dash_charts.less_than_last')}`;
      momColor = '#10b981'; // Green for less expenses
    } else {
      momText = t('dash_charts.same_as_last');
      momColor = 'var(--text-secondary)';
    }
  } else if (currentMonthExpenses > 0) {
      momText = t('dash_charts.no_expenses_last');
      momColor = 'var(--text-secondary)';
  }

  // Savings Calculation for specifically the Viewed Calendar Month
  const monthlyTransactions = transactions.filter(t => (typeof t.date === 'string' ? t.date.substring(0, 7) : new Date(t.date).toISOString().substring(0, 7)) === currentMonthStr);
  const totalIncome = monthlyTransactions.filter(t => t.type === 'Income').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = monthlyTransactions.filter(t => t.type === 'Expense').reduce((acc, curr) => acc + curr.amount, 0);
  const totalSavings = totalIncome - totalExpense;

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div style={{ marginTop: '2rem' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{t('dash_charts.overview')}</h2>
        <div>
          <select 
            value={currentMonthStr} 
            onChange={(e) => { if(onMonthChange) onMonthChange(e.target.value); }}
            className="input-field"
            style={{ padding: '0.5rem 1rem', width: 'auto', minWidth: '150px' }}
          >
            {allAvailableMonths.map(m => {
              const [y, mStr] = m.split('-');
              const d = new Date(y, parseInt(mStr) - 1, 1);
              return <option key={m} value={m}>{d.toLocaleString(activeLocale, { month: 'long', year: 'numeric' })}</option>;
            })}
          </select>
        </div>
      </div>

      {/* Overview Cards (Income, Expense, Savings, MoM) filtered by month */}
      <div className="dashboard-grid-3">
        <div className="glass-panel animate-slide-up hover-elevate" style={{ padding: '1.5rem', borderLeft: '4px solid #3b82f6', animationDelay: '0.1s' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{t('dash_charts.total_savings')}</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: totalSavings >= 0 ? '#3b82f6' : '#ef4444' }}>
            ₹<Counter value={totalSavings} />
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            {t('dash_charts.avail_balance')}
          </div>
        </div>
        
        <div className="glass-panel animate-slide-up hover-elevate" style={{ padding: '1.5rem', borderLeft: '4px solid #10b981', animationDelay: '0.2s', transition: 'transform 0.3s, box-shadow 0.3s' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{t('dash_charts.total_income')}</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>
            ₹<Counter value={totalIncome} />
          </div>
        </div>
        
        <div className="glass-panel animate-slide-up hover-elevate" style={{ padding: '1.5rem', borderLeft: '4px solid #ef4444', animationDelay: '0.3s', transition: 'transform 0.3s, box-shadow 0.3s' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{t('dash_charts.total_expenses')}</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ef4444' }}>
            ₹<Counter value={totalExpense} />
          </div>
          <div style={{ fontSize: '0.75rem', color: momColor, marginTop: '0.5rem', fontWeight: '500' }}>
            {momText}
          </div>
        </div>
      </div>

      {transactions.length > 0 ? (
        <div className="dashboard-grid-2">
          
          {/* Pie Chart: Current Month Expense Breakdown */}
          {pieData.length > 0 ? (
            <div className="glass-panel animate-slide-up" style={{ padding: '1.5rem', height: '350px', animationDelay: '0.4s' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--text-primary)' }}>{sDate.toLocaleString(activeLocale, { month: 'short' })} {t('dash_charts.expenses')}</h3>
              <ResponsiveContainer width="100%" height="90%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    animationBegin={400}
                    animationDuration={1000}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <PieTooltip 
                    formatter={(value) => `₹${value.toFixed(2)}`}
                    contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                  />
                  <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: '0.75rem' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="glass-panel animate-slide-up" style={{ padding: '1.5rem', height: '350px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', animationDelay: '0.4s' }}>
               <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--text-primary)', alignSelf: 'flex-start', width: '100%' }}>{sDate.toLocaleString(activeLocale, { month: 'short' })} {t('dash_charts.expenses')}</h3>
               <p style={{ color: 'var(--text-secondary)' }}>{t('dash_charts.no_expenses_logged')}</p>
            </div>
          )}

          {/* Bar Chart: Current vs Last Month Expenses */}
          <div className="glass-panel animate-slide-up" style={{ padding: '1.5rem', height: '350px', animationDelay: '0.5s' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--text-primary)' }}>{t('dash_charts.current_vs_last')}</h3>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={currentVsLastMonthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" opacity={0.5} />
                <XAxis dataKey="label" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                <BarTooltip 
                  formatter={(value) => `₹${value.toFixed(2)}`}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '0.75rem', paddingTop: '10px' }} />
                <Bar dataKey="Expense" name={t('dash.expense') || 'Expense'} fill="#ef4444" radius={[6, 6, 0, 0]} maxBarSize={60} animationDuration={1000} animationBegin={300} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Line Chart: Spending Trend */}
          <div className="glass-panel animate-slide-up" style={{ padding: '1.5rem', height: '350px', gridColumn: '1 / -1', animationDelay: '0.6s' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--text-primary)' }}>{t('dash_charts.spending_trend')}</h3>
            <ResponsiveContainer width="100%" height="90%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                   <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                     <stop offset="0%" stopColor="#8b5cf6" />
                     <stop offset="100%" stopColor="#3b82f6" />
                   </linearGradient>
                   <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                     <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                   </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" opacity={0.5} />
                <XAxis dataKey="label" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                <BarTooltip 
                  formatter={(value) => `₹${value.toFixed(2)}`}
                  contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                />
                  <Area 
                    type="monotone" 
                    dataKey="Expense" 
                    name={t('dash.expense') || 'Expense'}
                    stroke="url(#lineGrad)" 
                    strokeWidth={4} 
                    fill="url(#areaGrad)"
                    dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: 'var(--surface-color)' }} 
                    activeDot={{ r: 8, filter: 'drop-shadow(0 0 12px rgba(139, 92, 246, 0.6))' }} 
                    animationDuration={1200}
                    animationEasing="ease-in-out"
                  />
                </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Savings vs Expenses Comparison */}
          <div className="glass-panel animate-slide-up" style={{ padding: '1.5rem', height: '350px', gridColumn: '1 / -1', animationDelay: '0.7s' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--text-primary)' }}>{t('dash_charts.savings_vs_expenses')}</h3>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" opacity={0.5} />
                <XAxis dataKey="label" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                <BarTooltip 
                  formatter={(value) => `₹${value.toFixed(2)}`}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '0.75rem', paddingTop: '10px' }} />
                <Bar dataKey="Expense" name={t('dash.expense') || 'Expense'} fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} animationDuration={1000} animationBegin={800} />
                <Bar dataKey="Savings" name={t('dash.savings') || 'Savings'} fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} animationDuration={1200} animationBegin={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>
      ) : (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', backgroundColor: 'var(--surface-color)', borderRadius: '8px' }}>
          {t('dash_charts.add_first')}
        </div>
      )}
    </div>
  );
}
