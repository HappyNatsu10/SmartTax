import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface TrendChartProps {
  data: Array<{ month: string; revenue: number }>;
  threshold: number;
}

export function TrendChart({ data, threshold }: TrendChartProps) {
  return (
    <div className="p-6 rounded-2xl border border-border bg-card/50 backdrop-blur-sm">
      <div className="mb-6">
        <h3 className="font-semibold mb-1">Revenue Velocity Forecast</h3>
        <p className="text-sm text-muted-foreground">
          Projected growth based on current e-commerce sales trends
        </p>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
          <XAxis
            dataKey="month"
            stroke="#888"
            fontSize={12}
            tickLine={false}
          />
          <YAxis
            stroke="#888"
            fontSize={12}
            tickLine={false}
            tickFormatter={(value) => `₦${(value / 1000000).toFixed(0)}M`}
          />
          <Tooltip
            formatter={(value: any) => [`₦${(value / 1000000).toFixed(2)}M`, 'Revenue']}
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid rgba(0,0,0,0.1)',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
          <ReferenceLine
            y={threshold}
            stroke="#FFB703"
            strokeDasharray="5 5"
            label={{ value: '₦50M Threshold', position: 'right', fill: '#FFB703', fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="#2D6A4F"
            strokeWidth={3}
            dot={{ fill: '#2D6A4F', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
