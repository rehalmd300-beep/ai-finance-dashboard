'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

import { useLanguage } from '@/context/LanguageContext';

export default function ProfilePage() {
  const { t } = useLanguage();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!token) {
           window.location.href = '/login';
           return;
        }

        const res = await fetch('/api/auth/profile', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
           setUser(data.user);
           localStorage.setItem('user', JSON.stringify(data.user));
        }
      } catch (err) {
        console.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, []);

  if (!user) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>{t('dash.loading')}</div>;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-color)', padding: '2rem' }}>
      <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link href="/dashboard" style={{ display: 'inline-block', marginBottom: '2rem', color: 'var(--primary-color)', textDecoration: 'none' }}>
           &larr; {t('nav.back_dashboard')}
        </Link>
        
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>{t('profile.title')}</h1>
        
        <div style={{ background: 'var(--surface-color)', padding: '2rem', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '2rem' }}>
           <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '1rem' }}>{t('profile.personal_info')}</h2>
           <p><strong>{t('profile.name')}:</strong> {user.name}</p>
           <p><strong>{t('profile.email')}:</strong> {user.email || '***'}</p>
           <p><strong>{t('profile.role')}:</strong> {t(`roles.${user.role?.toLowerCase()?.split(' ')[0]}`) || user.role}</p>
        </div>
      </div>
    </div>
  );
}
