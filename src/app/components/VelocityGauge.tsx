import { useEffect, useState } from 'react';

interface VelocityGaugeProps {
  currentTurnover: number;
  threshold: number;
  projectedDate: string;
  status: 'exempt' | 'approaching' | 'taxable';
}

export function VelocityGauge({ currentTurnover, threshold, projectedDate, status }: VelocityGaugeProps) {
  const [animatedValue, setAnimatedValue] = useState(0);
  const percentage = Math.min((currentTurnover / threshold) * 100, 100);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedValue(percentage), 100);
    return () => clearTimeout(timer);
  }, [percentage]);

  const getGradientColors = () => {
    switch (status) {
      case 'exempt':
        return { start: '#10B981', end: '#059669', glow: '#10B981', text: 'text-emerald-500', bg: 'bg-emerald-500/10' };
      case 'approaching':
        return { start: '#F59E0B', end: '#D97706', glow: '#F59E0B', text: 'text-amber-500', bg: 'bg-amber-500/10' };
      case 'taxable':
        return { start: '#EF4444', end: '#B91C1C', glow: '#EF4444', text: 'text-rose-500', bg: 'bg-rose-500/10' };
      default:
        return { start: '#10B981', end: '#059669', glow: '#10B981', text: 'text-emerald-500', bg: 'bg-emerald-500/10' };
    }
  };

  const colors = getGradientColors();
  const circumference = 2 * Math.PI * 135;
  const strokeDashoffset = circumference - (animatedValue / 100) * circumference;

  // Calculate position of the glowing bead at the tip of progress arc
  const angle = (animatedValue / 100) * 360 * (Math.PI / 180);
  const r = 135;
  const cx = 160;
  const cy = 160;
  const dotX = cx + r * Math.cos(angle);
  const dotY = cy + r * Math.sin(angle);

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative w-72 h-72 sm:w-80 sm:h-80">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 320 320">
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colors.start} />
              <stop offset="100%" stopColor={colors.end} />
            </linearGradient>
            <filter id="gaugeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor={colors.glow} floodOpacity="0.5" />
            </filter>
          </defs>

          {/* Outer technical dash ring */}
          <circle
            cx="160"
            cy="160"
            r="152"
            fill="none"
            stroke="currentColor"
            className="text-border/40"
            strokeWidth="1"
            strokeDasharray="4 8"
          />

          {/* Inner technical fine line */}
          <circle
            cx="160"
            cy="160"
            r="118"
            fill="none"
            stroke="currentColor"
            className="text-border/30"
            strokeWidth="1"
          />

          {/* Background circle track */}
          <circle
            cx="160"
            cy="160"
            r="135"
            fill="none"
            stroke="currentColor"
            className="text-border/10"
            strokeWidth="14"
          />

          {/* Progress circle */}
          <circle
            cx="160"
            cy="160"
            r="135"
            fill="none"
            stroke="url(#gaugeGrad)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            filter="url(#gaugeGlow)"
            style={{
              transition: 'stroke-dashoffset 1.5s ease-in-out',
            }}
          />

          {/* Glowing indicator bead */}
          {animatedValue > 0 && (
            <circle
              cx={dotX}
              cy={dotY}
              r="9"
              fill={colors.start}
              stroke="#FFF"
              strokeWidth="2"
              filter="url(#gaugeGlow)"
              style={{
                transition: 'all 1.5s ease-in-out',
              }}
            />
          )}
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-center">
            <div className="inline-flex px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase mb-2 bg-muted border border-border">
              Compliance Rate
            </div>
            <div className={`text-5xl font-['JetBrains_Mono'] font-extrabold mb-1.5 ${colors.text}`}>
              {animatedValue.toFixed(1)}%
            </div>
            <div className="text-[11px] text-muted-foreground mb-3 font-medium">of ₦{(threshold / 1000000).toFixed(0)}M threshold</div>
            <div className="text-2xl font-['JetBrains_Mono'] font-bold text-card-foreground">
              ₦{(currentTurnover / 1000000).toFixed(2)}M
            </div>
            <div className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider mt-0.5">Annual Sales</div>
          </div>
        </div>
      </div>

      {/* Projected Breach Date */}
      <div className="mt-6 p-4 rounded-xl border border-border bg-card/60 backdrop-blur-md flex items-center gap-3">
        <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${colors.bg}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${colors.text.replace('text-', 'bg-')}`} />
        </span>
        <div>
          <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Projected Breach Date</div>
          <div className={`text-base font-['JetBrains_Mono'] font-bold ${colors.text}`}>
            {projectedDate}
          </div>
        </div>
      </div>
    </div>
  );
}
