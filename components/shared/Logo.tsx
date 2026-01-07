'use client';

export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="flex-shrink-0 transition-transform group-hover:scale-110"
    >
      <defs>
        {/* Gradient principal cyan → emerald */}
        <linearGradient id="shieldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        
        {/* Gradient pour le check */}
        <linearGradient id="checkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#a5f3fc" />
        </linearGradient>
        
        {/* Glow effect */}
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      
      {/* Bouclier - forme principale */}
      <path
        d="M16 2L4 7V14.5C4 22 9.5 28.5 16 30C22.5 28.5 28 22 28 14.5V7L16 2Z"
        fill="url(#shieldGradient)"
        filter="url(#glow)"
      />
      
      {/* Bouclier - intérieur sombre */}
      <path
        d="M16 4.5L6 8.5V14.5C6 20.5 10.5 26 16 27.5C21.5 26 26 20.5 26 14.5V8.5L16 4.5Z"
        fill="#0a0a0a"
        fillOpacity="0.8"
      />
      
      {/* Checkmark */}
      <path
        d="M10.5 15.5L14.5 19.5L22 11.5"
        stroke="url(#checkGradient)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
