export function ProgressRing({
  progress,
  size = 64,
  stroke = 6,
  className,
}: {
  progress: number;
  size?: number;
  stroke?: number;
  className?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className={className} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-slate-200 dark:stroke-navy-700"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          stroke="#d4a82f"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.2s ease-out' }}
        />
      </svg>
    </div>
  );
}

export function ProgressBar({
  progress,
  className,
  showLabel = false,
}: {
  progress: number;
  className?: string;
  showLabel?: boolean;
}) {
  return (
    <div className={className}>
      {showLabel && (
        <div className="flex justify-between text-xs font-medium mb-1.5">
          <span className="text-slate-600 dark:text-slate-300">Progress</span>
          <span className="text-gold-500 font-semibold">{progress}%</span>
        </div>
      )}
      <div className="h-2 rounded-full bg-slate-200 dark:bg-navy-700 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-gold-400 to-gold-500 transition-all duration-1000 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
