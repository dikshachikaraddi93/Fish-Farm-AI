import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Upload, ArrowLeft, FileSpreadsheet, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

const UploadPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisData, setAnalysisData] = useState<any>(null);

  useEffect(() => {
    const user = localStorage.getItem("aqua_user");
    if (!user) {
      navigate("/auth");
    }
  }, [navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setAnalysisData(null);
    }
  };

  const analyzeFile = async () => {
    if (!file) return;

    setAnalyzing(true);
    
    // Simulate file analysis with mock data
    setTimeout(() => {
      const mockAnalysis = {
        summary: {
          totalReadings: 144,
          avgTemperature: 25.4,
          avgDO: 7.1,
          avgPH: 7.9,
          avgAmmonia: 0.028,
        },
        trends: [
          { time: "00:00", temperature: 24.2, do: 7.3, ph: 7.8, ammonia: 0.02 },
          { time: "04:00", temperature: 24.8, do: 7.2, ph: 7.9, ammonia: 0.025 },
          { time: "08:00", temperature: 25.5, do: 7.0, ph: 8.0, ammonia: 0.03 },
          { time: "12:00", temperature: 26.2, do: 6.8, ph: 8.1, ammonia: 0.035 },
          { time: "16:00", temperature: 26.0, do: 6.9, ph: 8.0, ammonia: 0.032 },
          { time: "20:00", temperature: 25.2, do: 7.1, ph: 7.9, ammonia: 0.028 },
        ],
        alerts: [
          { severity: "warning", message: "pH levels trending high during midday" },
          { severity: "info", message: "Temperature variations within acceptable range" },
          { severity: "optimal", message: "Dissolved oxygen levels stable" },
        ],
      };

      setAnalysisData(mockAnalysis);
      setAnalyzing(false);
      
      toast({
        title: "Analysis complete",
        description: `Processed ${mockAnalysis.summary.totalReadings} water quality readings`,
      });
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-gradient-ocean text-primary-foreground">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => navigate("/dashboard")}
              className="gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Water Quality Data Upload</h1>
              <p className="text-primary-foreground/80">Upload and analyze your water quality measurements</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upload Section */}
          <Card className="shadow-card">
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-primary" />
                <CardTitle>Upload Data File</CardTitle>
              </div>
              <CardDescription>
                Upload CSV or Excel file containing water quality parameters
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file">Select File</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileChange}
                />
                {file && (
                  <p className="text-sm text-muted-foreground">
                    Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
                  </p>
                )}
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <h4 className="font-medium mb-2">Expected Format:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Temperature (°C)</li>
                  <li>• Dissolved Oxygen (mg/L)</li>
                  <li>• pH Level</li>
                  <li>• Ammonia (mg/L)</li>
                  <li>• Timestamp</li>
                </ul>
              </div>

              <Button
                onClick={analyzeFile}
                disabled={!file || analyzing}
                className="w-full gap-2"
              >
                {analyzing ? (
                  <>Analyzing...</>
                ) : (
                  <>
                    <TrendingUp className="h-4 w-4" />
                    Analyze Data
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Analysis Results */}
          {analysisData && (
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Analysis Summary</CardTitle>
                <CardDescription>Key metrics from your uploaded data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-aqua p-3 rounded-lg text-white">
                    <p className="text-sm opacity-90">Avg Temperature</p>
                    <p className="text-2xl font-bold">{analysisData.summary.avgTemperature}°C</p>
                  </div>
                  <div className="bg-primary p-3 rounded-lg text-primary-foreground">
                    <p className="text-sm opacity-90">Avg DO</p>
                    <p className="text-2xl font-bold">{analysisData.summary.avgDO} mg/L</p>
                  </div>
                  <div className="bg-accent p-3 rounded-lg text-accent-foreground">
                    <p className="text-sm opacity-90">Avg pH</p>
                    <p className="text-2xl font-bold">{analysisData.summary.avgPH}</p>
                  </div>
                  <div className="bg-secondary p-3 rounded-lg text-secondary-foreground">
                    <p className="text-sm opacity-90">Avg Ammonia</p>
                    <p className="text-2xl font-bold">{analysisData.summary.avgAmmonia} mg/L</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Insights</h4>
                  {analysisData.alerts.map((alert: any, idx: number) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg text-sm ${
                        alert.severity === "warning"
                          ? "bg-warning/10 text-warning border border-warning/20"
                          : alert.severity === "optimal"
                          ? "bg-success/10 text-success border border-success/20"
                          : "bg-primary/10 text-primary border border-primary/20"
                      }`}
                    >
                      {alert.message}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Detailed Charts */}
        {analysisData && (
          <div className="mt-6 space-y-6">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Temperature & DO Trends</CardTitle>
                <CardDescription>24-hour water quality parameter analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analysisData.trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Line type="monotone" dataKey="temperature" stroke="hsl(var(--accent))" strokeWidth={2} name="Temperature (°C)" />
                    <Line type="monotone" dataKey="do" stroke="hsl(var(--primary))" strokeWidth={2} name="DO (mg/L)" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>pH & Ammonia Levels</CardTitle>
                <CardDescription>Water chemistry parameters over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analysisData.trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="ph" fill="hsl(var(--secondary))" name="pH" />
                    <Bar dataKey="ammonia" fill="hsl(var(--destructive))" name="Ammonia (mg/L)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};

export default UploadPage;
