'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import ParticlesBackground from '@/components/ParticlesBackground';
import { useLanguage } from '@/context/LanguageContext';
import LanguageSelector from '@/components/LanguageSelector';
import BrandLogo from '@/components/BrandLogo';
import SavingAnimation from '@/components/SavingAnimation';
import SupportModal from '@/components/SupportModal';
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell, AreaChart, Area 
} from 'recharts';

const chartData = [
  { name: 'Jan', value: 4200 },
  { name: 'Feb', value: 3800 },
  { name: 'Mar', value: 5400 },
  { name: 'Apr', value: 4900 },
  { name: 'May', value: 6200 },
  { name: 'Jun', value: 5800 },
];

const budgetData = [
  { name: 'Food', value: 80 },
  { name: 'Rent', value: 100 },
  { name: 'Travel', value: 40 },
  { name: 'Util', value: 60 },
];

const DashboardMockup = () => {
  const { t } = useLanguage();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div style={{ 
      width: '100%', 
      maxWidth: '650px', 
      height: '450px', 
      position: 'relative',
      perspective: '1000px',
      zIndex: 2
    }}>
      {/* Sample Label */}
      <div style={{ 
        position: 'absolute', 
        top: '-20px', 
        right: '2rem', 
        fontSize: '0.65rem', 
        fontWeight: '800', 
        color: '#94a3b8', 
        letterSpacing: '0.1em', 
        textTransform: 'uppercase',
        backgroundColor: 'rgba(255,255,255,0.05)',
        padding: '0.3rem 0.8rem',
        borderRadius: '4px',
        border: '1px solid rgba(255,255,255,0.1)',
        zIndex: 10
      }}>
        {t('home.mockup_label')}
      </div>

      {/* Main Container */}
      <div className="glass-sharp animate-fade-in" style={{ 
        width: '100%', 
        height: '100%', 
        borderRadius: '24px', 
        padding: '2rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        transform: 'rotateX(5deg) rotateY(-8deg)',
        boxShadow: '20px 40px 80px -20px rgba(0,0,0,0.6)'
      }}>
        {/* Header Stats */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: '800' }}>{t('home.mockup_balance_label')}</div>
            <div style={{ fontSize: '2.5rem', fontWeight: '800', fontFamily: 'var(--sora)', margin: '0.2rem 0' }}>₹8,45,290.<span style={{ opacity: 0.5, fontSize: '1.5rem' }}>00</span></div>
            <div style={{ fontSize: '0.875rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: '700' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
              +12.4% {t('home.mockup_trajectory')}
            </div>
          </div>
          <div style={{ width: '48px', height: '48px', background: 'var(--gradient-premium)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
          </div>
        </div>

        {/* Charts Row */}
        <div style={{ flex: 1, display: 'flex', gap: '1.5rem', minHeight: '0' }}>
          {/* Main Chart Area */}
          <div style={{ flex: 2, background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '1.25rem', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: '800', marginBottom: '1rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('dash_charts.spending_trend')}</div>
            <div style={{ flex: 1, width: '100%', minHeight: '130px' }}>
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#6366f1" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorValue)" 
                      animationDuration={1500}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
          
          {/* Side Bar Chart Area */}
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: '0.65rem', fontWeight: '800', marginBottom: '1rem', color: '#94a3b8', textTransform: 'uppercase' }}>{t('dash_charts.budgeting')}</div>
            <div style={{ flex: 1, width: '100%' }}>
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={budgetData}>
                    <Bar dataKey="value" radius={[4, 4, 0, 0]} animationDuration={1000}>
                      {budgetData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 1 ? '#a855f7' : '#6366f1'} fillOpacity={0.6} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic Activity List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[
            { title: t('home.mockup_tx1_title'), amount: '-₹4,200', icon: '☁️' },
            { title: t('home.mockup_tx2_title'), amount: '-₹149', icon: '🎵' }
          ].map((item, idx) => (
             <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', transition: 'transform 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                 <div style={{ width: '32px', height: '32px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>{item.icon}</div>
                 <div style={{ fontSize: '0.875rem', fontWeight: '700' }}>{item.title}</div>
               </div>
               <div style={{ fontSize: '0.875rem', fontWeight: '800', color: '#f43f5e' }}>{item.amount}</div>
             </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default function Home() {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-color)', color: 'var(--text-primary)', overflowX: 'hidden', position: 'relative' }}>
      <ParticlesBackground />
      <div className="glow-pulse" style={{ position: 'absolute', top: '15%', right: '10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 70%)', zIndex: 1, pointerEvents: 'none' }}></div>

      {/* Navbar */}
      <header style={{ 
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, padding: '1.5rem 5%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        backgroundColor: scrolled ? 'rgba(3, 7, 18, 0.8)' : 'transparent', backdropFilter: scrolled ? 'blur(20px)' : 'none', borderBottom: scrolled ? '1px solid rgba(255,255,255,0.08)' : 'none'
      }}>
        <Link href="/" style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--sora)', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <BrandLogo size={32} />
          <span className="text-gradient">Finco</span>
        </Link>
        <nav style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }}>
          <LanguageSelector />
          <Link href="/login" style={{ fontWeight: '600', color: '#94a3b8', transition: 'all 0.2s', fontSize: '0.95rem' }} onMouseEnter={(e) => e.target.style.color = '#fff'} onMouseLeave={(e) => e.target.style.color = '#94a3b8'}>{t('nav.login')}</Link>
          <Link href="/signup" className="btn-premium" style={{ padding: '0.7rem 1.6rem', borderRadius: '12px', fontSize: '1rem' }}>{t('home.get_started')}</Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main style={{ position: 'relative', zIndex: 10 }}>
        <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', padding: '0 5%', maxWidth: '1400px', margin: '0 auto', gap: '4rem' }}>
          {/* Left Content */}
          <div className="animate-fade-in" style={{ flex: 1, textAlign: 'left' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.6rem 1rem', background: 'rgba(255,255,255,0.04)', borderRadius: '99px', border: '1px solid rgba(255,255,255,0.1)', marginBottom: '2rem' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{t('home.demo_label')}</span>
            </div>
            <h1 style={{ fontSize: 'clamp(3rem, 5.5vw, 4.5rem)', fontWeight: '800', fontFamily: 'var(--sora)', marginBottom: '1.5rem', lineHeight: '1.1', letterSpacing: '-0.04em' }}>
              {t('home.hero_title')} <br /><span className="text-gradient">{t('home.hero_finance')}</span>
            </h1>
            <p style={{ fontSize: '1.125rem', color: '#94a3b8', marginBottom: '3rem', lineHeight: '1.7', maxWidth: '500px' }}>
              {t('home.hero_subtitle')}
            </p>
            
            <Link href="/signup" className="btn-premium" style={{ minWidth: '220px', fontSize: '1.1rem', padding: '1.2rem 3rem', borderRadius: '14px' }}>
              {t('home.cta_main')}
            </Link>

            {/* Core Capabilities - CLEAN HIGHLIGHTS */}
            <div style={{ marginTop: '5rem', display: 'flex', gap: '3rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ color: 'var(--primary-color)' }}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg></div>
                <div>
                  <div style={{ fontWeight: '800', color: '#fff', fontSize: '0.9rem' }}>{t('home.tracking')}</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{t('home.tracking_sub')}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ color: 'var(--primary-color)' }}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg></div>
                <div>
                  <div style={{ fontWeight: '800', color: '#fff', fontSize: '0.9rem' }}>{t('home.ai_insights')}</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{t('home.ai_sub')}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Visual (Interactive Component) */}
          <div className="animate-fade-in" style={{ flex: 1.2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}>
            <DashboardMockup />
            <div className="float-soft" style={{ marginTop: '-4rem', zIndex: 10 }}>
              <SavingAnimation size={180} />
            </div>
          </div>
        </section>

        {/* Real Feature Section */}
        <section style={{ padding: '10rem 5%', backgroundColor: 'rgba(2, 6, 23, 0.4)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '6rem' }}>
              <h2 style={{ fontSize: '3rem', fontWeight: '800', fontFamily: 'var(--sora)', marginBottom: '1.25rem' }}>{t('home.features_section_title')} <span className="text-gradient">{t('home.features_section_clarity')}</span></h2>
              <p style={{ color: '#94a3b8', maxWidth: '600px', margin: '0 auto', fontSize: '1.1rem' }}>{t('home.features_section_subtitle')}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem' }}>
               <div className="glass-sharp" style={{ padding: '4rem 2.5rem', borderRadius: '24px' }}>
                 <div style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>⚡</div>
                 <h3 style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--sora)', marginBottom: '1rem' }}>{t('dash_charts.expenses')}</h3>
                 <p style={{ color: '#94a3b8', lineHeight: '1.7', fontSize: '0.95rem' }}>{t('home.f1_desc')}</p>
               </div>
               <div className="glass-sharp" style={{ padding: '4rem 2.5rem', borderRadius: '24px' }}>
                 <div style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>📂</div>
                 <h3 style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--sora)', marginBottom: '1rem' }}>{t('dash_charts.budgeting')}</h3>
                 <p style={{ color: '#94a3b8', lineHeight: '1.7', fontSize: '0.95rem' }}>{t('home.f5_desc')}</p>
               </div>
               <div className="glass-sharp" style={{ padding: '4rem 2.5rem', borderRadius: '24px' }}>
                 <div style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>🧠</div>
                 <h3 style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--sora)', marginBottom: '1rem' }}>{t('dash.ai_insights')}</h3>
                 <p style={{ color: '#94a3b8', lineHeight: '1.7', fontSize: '0.95rem' }}>{t('home.features_desc')}</p>
               </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer style={{ padding: '5rem 5%', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <BrandLogo size={24} />
            <span style={{ fontWeight: '800', fontSize: '1.1rem' }}>Finco</span>
          </div>
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <button 
              onClick={() => setIsSupportOpen(true)}
              style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.85rem', cursor: 'pointer', textDecoration: 'underline' }}
            >
              {t('dash.help_support')}
            </button>
            <p style={{ color: '#64748b', fontSize: '0.85rem' }}>© 2026 Finco Global. High-Fidelity Fintech Prototype.</p>
          </div>
        </footer>
      </main>

      <SupportModal 
        isOpen={isSupportOpen} 
        onClose={() => setIsSupportOpen(false)} 
      />
    </div>
  );
}
