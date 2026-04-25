'use client';

import { useState, useEffect } from 'react';
import EmployeeDashboard from '@/components/dashboards/EmployeeDashboard';
import StudentDashboard from '@/components/dashboards/StudentDashboard';
import HomemakerDashboard from '@/components/dashboards/HomemakerDashboard';
import FreelancerDashboard from '@/components/dashboards/FreelancerDashboard';
import OtherDashboard from '@/components/dashboards/OtherDashboard';
import { useLanguage } from '@/context/LanguageContext';
import LanguageSelector from '@/components/LanguageSelector';
import SupportModal from '@/components/SupportModal';
import Link from 'next/link';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const { t } = useLanguage();
  
  useEffect(() => {
    // Basic client-side auth check
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (!token || !storedUser) {
      window.location.href = '/login';
      return;
    }
    
    setUser(JSON.parse(storedUser));
  }, []);

  if (!user) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>{t('dash.loading')}</div>;

  const renderDashboard = () => {
    switch (user.role) {
      case 'Employee': return <EmployeeDashboard user={user} />;
      case 'Student': return <StudentDashboard user={user} />;
      case 'Homemaker': return <HomemakerDashboard user={user} />;
      case 'Freelancer / Self-Employed': return <FreelancerDashboard user={user} />;
      case 'Freelancer': return <FreelancerDashboard user={user} />;
      default: return <OtherDashboard user={user} />;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-color)' }}>
      <header style={{ backgroundColor: 'var(--surface-color)', borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(10px)' }}>
        <div className="container" style={{ padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>Finco {t('nav.dashboard')}</div>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <LanguageSelector />
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'none', lg: 'block' }}>
              {t('nav.welcome')}, {user.name} ({user.role === 'Freelancer / Self-Employed' ? t('roles.freelancer') : t(`roles.${user.role.toLowerCase()}`) || user.role})
            </span>
            <Link href="/profile" style={{ fontSize: '0.875rem', padding: '0.5rem 1rem', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', cursor: 'pointer', color: 'var(--text-primary)', textDecoration: 'none' }}>
               {t('navbar.profile')}
            </Link>
            <button 
              onClick={() => setIsSupportOpen(true)}
              style={{ fontSize: '0.875rem', padding: '0.5rem 1rem', background: 'var(--primary-color)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', color: 'white' }}
            >
              {t('navbar.support')}
            </button>
            <button onClick={logout} style={{ fontSize: '0.875rem', padding: '0.5rem 1rem', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', cursor: 'pointer', color: 'var(--text-primary)' }}>{t('navbar.logout')}</button>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: '3rem 2rem' }}>
        {renderDashboard()}
      </main>

      <SupportModal 
        isOpen={isSupportOpen} 
        onClose={() => setIsSupportOpen(false)} 
        userEmail={user.email} 
        userName={user.name} 
      />
    </div>
  );
}
