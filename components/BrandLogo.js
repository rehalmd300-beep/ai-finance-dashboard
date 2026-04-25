'use client';

import React from 'react';

const BrandLogo = ({ size = 32, className = "" }) => {
  return (
    <div className={`logo-container ${className}`} style={{ 
      width: size, 
      height: size, 
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    }}>
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 40 40" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <filter id="logo-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Main Body - Geometric Minimal Piggy Bank */}
        <path 
          d="M10 18C10 13.5817 13.5817 10 18 10H26C30.4183 10 34 13.5817 34 18V24C34 28.4183 30.4183 32 26 32H18C13.5817 32 10 28.4183 10 24V18Z" 
          fill="url(#logo-gradient)" 
          style={{ filter: 'url(#logo-glow)' }}
        />

        {/* Snout - Geometric Addon */}
        <path 
          d="M6 20C6 18.8954 6.89543 18 8 18H10V26H8C6.89543 26 6 25.1046 6 24V20Z" 
          fill="url(#logo-gradient)" 
        />

        {/* Coin Slot */}
        <rect x="18" y="14" width="8" height="2" rx="1" fill="white" fillOpacity="0.8" />

        {/* Minimal Coin */}
        <circle cx="22" cy="8" r="3" fill="white" fillOpacity="0.5">
          <animate 
            attributeName="cy" 
            values="4;8;4" 
            dur="3s" 
            repeatCount="indefinite" 
            calcMode="spline"
            keySplines="0.4 0 0.2 1; 0.4 0 0.2 1"
          />
        </circle>

        {/* Legs - Subtle Stubs */}
        <rect x="14" y="32" width="4" height="2" rx="1" fill="url(#logo-gradient)" />
        <rect x="22" y="32" width="4" height="2" rx="1" fill="url(#logo-gradient)" />
      </svg>
      
      <style jsx>{`
        .logo-container:hover {
          transform: scale(1.1);
          filter: brightness(1.2);
        }
      `}</style>
    </div>
  );
};

export default BrandLogo;
