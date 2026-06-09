import { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';

interface OverflowMonitorProps {
  currentTurnover: number;
  threshold: number;
}

export function OverflowMonitor({ currentTurnover, threshold }: OverflowMonitorProps) {
  const [animatedValue, setAnimatedValue] = useState(0);
  const overflow = currentTurnover - threshold;
  const overflowPercentage = ((overflow / threshold) * 100).toFixed(1);
  const percent = Math.min((overflow / threshold) * 100, 100);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedValue(overflow), 100);
    return () => clearTimeout(timer);
  }, [overflow]);

  const circumference = 2 * Math.PI * 135;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  // Calculate position of the glowing bead at the tip of progress arc
  const angle = (percent / 100) * 360 * (Math.PI / 180);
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
            <linearGradient id="overflowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
            <filter id="overflowGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#F59E0B" floodOpacity="0.5" />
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

          {/* Threshold marker ring */}
          <circle
            cx="160"
            cy="160"
            r="135"
            fill="none"
            stroke="#FFB703"
            strokeWidth="2"
            strokeDasharray="3 3"
            opacity="0.6"
          />

          {/* Progress overflow circle */}
          <circle
            cx="160"
            cy="160"
            r="135"
            fill="none"
            stroke="url(#overflowGrad)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            filter="url(#overflowGlow)"
            style={{
              transition: 'stroke-dashoffset 1.5s ease-in-out',
            }}
          />

          {/* Glowing indicator bead */}
          {percent > 0 && (
            <circle
              cx={dotX}
              cy={dotY}
              r="9"
              fill="#EF4444"
              stroke="#FFF"
              strokeWidth="2"
              filter="url(#overflowGlow)"
              style={{
                transition: 'all 1.5s ease-in-out',
              }}
            />
          )}
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20 mb-2">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">OVER LIMIT</span>
            </div>

            <div className="text-5xl font-['JetBrains_Mono'] font-extrabold mb-1.5 text-rose-600">
              +{overflowPercentage}%
            </div>
            <div className="text-[11px] text-muted-foreground mb-3 font-medium">above ₦50M limit</div>

            <div className="text-2xl font-['JetBrains_Mono'] font-bold text-card-foreground">
              ₦{(overflow / 1000000).toFixed(2)}M
            </div>
            <div className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider mt-0.5">Overflow Amount</div>
          </div>
        </div>
      </div>

      {/* Current Turnover */}
      <div className="mt-6 p-4 rounded-xl border border-border bg-card/60 backdrop-blur-md flex items-center gap-3">
        <span className="w-3.5 h-3.5 rounded-full flex items-center justify-center bg-rose-500/10">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
        </span>
        <div>
          <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Total Annual Turnover</div>
          <div className="text-base font-['JetBrains_Mono'] font-bold text-card-foreground">
            ₦{(currentTurnover / 1000000).toFixed(2)}M
          </div>
        </div>
      </div>
    </div>
  );
}
