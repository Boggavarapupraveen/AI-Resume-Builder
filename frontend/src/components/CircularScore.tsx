import React from 'react';

interface CircularScoreProps {
  score: number;
  label: string;
  size?: number;
}

export const CircularScore: React.FC<CircularScoreProps> = ({ score, label, size = 160 }) => {
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  const getColor = () => {
    if (clamped >= 90) return '#059669'; // emerald
    if (clamped >= 75) return '#1d4ed8'; // navy/blue
    if (clamped >= 60) return '#d97706'; // amber
    return '#dc2626'; // red
  };

  const color = getColor();

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-slate-900">{clamped}</span>
          <span className="text-xs font-medium text-slate-500">out of 100</span>
        </div>
      </div>
      <span
        className="mt-3 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
        style={{ backgroundColor: `${color}15`, color }}
      >
        {label}
      </span>
    </div>
  );
};
