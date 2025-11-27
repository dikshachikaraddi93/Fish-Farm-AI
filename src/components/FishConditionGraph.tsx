import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface FishDataPoint {
  date: string;
  weight: number;
  length: number;
  conditionFactor: number;
  waterTemp: number;
  dissolvedOxygen: number;
  ph: number;
  ammonia: number;
  nitrite: number;
  nitrate: number;
}

interface FishConditionGraphProps {
  data: FishDataPoint[];
  loading?: boolean;
  height?: number;
}

const calculateConditionFactor = (weight: number, length: number): number => {
  // Condition Factor (K) = (Weight in grams × 100,000) / (Length in cm)³
  // Higher values indicate better condition (well-fed, healthy fish)
  if (!weight || !length) return 0;
  return Number(((weight * 100000) / Math.pow(length, 3)).toFixed(2));
};

const getConditionStatus = (cf: number, waterTemp: number): string => {
  // Adjust condition factor based on water temperature
  const adjustedCf = waterTemp > 30 ? cf * 0.95 : waterTemp < 22 ? cf * 1.05 : cf;
  
  if (adjustedCf > 1.5) return 'Excellent';
  if (adjustedCf > 1.2) return 'Good';
  if (adjustedCf > 0.9) return 'Fair';
  return 'Poor';
};

const FishConditionGraph: React.FC<FishConditionGraphProps> = ({ data, loading = false, height = 400 }) => {
  // Process data to include condition factor and status
  const processedData = data.map(item => ({
    ...item,
    conditionFactor: calculateConditionFactor(item.weight, item.length),
    conditionStatus: getConditionStatus(
      calculateConditionFactor(item.weight, item.length),
      item.waterTemp
    )
  }));

  // Get the latest data point
  const latestData = processedData[processedData.length - 1];

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <Skeleton className="h-8 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Fish Condition</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">No data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Fish Condition Analysis</CardTitle>
          {latestData && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">Current Status:</span>
              <span 
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  latestData.conditionStatus === 'Excellent' ? 'bg-green-100 text-green-800' :
                  latestData.conditionStatus === 'Good' ? 'bg-blue-100 text-blue-800' :
                  latestData.conditionStatus === 'Fair' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}
              >
                {latestData.conditionStatus}
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Condition Factor Over Time */}
          <div className="h-80">
            <h3 className="text-sm font-medium mb-2">Condition Factor Over Time</h3>
            <div className="h-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={processedData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => {
                      const date = new Date(value);
                      return `${date.getDate()}/${date.getMonth() + 1}`;
                    }}
                  />
                  <YAxis 
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 12 }}
                    label={{ value: 'Condition Factor', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip 
                    formatter={(value: number) => [value, 'Condition Factor']}
                    labelFormatter={(label) => `Date: ${new Date(label).toLocaleDateString()}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="conditionFactor" 
                    name="Condition Factor"
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="weight" 
                    name="Weight (g)"
                    stroke="#10b981" 
                    strokeWidth={2}
                    dot={false}
                    strokeDasharray="5 5"
                  />
                  <Legend />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Water Parameters */}
          <div className="h-80">
            <h3 className="text-sm font-medium mb-2">Water Parameters Over Time</h3>
            <div className="h-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={processedData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => {
                      const date = new Date(value);
                      return `${date.getDate()}/${date.getMonth() + 1}`;
                    }}
                  />
                  <YAxis 
                    yAxisId="left" 
                    orientation="left" 
                    stroke="#8884d8"
                    label={{ value: 'Temp (°C)', angle: -90, position: 'insideLeft' }}
                  />
                  <YAxis 
                    yAxisId="right" 
                    orientation="right" 
                    stroke="#82ca9d"
                    label={{ value: 'DO (mg/L)', angle: 90, position: 'insideRight' }}
                  />
                  <Tooltip 
                    formatter={(value: number, name: string) => {
                      const unit = name.includes('Temp') ? '°C' : 'mg/L';
                      return [`${value} ${unit}`, name];
                    }}
                    labelFormatter={(label) => `Date: ${new Date(label).toLocaleDateString()}`}
                  />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="waterTemp" 
                    name="Water Temp"
                    stroke="#8884d8" 
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="dissolvedOxygen" 
                    name="Dissolved Oxygen"
                    stroke="#82ca9d" 
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                  <Legend />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Water Quality Indicators */}
        <div className="mt-8">
          <h3 className="text-sm font-medium mb-4">Water Quality Indicators</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Ammonia</span>
                <span className={`text-sm font-medium ${
                  latestData.ammonia > 0.5 ? 'text-red-600' : 
                  latestData.ammonia > 0.1 ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {latestData.ammonia} mg/L
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className={`h-2.5 rounded-full ${
                    latestData.ammonia > 0.5 ? 'bg-red-500' : 
                    latestData.ammonia > 0.1 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(100, (latestData.ammonia / 1) * 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {latestData.ammonia > 0.5 ? 'Critical' : latestData.ammonia > 0.1 ? 'Warning' : 'Safe'}
              </p>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Nitrite</span>
                <span className={`text-sm font-medium ${
                  latestData.nitrite > 0.5 ? 'text-red-600' : 
                  latestData.nitrite > 0.1 ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {latestData.nitrite} mg/L
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className={`h-2.5 rounded-full ${
                    latestData.nitrite > 0.5 ? 'bg-red-500' : 
                    latestData.nitrite > 0.1 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(100, (latestData.nitrite / 1) * 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {latestData.nitrite > 0.5 ? 'Critical' : latestData.nitrite > 0.1 ? 'Warning' : 'Safe'}
              </p>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">pH Level</span>
                <span className={`text-sm font-medium ${
                  latestData.ph < 6.5 || latestData.ph > 8.5 ? 'text-red-600' : 
                  (latestData.ph < 6.8 || latestData.ph > 7.8) ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {latestData.ph}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className={`h-2.5 rounded-full ${
                    latestData.ph < 6.5 || latestData.ph > 8.5 ? 'bg-red-500' : 
                    (latestData.ph < 6.8 || latestData.ph > 7.8) ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ 
                    width: `${Math.min(100, ((latestData.ph - 5) / 5) * 100)}%`,
                    maxWidth: '90%',
                    minWidth: '10%'
                  }}
                ></div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {latestData.ph < 6.5 || latestData.ph > 8.5 ? 'Critical' : 
                (latestData.ph < 6.8 || latestData.ph > 7.8) ? 'Warning' : 'Optimal'}
              </p>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {latestData && (
          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-sm font-medium mb-2">Recommendations</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              {latestData.ammonia > 0.5 && (
                <li>Immediate water change (50-70%) required due to high ammonia levels</li>
              )}
              {latestData.nitrite > 0.5 && (
                <li>Increase aeration and perform water change (30-50%) to reduce nitrite levels</li>
              )}
              {latestData.ph < 6.5 || latestData.ph > 8.5 ? (
                <li>Adjust pH gradually using appropriate buffers to reach optimal range (6.8-7.8)</li>
              ) : null}
              {latestData.dissolvedOxygen < 5 && (
                <li>Increase aeration and surface agitation to improve oxygen levels</li>
              )}
              {latestData.conditionStatus === 'Poor' && (
                <li>Review feeding regime and check for signs of disease or stress</li>
              )}
              {latestData.conditionStatus === 'Fair' && (
                <li>Monitor fish condition closely and consider adjusting feeding amounts</li>
              )}
              {latestData.conditionStatus === 'Good' || latestData.conditionStatus === 'Excellent' ? (
                <li>Current conditions are favorable, maintain current practices</li>
              ) : null}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FishConditionGraph;
