import React from 'react';

const PremiumBackground = ({ variant = 'default' }) => {
  // Color variants for different pages
  const colors = {
    default: { primary: '#10b981', secondary: '#14b8a6', tertiary: '#06b6d4' },
    skills: { primary: '#10b981', secondary: '#14b8a6', tertiary: '#06b6d4' },
    problems: { primary: '#f97316', secondary: '#ef4444', tertiary: '#ec4899' },
    leaderboard: { primary: '#eab308', secondary: '#f59e0b', tertiary: '#fbbf24' },
    profile: { primary: '#10b981', secondary: '#14b8a6', tertiary: '#8b5cf6' },
  };

  const colorSet = colors[variant] || colors.default;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Base gradients */}
      <div 
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at top, ${colorSet.primary}15 0%, transparent 50%)`
        }}
      ></div>
      <div 
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at bottom right, ${colorSet.secondary}10 0%, transparent 50%)`
        }}
      ></div>
      
      {/* Hexagon grid pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l25.98 15v30L30 60 4.02 45V15z' fill='none' stroke='${encodeURIComponent(colorSet.primary)}' stroke-width='1'/%3E%3C/svg%3E")`,
        backgroundSize: '60px 60px'
      }}></div>

      {/* Glowing orbs */}
      <div 
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl animate-pulse"
        style={{ backgroundColor: `${colorSet.primary}10` }}
      ></div>
      <div 
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl animate-pulse"
        style={{ backgroundColor: `${colorSet.secondary}10`, animationDelay: '2s' }}
      ></div>
      <div 
        className="absolute top-1/2 right-1/3 w-64 h-64 rounded-full blur-3xl animate-pulse"
        style={{ backgroundColor: `${colorSet.tertiary}10`, animationDelay: '4s' }}
      ></div>

      {/* Floating connection lines */}
      <svg className="absolute inset-0 w-full h-full opacity-10">
        <defs>
          <linearGradient id={`lineGrad-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colorSet.primary} stopOpacity="0" />
            <stop offset="50%" stopColor={colorSet.primary} stopOpacity="1" />
            <stop offset="100%" stopColor={colorSet.primary} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0,200 Q400,100 800,300 T1600,200" stroke={`url(#lineGrad-${variant})`} strokeWidth="1" fill="none" className="animate-dash" />
        <path d="M0,400 Q300,300 600,500 T1200,400" stroke={`url(#lineGrad-${variant})`} strokeWidth="1" fill="none" className="animate-dash" style={{ animationDelay: '2s' }} />
        <path d="M0,600 Q500,500 1000,700 T2000,600" stroke={`url(#lineGrad-${variant})`} strokeWidth="1" fill="none" className="animate-dash" style={{ animationDelay: '4s' }} />
      </svg>

      {/* Sparkle particles */}
      {[...Array(30)].map((_, i) => (
        <div
          key={`sparkle-${i}`}
          className="absolute animate-twinkle"
          style={{
            width: `${2 + Math.random() * 4}px`,
            height: `${2 + Math.random() * 4}px`,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${2 + Math.random() * 3}s`,
            backgroundColor: [colorSet.primary, colorSet.secondary, colorSet.tertiary][Math.floor(Math.random() * 3)],
            borderRadius: '50%',
            boxShadow: `0 0 ${6 + Math.random() * 10}px currentColor`,
            opacity: 0.7
          }}
        />
      ))}
    </div>
  );
};

export default PremiumBackground;
