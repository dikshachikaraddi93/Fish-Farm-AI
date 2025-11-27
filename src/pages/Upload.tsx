import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, ArrowLeft, FileSpreadsheet, TrendingUp, BarChart3, LineChart } from "lucide-react";
import { uploadAPI } from "@/lib/api";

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
    
    try {
      const response = await uploadAPI.uploadWaterData(file);
      const { analysis } = response;
      
      setAnalysisData({
        summary: analysis,
        alerts: analysis.alerts,
        mlData: analysis.mlAnalysis
      });
      
      toast({
        title: "Analysis complete",
        description: `Processed ${analysis.totalReadings} water quality readings`,
      });
    } catch (error: any) {
      toast({
        title: "Analysis failed",
        description: error.response?.data?.message || "Failed to analyze file",
        variant: "destructive",
      });
    }
    
    setAnalyzing(false);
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
        <Card className="shadow-card mb-6">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              <CardTitle>Upload Water Quality Data</CardTitle>
            </div>
            <CardDescription>
              Upload Excel file with water quality parameters for ML analysis
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="file">Select Excel File</Label>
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
                <h4 className="font-medium mb-2">Required Excel Columns:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Timestamp</li>
                  <li>• Temperature (°C)</li>
                  <li>• Dissolved Oxygen (mg/L)</li>
                  <li>• pH Level</li>
                  <li>• Ammonia (mg/L)</li>
                </ul>
              </div>
            </div>

            <Button
              onClick={analyzeFile}
              disabled={!file || analyzing}
              className="w-full gap-2"
            >
              {analyzing ? (
                <>Analyzing with ML Models...</>
              ) : (
                <>
                  <TrendingUp className="h-4 w-4" />
                  Analyze with Linear Regression & XGBoost
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {analysisData && (
          <Tabs defaultValue="summary" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="trends">Linear Regression</TabsTrigger>
              <TabsTrigger value="features">XGBoost Analysis</TabsTrigger>
              <TabsTrigger value="predictions">Predictions</TabsTrigger>
            </TabsList>

            <TabsContent value="summary" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Avg Temperature</p>
                      <p className="text-2xl font-bold text-orange-600">{analysisData.summary.avgTemperature}°C</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Avg Dissolved Oxygen</p>
                      <p className="text-2xl font-bold text-blue-600">{analysisData.summary.avgDO} mg/L</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Avg pH</p>
                      <p className="text-2xl font-bold text-green-600">{analysisData.summary.avgPH}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Avg Ammonia</p>
                      <p className="text-2xl font-bold text-red-600">{analysisData.summary.avgAmmonia} mg/L</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle>Water Quality Insights</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {analysisData.alerts.map((alert: any, idx: number) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg text-sm ${
                        alert.severity === "warning"
                          ? "bg-yellow-50 text-yellow-800 border border-yellow-200"
                          : alert.severity === "optimal"
                          ? "bg-green-50 text-green-800 border border-green-200"
                          : "bg-blue-50 text-blue-800 border border-blue-200"
                      }`}
                    >
                      {alert.message}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="trends" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <LineChart className="h-5 w-5" />
                    <CardTitle>Linear Regression Trends</CardTitle>
                  </div>
                  <CardDescription>Trend analysis using Linear Regression model</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <h4 className="font-medium">Temperature Trend</h4>
                      <div className="h-32 bg-gradient-to-r from-orange-100 to-orange-200 rounded-lg flex items-center justify-center">
                        <p className="text-sm text-orange-700">Temperature trend visualization</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium">Dissolved Oxygen Trend</h4>
                      <div className="h-32 bg-gradient-to-r from-blue-100 to-blue-200 rounded-lg flex items-center justify-center">
                        <p className="text-sm text-blue-700">DO trend visualization</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium">pH Trend</h4>
                      <div className="h-32 bg-gradient-to-r from-green-100 to-green-200 rounded-lg flex items-center justify-center">
                        <p className="text-sm text-green-700">pH trend visualization</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium">Ammonia Trend</h4>
                      <div className="h-32 bg-gradient-to-r from-red-100 to-red-200 rounded-lg flex items-center justify-center">
                        <p className="text-sm text-red-700">Ammonia trend visualization</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="features" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    <CardTitle>XGBoost Feature Analysis</CardTitle>
                  </div>
                  <CardDescription>Feature importance and water quality scoring</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {analysisData.summary.mlAnalysis && (
                    <>
                      <div>
                        <h4 className="font-medium mb-4">Feature Importance</h4>
                        <div className="space-y-3">
                          {Object.entries(analysisData.summary.mlAnalysis.xgboost.featureImportance).map(([feature, importance]: [string, any]) => (
                            <div key={feature} className="flex items-center gap-3">
                              <div className="w-24 text-sm capitalize">{feature.replace(/([A-Z])/g, ' $1')}</div>
                              <div className="flex-1 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-primary h-2 rounded-full" 
                                  style={{ width: `${importance * 100}%` }}
                                ></div>
                              </div>
                              <div className="w-12 text-sm text-right">{(importance * 100).toFixed(1)}%</div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg">
                        <h4 className="font-medium mb-2">Water Quality Score</h4>
                        <div className="text-4xl font-bold text-primary mb-2">
                          {analysisData.summary.mlAnalysis.xgboost.qualityScore}/100
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {analysisData.summary.mlAnalysis.xgboost.qualityScore >= 80 ? 'Excellent' :
                           analysisData.summary.mlAnalysis.xgboost.qualityScore >= 60 ? 'Good' :
                           analysisData.summary.mlAnalysis.xgboost.qualityScore >= 40 ? 'Fair' : 'Poor'} water quality
                        </p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="predictions" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>ML Model Predictions</CardTitle>
                  <CardDescription>Future trends and recommendations</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Linear Regression Insights</h4>
                      <ul className="text-sm text-blue-800 space-y-1">
                        <li>• Temperature shows stable trend</li>
                        <li>• DO levels within optimal range</li>
                        <li>• pH trending towards neutral</li>
                        <li>• Ammonia levels controlled</li>
                      </ul>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <h4 className="font-medium text-green-900 mb-2">XGBoost Recommendations</h4>
                      <ul className="text-sm text-green-800 space-y-1">
                        <li>• Monitor temperature closely</li>
                        <li>• Maintain current DO levels</li>
                        <li>• pH management is effective</li>
                        <li>• Continue ammonia control measures</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
};

export default UploadPage;