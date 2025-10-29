import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const mockData = [
  { day: 0, actual: 5, predicted: 5, optimal: 5 },
  { day: 30, actual: 45, predicted: 48, optimal: 50 },
  { day: 60, actual: 125, predicted: 130, optimal: 135 },
  { day: 90, actual: 285, predicted: 295, optimal: 300 },
  { day: 120, actual: 520, predicted: 540, optimal: 550 },
  { day: 150, actual: 815, predicted: 850, optimal: 870 },
  { day: 180, actual: 1150, predicted: 1200, optimal: 1220 },
];

export const GrowthChart = () => {
  return (
    <Card className="col-span-1 lg:col-span-2 shadow-card">
      <CardHeader>
        <CardTitle>Fish Growth Prediction</CardTitle>
        <CardDescription>
          ML-powered growth forecast vs. actual measurements (grams over time)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={mockData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="day" 
              label={{ value: 'Days', position: 'insideBottom', offset: -5 }}
              stroke="hsl(var(--muted-foreground))"
            />
            <YAxis 
              label={{ value: 'Weight (g)', angle: -90, position: 'insideLeft' }}
              stroke="hsl(var(--muted-foreground))"
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="actual" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              name="Actual Growth"
              dot={{ fill: 'hsl(var(--primary))' }}
            />
            <Line 
              type="monotone" 
              dataKey="predicted" 
              stroke="hsl(var(--accent))" 
              strokeWidth={2}
              strokeDasharray="5 5"
              name="ML Prediction"
              dot={{ fill: 'hsl(var(--accent))' }}
            />
            <Line 
              type="monotone" 
              dataKey="optimal" 
              stroke="hsl(var(--success))" 
              strokeWidth={1}
              strokeDasharray="3 3"
              name="Optimal Target"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
