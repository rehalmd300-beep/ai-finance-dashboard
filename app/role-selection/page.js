'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import LanguageSelector from '@/components/LanguageSelector';

export default function RoleSelectionPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Validate user is logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  const handleSelectRole = async (role) => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/update-role', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ role }),
      });

      const data = await res.json();
      if (data.success) {
        // Update local storage with the new token and user object
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        // Push user to their new tailored dashboard
        router.push('/dashboard');
      } else {
        setError(data.error || t('roles_page.error_update'));
      }
    } catch (err) {
      setError(t('roles_page.error_generic'));
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    {
      id: 'Employee',
      icon: '💼',
      title: t('roles.employee'),
      description: t('roles_page.desc_employee')
    },
    {
      id: 'Homemaker',
      icon: '🏡',
      title: t('roles.homemaker'),
      description: t('roles_page.desc_homemaker')
    },
    {
      id: 'Student',
      icon: '🎓',
      title: t('roles.student'),
      description: t('roles_page.desc_student')
    },
    {
      id: 'Freelancer / Self-Employed',
      icon: '🚀',
      title: t('roles.freelancer'),
      description: t('roles_page.desc_freelancer')
    },
    {
      id: 'Other',
      icon: '✨',
      title: t('roles.other'),
      description: t('roles_page.desc_other')
    }
  ];

  return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '2rem 1rem', position: 'relative' }}>
      <div style={{ position: 'absolute', top: '2rem', right: '2rem', zIndex: 100 }}>
        <LanguageSelector />
      </div>
      <div className="animate-slide-up" style={{ textAlign: 'center', maxWidth: '800px', width: '100%' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>{t('roles_page.choose_profile')}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', marginBottom: '3rem' }}>
          {t('roles_page.choose_desc')}
        </p>

        {error && (
          <div style={{ color: 'var(--secondary-color)', backgroundColor: 'rgba(236, 72, 153, 0.1)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleSelectRole(cat.id)}
              disabled={loading}
              style={{
                background: 'var(--surface-color)',
                border: '2px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                padding: '2rem',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                boxShadow: 'var(--shadow-sm)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary-color)';
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-color)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{cat.icon}</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{cat.title}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textAlign: 'center', lineHeight: '1.4' }}>{cat.description}</p>
            </button>
          ))}
        </div>
        
        {loading && <p style={{ marginTop: '2rem', color: 'var(--primary-color)' }}>{t('roles_page.setting_up')}</p>}
      </div>
    </div>
  );
}
