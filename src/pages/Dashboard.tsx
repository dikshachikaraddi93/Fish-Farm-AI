import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Thermometer, Droplet, Activity, Flame, Upload, LogOut, Settings, Users, ShoppingCart } from "lucide-react";
import { SensorCard } from "@/components/Dashboard/SensorCard";
import { GrowthChart } from "@/components/Dashboard/GrowthChart";
import { WaterQualityChart } from "@/components/Dashboard/WaterQualityChart";
import { FeedingOptimizer } from "@/components/Dashboard/FeedingOptimizer";
import { ModelMetrics } from "@/components/Dashboard/ModelMetrics";
import { useToast } from "@/hooks/use-toast";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import FishGrowthGraph from "@/components/FishGrowthGraph";

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const user = localStorage.getItem("aqua_user");
    if (!user) {
      navigate("/auth");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("aqua_user");
    toast({
      title: "Logged out",
      description: "You have been logged out successfully",
    });
    navigate("/auth");
  };
  
  // --- Mock / demo data (replace with API integration in production) ---
  const mockFarmData = {
    current_parameters: {
      temperature: 28.5,
      ph: 7.2,
      ammonia: 0.05,
      nitrite: 0.02,
      nitrate: 10,
      dissolved_oxygen: 7.5,
      timestamp: '2024-03-15T10:30:00Z'
    },
    historical_data: [
      { date: '2024-01-01', pond: 1, morningTemp: 27.0, afternoonTemp: 28.6, do: 7.4, ph: 7.1, feedKg: 2.0, avg_weight_g: 50 },
      { date: '2024-01-15', pond: 1, morningTemp: 27.5, afternoonTemp: 28.7, do: 7.3, ph: 7.0, feedKg: 2.1, avg_weight_g: 75 },
      { date: '2024-02-01', pond: 1, morningTemp: 27.9, afternoonTemp: 28.7, do: 7.2, ph: 7.2, feedKg: 2.0, avg_weight_g: 95 },
      { date: '2024-02-15', pond: 1, morningTemp: 28.0, afternoonTemp: 28.0, do: 7.0, ph: 7.3, feedKg: 2.2, avg_weight_g: 120 },
      { date: '2024-03-01', pond: 1, morningTemp: 28.1, afternoonTemp: 28.6, do: 7.6, ph: 7.2, feedKg: 2.3, avg_weight_g: 145 },
      { date: '2024-03-15', pond: 1, morningTemp: 28.3, afternoonTemp: 28.7, do: 7.5, ph: 7.2, feedKg: 2.4, avg_weight_g: 165 }
    ]
  };

  // --- Simple inference helpers (rules as a stand-in for ML models) ---
  const classifyCondition = (params: { ph: number; temp: number; o2: number; nh3: number }) => {
    const { ph, temp, o2: oxygen, nh3 } = params;
    // Adjusted thresholds: nh3 > 0.5 -> Critical, nh3 > 0.25 -> Poor
    if (nh3 > 0.5 || ph < 5.5 || ph > 10 || temp > 36 || oxygen < 3) return { condition: 'Critical', confidence: 0.92 };
    if (nh3 > 0.25 || oxygen < 4 || temp >= 32 || ph < 6 || ph > 9) return { condition: 'Poor', confidence: 0.85 };
    if (oxygen < 5 || temp >= 30) return { condition: 'Fair', confidence: 0.75 };
    return { condition: 'Good', confidence: 0.95 };
  };

  const detectDiseases = (params: { ph: number; temp: number; o2: number; nh3: number; mortalityRate?: number }) => {
    const list: Array<{ id: string; name: string; severity: 'low'|'medium'|'high'; recommendation: string }> = [];
    const { ph, temp, o2: oxygen, nh3, mortalityRate = 0 } = params;

    if (nh3 > 0.25 && nh3 <= 0.5) {
      list.push({
        id: 'ammonia_toxicity',
        name: 'Ammonia Toxicity Risk',
        severity: 'high',
        recommendation: 'Increase water exchange, reduce feeding immediately, consider biofilters/zeolite and beneficial bacteria.'
      });
    } else if (nh3 > 0.5) {
      list.push({
        id: 'ammonia_critical',
        name: 'Severe Ammonia Toxicity',
        severity: 'high',
        recommendation: 'Immediate pond flushing, stop feeding, emergency aeration and consult veterinarian.'
      });
    }

    if (oxygen < 5 && oxygen >= 4) {
      list.push({
        id: 'low_oxygen',
        name: 'Low Oxygen Stress',
        severity: 'medium',
        recommendation: 'Turn on aerators/circulators, reduce stocking density if possible, check for surface scum and blockages.'
      });
    } else if (oxygen < 4) {
      list.push({
        id: 'severe_hypoxia',
        name: 'Severe Hypoxia / Mortality Risk',
        severity: 'high',
        recommendation: 'Emergency aeration and immediate monitoring for gasping; consider partial water exchange.'
      });
    }

    if (temp > 35) {
      list.push({ id: 'thermal_critical', name: 'Thermal Stress / Organ Failure Risk', severity: 'high', recommendation: 'Provide shading, increase water depth and monitor fish closely.' });
    } else if (temp >= 32) {
      list.push({ id: 'thermal_risk', name: 'High Temperature - Increased Disease Susceptibility', severity: 'medium', recommendation: 'Increase aeration and monitor feeding; avoid overfeeding.' });
    }

    if (ph < 6.5) {
      list.push({ id: 'ph_low', name: 'Low pH (Acidic)', severity: 'medium', recommendation: 'Add calcium carbonate (limestone) carefully; perform gradual adjustments and re-test.' });
    } else if (ph > 8.5) {
      list.push({ id: 'ph_high', name: 'High pH (Alkaline)', severity: 'medium', recommendation: 'Increase water exchange and aeration; avoid sudden chemical adjustments.' });
    }

    if ((mortalityRate || 0) > 0.05) {
      list.push({ id: 'elevated_mortality', name: 'Elevated Mortality Observed', severity: 'high', recommendation: 'Isolate sick fish if practical, reduce feed, and perform diagnostic tests.' });
    }

    return list.length > 0 ? list : [{ id: 'none', name: 'None', severity: 'low', recommendation: 'No immediate issues detected.' }];
  };

  const predictNextWeight = (history: any[], daysAhead = 3) => {
    if (!history || history.length < 2) return null;
    const pts = history.map(h => ({ x: new Date(h.date).getTime(), y: h.avg_weight_g }));
    const n = pts.length;
    const sumX = pts.reduce((s, p) => s + p.x, 0);
    const sumY = pts.reduce((s, p) => s + p.y, 0);
    const sumXY = pts.reduce((s, p) => s + p.x * p.y, 0);
    const sumXX = pts.reduce((s, p) => s + p.x * p.x, 0);
    const denom = n * sumXX - sumX * sumX;
    if (denom === 0) return null;
    const slope = (n * sumXY - sumX * sumY) / denom;
    const intercept = (sumY - slope * sumX) / n;
    const lastTs = pts[pts.length - 1].x;
    const futureTs = lastTs + daysAhead * 24 * 60 * 60 * 1000;
    const pred = Math.max(0, Math.round(intercept + slope * futureTs));
    return { date: new Date(futureTs).toISOString(), avg_weight_g: pred };
  };

  // derive current params from mock data (replace with real-time feed later)
  const latest = mockFarmData.historical_data[mockFarmData.historical_data.length - 1];
  const params = {
    ph: mockFarmData.current_parameters?.ph ?? latest.ph,
    temp: mockFarmData.current_parameters?.temperature ?? latest.morningTemp,
    o2: mockFarmData.current_parameters?.dissolved_oxygen ?? latest.do,
    nh3: mockFarmData.current_parameters?.ammonia ?? (latest.ammonia || 0),
    feed: latest.feedKg || 0
  };

  const modelA = classifyCondition({ ph: params.ph, temp: params.temp, o2: params.o2, nh3: params.nh3 });
  const modelB = detectDiseases({ ph: params.ph, temp: params.temp, o2: params.o2, nh3: params.nh3 });
  const growthPrediction = predictNextWeight(mockFarmData.historical_data, 3);
  

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-gradient-ocean text-primary-foreground">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold mb-2">Aquaculture Predictive Modeling System</h1>
              <p className="text-primary-foreground/80">
                AI-driven fish growth forecasting and optimization platform
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => navigate("/admin")}
                className="gap-2"
              >
                <Settings className="h-4 w-4" />
                Admin Panel
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate("/farmer")}
                className="gap-2"
              >
                <Users className="h-4 w-4" />
                Farmer Entry
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate("/view-data")}
                className="gap-2"
              >
                <Users className="h-4 w-4" />
                View Data
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate("/market")}
                className="gap-2"
              >
                <ShoppingCart className="h-4 w-4" />
                Market
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate("/upload")}
                className="gap-2"
              >
                <Upload className="h-4 w-4" />
                Upload Data
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="container mx-auto px-4 py-8">
        {/* Real-time Sensor Monitoring */}
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Real-time Environmental Monitoring</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <SensorCard
              title="Water Temperature"
              value={25.8}
              unit="°C"
              icon={Thermometer}
              trend="up"
              status="optimal"
              description="Within optimal range"
            />
            <SensorCard
              title="Dissolved Oxygen"
              value={7.2}
              unit="mg/L"
              icon={Droplet}
              trend="stable"
              status="optimal"
              description="Healthy oxygen levels"
            />
            <SensorCard
              title="pH Level"
              value={7.8}
              unit="pH"
              icon={Activity}
              trend="down"
              status="warning"
              description="Slightly elevated"
            />
            <SensorCard
              title="Ammonia (NH₃)"
              value={0.03}
              unit="mg/L"
              icon={Flame}
              trend="stable"
              status="optimal"
              description="Safe concentration"
            />
          </div>
        </section>

        {/* Charts and Analytics */}
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Predictive Analytics</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GrowthChart />
            <FeedingOptimizer />
          </div>
        </section>

        <section className="mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <WaterQualityChart />
            <ModelMetrics />
          </div>
        </section>

        {/* ML Analysis & Growth */}
        <section className="mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>ML Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-3">
                  <div className="text-sm font-medium">Fish Condition</div>
                  <div className="mt-2">
                    <Badge className="bg-green-100 text-green-800">{modelA.condition}</Badge>
                    <span className="text-xs text-muted-foreground ml-2">{Math.round(modelA.confidence * 100)}% confidence</span>
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium">Diseases / Stressors</div>
                  <div className="mt-2 space-y-3">
                    {modelB.map((d: any, i: number) => (
                      <div key={d.id || i} className="">
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-medium">{d.name}</div>
                          <Badge className={d.severity === 'high' ? 'bg-red-100 text-red-800' : d.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}>{d.severity}</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">{d.recommendation}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actionable Advice</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {modelA.condition === 'Poor' || modelA.condition === 'Critical' ? (
                    <div className="p-3 bg-destructive/10 rounded">Immediate Action Required: Check for sick or dying fish. Reduce feeding by 50% immediately. Test water quality manually.</div>
                  ) : null}

                  {params.nh3 > 0.25 ? (
                    <div className="p-3 bg-warning/10 rounded">Ammonia Alert! Increase water exchange rate (flush pond). Reduce or temporarily stop feeding. Consider adding beneficial bacteria or zeolite.</div>
                  ) : null}

                  {params.o2 < 5 ? (
                    <div className="p-3 bg-warning/10 rounded">Oxygen Deficiency Warning! Immediately turn on aeration/circulators. Monitor fish activity for gasping.</div>
                  ) : null}

                  {Math.abs(latest.morningTemp - latest.afternoonTemp) > 4 ? (
                    <div className="p-3 bg-warning/10 rounded">Thermal Stress Detected: Ensure pond depth and shading. Monitor fish for reduced appetite or erratic swimming.</div>
                  ) : null}

                  {(params.ph < 6.5 || params.ph > 8.5) ? (
                    <div className="p-3 bg-warning/10 rounded">pH Imbalance: If low, add calcium carbonate (CaCO3). If high, increase aeration or water exchange.</div>
                  ) : null}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fish Growth Analysis (Average Weight)</CardTitle>
              </CardHeader>
              <CardContent>
                <FishGrowthGraph data={mockFarmData.historical_data} predicted={growthPrediction ? [growthPrediction] : []} height={240} />
                {growthPrediction ? (
                  <div className="text-sm text-muted-foreground mt-2">Predicted avg weight in 3 days: <strong>{growthPrediction.avg_weight_g} g</strong></div>
                ) : null}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Detailed Records */}
        <section className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Records</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Pond</TableHead>
                      <TableHead>Morning Temp (°C)</TableHead>
                      <TableHead>Afternoon Temp (°C)</TableHead>
                      <TableHead>DO (mg/L)</TableHead>
                      <TableHead>pH</TableHead>
                      <TableHead>Feed (kg)</TableHead>
                  
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockFarmData.historical_data.map((r, i) => (
                      <TableRow key={i}>
                        <TableCell>{new Date(r.date).toLocaleDateString()}</TableCell>
                        <TableCell>{r.pond}</TableCell>
                        <TableCell>{r.morningTemp}</TableCell>
                        <TableCell>{r.afternoonTemp}</TableCell>
                        <TableCell>{r.do}</TableCell>
                        <TableCell>{r.ph}</TableCell>
                        <TableCell>{r.feedKg}</TableCell>

                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* System Info */}
        <section className="bg-card border border-border rounded-lg p-6 shadow-card">
          <h2 className="text-xl font-semibold mb-4">System Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Active Sensors:</span>
              <span className="ml-2 font-semibold text-success">12/12 Online</span>
            </div>
            <div>
              <span className="text-muted-foreground">Data Collection:</span>
              <span className="ml-2 font-semibold text-accent">Every 5 minutes</span>
            </div>
            <div>
              <span className="text-muted-foreground">Farm Capacity:</span>
              <span className="ml-2 font-semibold text-primary">50,000 fish</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
