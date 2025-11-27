import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export interface GrowthDataPoint {
  date: string;
  avg_weight_g: number;
  avg_length_cm: number;
  temperature?: number;
  ph?: number;
  ammonia?: number;
}

interface FishGrowthGraphProps {
  data: GrowthDataPoint[];
  height?: number;
  // optional predicted points to plot (future forecast)
  predicted?: GrowthDataPoint[];
}

export const FishGrowthGraph: React.FC<FishGrowthGraphProps> = ({ data, height = 300, predicted = [] }) => {
  if (!data || data.length === 0) {
    return <div className="text-center text-gray-500 p-4">No growth data available</div>;
  }

  // Build maps for observed and predicted values keyed by date
  const obsMap: Record<string, number> = {};
  data.forEach((d) => { obsMap[d.date] = d.avg_weight_g; });
  const predMap: Record<string, number> = {};
  (predicted || []).forEach((p) => { predMap[p.date] = p.avg_weight_g; });

  const allDates = Array.from(new Set([...data.map(d => d.date), ...(predicted || []).map(p => p.date)]))
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

  const combined = allDates.map(date => ({
    date,
    avg_weight_g: obsMap[date] ?? null,
    avg_weight_pred: predMap[date] ?? null
  }));

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={combined}
          margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            tickFormatter={(value) => new Date(value).toLocaleDateString()}
            tick={{ fontSize: 12 }}
          />
          <YAxis 
            label={{ value: 'Weight (g)', angle: -90, position: 'insideLeft' }}
            tick={{ fontSize: 12 }}
          />
          <Tooltip 
            formatter={(value: number, name: string) => value == null ? ['-', name] : [`${value}g`, name]}
            labelFormatter={(label) => `Date: ${new Date(label).toLocaleDateString()}`}
          />
          <Line 
            type="monotone" 
            dataKey="avg_weight_g" 
            name="Observed Weight"
            stroke="#3b82f6" 
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
            connectNulls={false}
          />
          {(predicted && predicted.length > 0) && (
            <Line
              type="monotone"
              dataKey="avg_weight_pred"
              name="Predicted Weight"
              stroke="#ef4444"
              strokeWidth={2}
              strokeDasharray="6 6"
              dot={{ r: 3 }}
              connectNulls={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default FishGrowthGraph;
