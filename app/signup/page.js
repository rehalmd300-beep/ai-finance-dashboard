'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ParticlesBackground from '@/components/ParticlesBackground';
import { useLanguage } from '@/context/LanguageContext';
import LanguageSelector from '@/components/LanguageSelector';
import BrandLogo from '@/components/BrandLogo';

export default function SignupPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        // Redirect to category selection instead of dashboard
        router.push('/role-selection');
      } else {
        setError(data.error || 'Signup failed');
      }
    } catch (err) {
      setError('An error occurred during signup');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: '100%', minHeight: '100vh', backgroundColor: 'var(--bg-color)', position: 'relative', overflow: 'hidden' }}>
      <ParticlesBackground />
      <header style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 100 }}>
        <Link href="/" style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--sora)', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <BrandLogo size={32} />
          <span className="text-gradient">Finco</span>
        </Link>
        <LanguageSelector />
      </header>
      <div className="container" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', position: 'relative', zIndex: 10 }}>
      <div style={{ position: 'relative', zIndex: 10, marginBottom: '2.5rem' }}>
        <BrandLogo size={80} />
      </div>
      <div className="glass-panel animate-slide-up" style={{ width: '100%', maxWidth: '420px', padding: '3rem 2.5rem', position: 'relative', zIndex: 10 }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '800', fontFamily: 'var(--sora)', marginBottom: '1.5rem', textAlign: 'center' }}>{t('auth.create_account')}</h1>
        
        {error && <div style={{ color: 'var(--secondary-color)', backgroundColor: 'rgba(236, 72, 153, 0.1)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: '500' }}>{t('auth.fullname')}</label>
            <input type="text" className="input-field" placeholder="John Doe" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: '500' }}>{t('auth.email')}</label>
            <input type="email" className="input-field" placeholder="john@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: '500' }}>{t('auth.password')}</label>
            <input type="password" className="input-field" placeholder="••••••••" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required minLength={6} />
          </div>

          <button type="submit" className="btn-premium" style={{ marginTop: '1rem', width: '100%' }} disabled={loading}>
            {loading ? t('auth.creating') : t('nav.signup')}
          </button>
        </form>

        <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          {t('auth.has_account')} <Link href="/login" style={{ color: 'var(--primary-color)', fontWeight: '500' }}>{t('nav.login')}</Link>
        </p>
        </div>
      </div>
    </div>
  );
}
