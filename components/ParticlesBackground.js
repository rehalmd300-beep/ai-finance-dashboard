'use client';

/**
 * Premium Fintech Background
 * Replaces old star/particle effects with a clean, modern gradient design.
 * Features:
 * - Deep navy/indigo base gradient
 * - Subtle blurred glow blobs (blue/purple)
 * - Extremely slow floating animation for depth
 */
export default function ParticlesBackground() {
  return (
    <div 
      style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        width: '100%', 
        height: '100%', 
        zIndex: 0, 
        backgroundColor: '#020617',
        backgroundImage: 'linear-gradient(145deg, #020617 0%, #0f172a 100%)',
        overflow: 'hidden'
      }}
    >
      {/* Glow Blobs */}
      <div 
        style={{
          position: 'absolute',
          top: '-10%',
          right: '-10%',
          width: '60vw',
          height: '60vw',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 70%)',
          borderRadius: '50%',
          filter: 'blur(80px)',
          animation: 'float-slow 25s ease-in-out infinite alternate',
        }}
      />
      
      <div 
        style={{
          position: 'absolute',
          bottom: '-10%',
          left: '-10%',
          width: '50vw',
          height: '50vw',
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.1) 0%, transparent 70%)',
          borderRadius: '50%',
          filter: 'blur(80px)',
          animation: 'float-slow 30s ease-in-out infinite alternate-reverse',
        }}
      />

      <div 
        style={{
          position: 'absolute',
          top: '20%',
          left: '15%',
          width: '40vw',
          height: '40vw',
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, transparent 70%)',
          borderRadius: '50%',
          filter: 'blur(100px)',
          animation: 'float-slow 35s ease-in-out infinite alternate',
        }}
      />

      {/* Subtle depth layer */}
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'radial-gradient(circle at 50% 50%, transparent 0%, rgba(2, 6, 23, 0.3) 100%)',
          pointerEvents: 'none'
        }}
      />

      {/* Inline styles for the slow floating animation */}
      <style jsx global>{`
        @keyframes float-slow {
          0% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(2%, 3%) scale(1.05); }
          100% { transform: translate(-1%, 2%) scale(1); }
        }
      `}</style>
    </div>
  );
}
