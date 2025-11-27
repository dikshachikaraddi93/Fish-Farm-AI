import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, ScatterChart, Scatter } from "recharts";
import { mlAPI, farmerAPI } from "@/lib/api";
import { Brain, TrendingUp, BarChart3, Database, Target } from "lucide-react";

const MLAnalysis = () => {
  const [searchParams] = useSearchParams();
  const employeeId = searchParams.get('employeeId');
  const employeeName = searchParams.get('employeeName');
  const [mlData, setMlData] = useState<any>(null);
  const [fishData, setFishData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (employeeId) {
      loadAnalysis();
    }
  }, [employeeId]);

  const loadAnalysis = async () => {
    try {
      setLoading(true);
      const [mlAnalysis, rawData] = await Promise.all([
        mlAPI.analyzeEmployeeData(employeeId!),
        farmerAPI.getFishData(employeeId!)
      ]);
      setMlData(mlAnalysis);
      setFishData(rawData);
    } catch (error) {
      console.error('Error loading ML analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Brain className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p>Analyzing fish growth data...</p>
        </div>
      </div>
    );
  }

  if (!mlData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p>No analysis data available</p>
        </div>
      </div>
    );
  }

  const chartData = fishData.map((record: any, index) => ({
    day: index + 1,
    actual: record.averageWeight,
    linearPredicted: mlData.linearRegression.predictions[index]?.predicted || 0,
    xgboostPredicted: mlData.xgboostAnalysis.predictions[index]?.predicted || 0,
    temperature: record.temperature,
    dissolvedOxygen: record.dissolvedOxygen,
    ph: record.ph,
    ammonia: record.ammonia
  }));

  const featureImportanceData = Object.entries(mlData.xgboostAnalysis.featureImportance).map(([feature, importance]) => ({
    feature: feature.charAt(0).toUpperCase() + feature.slice(1),
    importance: Math.round((importance as number) * 100)
  }));

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">ML Fish Growth Analysis</h1>
          <p className="text-muted-foreground">Employee: {employeeName}</p>
          <p className="text-sm text-muted-foreground">
            Analysis of {mlData.dataPoints} data points • Generated on {new Date(mlData.analysisDate).toLocaleString()}
          </p>
        </div>

        <Tabs defaultValue="models" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="models">Model Comparison</TabsTrigger>
            <TabsTrigger value="predictions">Future Predictions</TabsTrigger>
            <TabsTrigger value="features">Feature Analysis</TabsTrigger>
            <TabsTrigger value="data">Raw Data</TabsTrigger>
          </TabsList>

          <TabsContent value="models" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Model Performance */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    Model Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold text-blue-600">Linear Regression</h3>
                      <div className="grid grid-cols-2 gap-2 text-sm mt-2">
                        <div>R² Score: {mlData.linearRegression.r2}</div>
                        <div>Slope: {mlData.linearRegression.slope}</div>
                        <div>Intercept: {mlData.linearRegression.intercept}</div>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold text-green-600">XGBoost Ensemble</h3>
                      <div className="grid grid-cols-2 gap-2 text-sm mt-2">
                        <div>Accuracy: {mlData.xgboostAnalysis.accuracy}%</div>
                        <div>Model Type: Ensemble</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Model Comparison Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Actual vs Predicted</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="actual" stroke="#000000" strokeWidth={3} name="Actual" />
                      <Line type="monotone" dataKey="linearPredicted" stroke="#3b82f6" strokeWidth={2} name="Linear Regression" />
                      <Line type="monotone" dataKey="xgboostPredicted" stroke="#10b981" strokeWidth={2} name="XGBoost" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="predictions" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Future Predictions Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    7-Day Growth Forecast
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={mlData.predictions}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="predicted" stroke="#f59e0b" strokeWidth={2} name="Predicted Weight" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Predictions Table */}
              <Card>
                <CardHeader>
                  <CardTitle>Prediction Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Day</TableHead>
                        <TableHead>Weight (g)</TableHead>
                        <TableHead>Confidence</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mlData.predictions.map((pred: any) => (
                        <TableRow key={pred.day}>
                          <TableCell>Day {pred.day}</TableCell>
                          <TableCell>{pred.predicted}g</TableCell>
                          <TableCell>{Math.round(pred.confidence * 100)}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="features" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Feature Importance */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Feature Importance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={featureImportanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="feature" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="importance" fill="#8884d8" name="Importance %" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Water Quality Correlation */}
              <Card>
                <CardHeader>
                  <CardTitle>Water Quality vs Growth</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <ScatterChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="temperature" name="Temperature" />
                      <YAxis dataKey="actual" name="Weight" />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                      <Scatter dataKey="actual" fill="#8884d8" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="data" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Raw Fish Growth Data
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                   
                 
                        <TableHead>Temperature (°C)</TableHead>
                        <TableHead>DO (mg/L)</TableHead>
                        <TableHead>pH</TableHead>
                        <TableHead>Ammonia (mg/L)</TableHead>
                        <TableHead>Feed (kg)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {fishData.map((record: any) => (
                        <TableRow key={record._id}>
                          <TableCell>{new Date(record.recordDate).toLocaleDateString()}</TableCell>
                          <TableCell>{record.fishCount}</TableCell>
                          <TableCell>{record.averageWeight}</TableCell>
                          <TableCell>{record.temperature}</TableCell>
                          <TableCell>{record.dissolvedOxygen}</TableCell>
                          <TableCell>{record.ph}</TableCell>
                          <TableCell>{record.ammonia}</TableCell>
                          <TableCell>{record.feedAmount}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default MLAnalysis;