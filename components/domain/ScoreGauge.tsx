'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface ScoreGaugeProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export function ScoreGauge({ score, size = 200, strokeWidth = 12 }: ScoreGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (animatedScore / 100) * circumference;
  
  // Color based on score (plus le score est BAS, plus l'exposition est ÉLEVÉE)
  const getColor = (s: number) => {
    if (s <= 40) return { main: '#ef4444', glow: 'rgba(239, 68, 68, 0.3)' }; // Red - high exposure (bad)
    if (s <= 65) return { main: '#f97316', glow: 'rgba(249, 115, 22, 0.3)' }; // Orange - medium
    return { main: '#10b981', glow: 'rgba(16, 185, 129, 0.3)' }; // Green - low exposure (good)
  };
  
  const getLabel = (s: number) => {
    if (s <= 40) return 'Exposition critique';
    if (s <= 65) return 'Exposition élevée';
    return 'Exposition modérée';
  };
  
  const color = getColor(score);
  
  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const increment = score / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= score) {
        setAnimatedScore(score);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(current));
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [score]);
  
  return (
    <div className="relative inline-flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background glow */}
        <div 
          className="absolute inset-0 rounded-full blur-2xl opacity-50"
          style={{ background: color.glow }}
        />
        
        {/* SVG Gauge */}
        <svg
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={strokeWidth}
          />
          
          {/* Progress circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color.main}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{
              filter: `drop-shadow(0 0 10px ${color.glow})`,
            }}
          />
        </svg>
        
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span 
            className="text-5xl font-black"
            style={{ color: color.main }}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.3 }}
          >
            {animatedScore}
          </motion.span>
          <span className="text-sm text-zinc-500">/100</span>
        </div>
      </div>
      
      {/* Label */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="mt-4 text-center"
      >
        <span 
          className="text-sm font-semibold px-3 py-1 rounded-full"
          style={{ 
            backgroundColor: `${color.main}20`,
            color: color.main 
          }}
        >
          {getLabel(score)}
        </span>
      </motion.div>
    </div>
  );
}

