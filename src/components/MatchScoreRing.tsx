import React, { useEffect, useState } from 'react';

interface MatchScoreRingProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const MatchScoreRing: React.FC<MatchScoreRingProps> = ({ score, size = 'md', className = '' }) => {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    // Animate to the actual score shortly after mount
    const timeout = setTimeout(() => {
      setAnimatedScore(score);
    }, 100);
    return () => clearTimeout(timeout);
  }, [score]);

  const getSizes = () => {
    switch (size) {
      case 'sm': return { width: 44, stroke: 3, text: 'text-[11px]' };
      case 'md': return { width: 68, stroke: 5.5, text: 'text-base' };
      case 'lg': return { width: 140, stroke: 10, text: 'text-4xl' };
    }
  };

  const { width, stroke, text } = getSizes();
  const radius = (width - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  let strokeColor = 'text-emerald-400';
  let glowColor = 'bg-emerald-500/20';
  
  if (score < 50) {
    strokeColor = 'text-rose-400';
    glowColor = 'bg-rose-500/20';
  } else if (score < 80) {
    strokeColor = 'text-amber-400';
    glowColor = 'bg-amber-500/20';
  }

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Subtle Glow */}
      {(size === 'lg' || size === 'md') && (
        <div
          className={`absolute inset-0 rounded-full ${glowColor} scale-90 ${
            size === 'lg' ? 'blur-xl' : 'blur-md opacity-70'
          }`}
        />
      )}
      
      <svg
        width={width}
        height={width}
        viewBox={`0 0 ${width} ${width}`}
        className="transform -rotate-90 z-10"
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${Math.round(score)}% de compatibilidade`}
        data-testid="match-score"
      >
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-slate-800/80"
        />
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className={`${strokeColor} transition-all duration-[1500ms] ease-out`}
        />
      </svg>
      
      <div className="absolute flex flex-col items-center justify-center z-20">
        <span className={`font-bold text-white tabular-nums ${text}`}>{Math.round(score)}%</span>
        {size === 'lg' && (
          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-widest mt-1">
            Match
          </span>
        )}
      </div>
    </div>
  );
};
