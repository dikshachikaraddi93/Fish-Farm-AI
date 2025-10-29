import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const mockData = [
  { time: "00:00", temp: 24.5, do: 7.2, ph: 7.8, ammonia: 0.02 },
  { time: "04:00", temp: 24.2, do: 7.4, ph: 7.7, ammonia: 0.03 },
  { time: "08:00", temp: 25.1, do: 7.1, ph: 7.9, ammonia: 0.02 },
  { time: "12:00", temp: 26.3, do: 6.8, ph: 8.0, ammonia: 0.04 },
  { time: "16:00", temp: 26.8, do: 6.5, ph: 8.1, ammonia: 0.05 },
  { time: "20:00", temp: 25.5, do: 6.9, ph: 7.9, ammonia: 0.03 },
];

export const WaterQualityChart = () => {
  return (
    <Card className="col-span-1 lg:col-span-2 shadow-card">
      <CardHeader>
        <CardTitle>Water Quality Trends</CardTitle>
        <CardDescription>
          24-hour environmental parameter monitoring
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={mockData}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="colorDO" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="time" 
              stroke="hsl(var(--muted-foreground))"
            />
            <YAxis stroke="hsl(var(--muted-foreground))" />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            <Area 
              type="monotone" 
              dataKey="do" 
              stroke="hsl(var(--primary))" 
              fillOpacity={1} 
              fill="url(#colorDO)"
              name="Dissolved Oxygen (mg/L)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
