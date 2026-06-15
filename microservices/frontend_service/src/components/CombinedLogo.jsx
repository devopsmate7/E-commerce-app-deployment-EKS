import React from 'react';

const CombinedLogo = ({ size = 120, className = "", showCreator = false }) => {
  // Horizontal layout: Skill Hub + Connect + tagline (3:1 ratio)
  const height = showCreator ? size * 1.15 : size;
  const width = size * 3;
  
  return (
    <div 
      className={`relative ${className}`} 
      style={{ 
        width: `${width}px`, 
        height: `${height}px`, 
        minWidth: `${width}px`, 
        minHeight: `${height}px`,
        display: 'block'
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-xl"
      >
        {/* Outer Glow Effect - Green */}
        <rect
          x="2"
          y="2"
          width={width - 4}
          height={showCreator ? height - 20 : height - 4}
          rx="16"
          fill="url(#outerGlow)"
          opacity="0.2"
        />
        
        {/* Main Background - White; edge is emerald/teal (visible, on-brand) */}
        <rect
          x="3"
          y="3"
          width={width - 6}
          height={showCreator ? height - 22 : height - 6}
          rx="15"
          fill="url(#logoGradient)"
          stroke="url(#edgeGradient)"
          strokeWidth="2"
        />
        
        {/* Skill Icon - Lightbulb/Brain Symbol - Larger */}
        <g transform={`translate(${width * 0.06}, ${size * 0.2})`}>
          {/* Lightbulb shape representing skills/knowledge */}
          <circle
            cx={size * 0.22}
            cy={size * 0.22}
            r={size * 0.18}
            fill="none"
            stroke="url(#accentGradient)"
            strokeWidth="3"
          />
          {/* Rays representing skill sharing */}
          <line x1={size * 0.22} y1={size * 0.01} x2={size * 0.22} y2={size * -0.08} stroke="url(#accentGradient)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1={size * 0.40} y1={size * 0.08} x2={size * 0.48} y2={size * 0.01} stroke="url(#accentGradient)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1={size * 0.04} y1={size * 0.08} x2={size * -0.04} y2={size * 0.01} stroke="url(#accentGradient)" strokeWidth="2.5" strokeLinecap="round" />
          {/* Inner glow */}
          <circle
            cx={size * 0.22}
            cy={size * 0.22}
            r={size * 0.08}
            fill="url(#accentGradient)"
            opacity="0.7"
          />
        </g>
        
        {/* Skill Hub - Main name */}
        <text
          x={width * 0.55}
          y={size * 0.46}
          fontSize={size * 0.38}
          fontWeight="800"
          fill="url(#textGradient)"
          textAnchor="middle"
          fontFamily="'-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Helvetica Neue', sans-serif"
          style={{ 
            letterSpacing: '-0.5px'
          }}
        >
          Skill Hub
        </text>
        
        {/* Connect - short word representing the app (connecting people) */}
        <text
          x={width * 0.55}
          y={size * 0.65}
          fontSize={size * 0.17}
          fontWeight="700"
          fill="url(#accentGradient)"
          textAnchor="middle"
          fontFamily="'-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Helvetica Neue', sans-serif"
          style={{ 
            letterSpacing: '2px',
            textTransform: 'uppercase'
          }}
        >
          Connect
        </text>
        
        {/* Tagline - Connect • Share • Grow */}
        <text
          x={width * 0.55}
          y={size * 0.84}
          fontSize={size * 0.11}
          fontWeight="600"
          fill="url(#accentGradient)"
          textAnchor="middle"
          fontFamily="'-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Helvetica Neue', sans-serif"
          style={{ 
            letterSpacing: '2px',
            textTransform: 'uppercase'
          }}
        >
          CONNECT • SHARE • GROW
        </text>

        {/* Creator Credit - Only shown when showCreator is true */}
        {showCreator && (
          <text
            x={width * 0.55}
            y={height - 5}
            fontSize={size * 0.09}
            fontWeight="500"
            fill="#6B7280"
            textAnchor="middle"
            fontFamily="'-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Helvetica Neue', sans-serif"
            style={{ 
              letterSpacing: '1px'
            }}
          >
            Created with ❤️ by Balu
          </text>
        )}
        
        {/* Gradient Definitions - White/Green Theme */}
        <defs>
          {/* Main Background Gradient - White */}
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#f0fdf4" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
          
          {/* Border Gradient - Bayer Green */}
          <linearGradient id="borderGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(16,133,127,0.4)" />
            <stop offset="50%" stopColor="rgba(20,184,166,0.5)" />
            <stop offset="100%" stopColor="rgba(16,133,127,0.4)" />
          </linearGradient>
          
          {/* Text Gradient - Green */}
          <linearGradient id="textGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="50%" stopColor="#0D9488" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          
          {/* Accent Gradient - Bayer Green/Teal */}
          <linearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10857F" />
            <stop offset="50%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#10857F" />
          </linearGradient>
          
          {/* Energy Glow Filter */}
          <filter id="energyGlowFilter">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          
          {/* Outer Glow - Green */}
          <radialGradient id="outerGlow" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#10857F" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#10857F" stopOpacity="0" />
          </radialGradient>
          
          {/* Edge: emerald-teal, visible and matches app theme */}
          <linearGradient id="edgeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#047857" />
            <stop offset="50%" stopColor="#0D9488" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};

export default CombinedLogo;
