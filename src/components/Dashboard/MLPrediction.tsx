import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Brain, TrendingUp } from "lucide-react";
import { mlAPI } from "@/lib/api";

const MLPrediction = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<any>(null);
  const [params, setParams] = useState({
    temperature: 26,
    dissolvedOxygen: 7.5,
    ph: 7.5,
    ammonia: 0.01,
    fishAge: 12,
    currentWeight: 150
  });

  const handlePredict = async () => {
    setLoading(true);
    try {
      const result = await mlAPI.predictGrowth(params);
      setPrediction(result);
      toast({
        title: "Prediction complete",
        description: `Growth rate: ${result.prediction.growthRate}%`,
      });
    } catch (error: any) {
      toast({
        title: "Prediction failed",
        description: error.response?.data?.message || "Failed to predict growth",
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          <CardTitle>Fish Growth Prediction</CardTitle>
        </div>
        <CardDescription>AI-powered growth prediction using water quality data</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Temperature (°C)</Label>
            <Input
              type="number"
              value={params.temperature}
              onChange={(e) => setParams({...params, temperature: Number(e.target.value)})}
            />
          </div>
          <div>
            <Label>Dissolved Oxygen (mg/L)</Label>
            <Input
              type="number"
              value={params.dissolvedOxygen}
              onChange={(e) => setParams({...params, dissolvedOxygen: Number(e.target.value)})}
            />
          </div>
          <div>
            <Label>pH Level</Label>
            <Input
              type="number"
              step="0.1"
              value={params.ph}
              onChange={(e) => setParams({...params, ph: Number(e.target.value)})}
            />
          </div>
          <div>
            <Label>Ammonia (mg/L)</Label>
            <Input
              type="number"
              step="0.001"
              value={params.ammonia}
              onChange={(e) => setParams({...params, ammonia: Number(e.target.value)})}
            />
          </div>
          <div>
            <Label>Fish Age (weeks)</Label>
            <Input
              type="number"
              value={params.fishAge}
              onChange={(e) => setParams({...params, fishAge: Number(e.target.value)})}
            />
          </div>
          <div>
            <Label>Current Weight (g)</Label>
            <Input
              type="number"
              value={params.currentWeight}
              onChange={(e) => setParams({...params, currentWeight: Number(e.target.value)})}
            />
          </div>
        </div>

        <Button onClick={handlePredict} disabled={loading} className="w-full gap-2">
          {loading ? "Predicting..." : <><TrendingUp className="h-4 w-4" />Predict Growth</>}
        </Button>

        {prediction && (
          <div className="space-y-3 mt-4 p-4 bg-muted rounded-lg">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Predicted Weight</p>
                <p className="text-2xl font-bold">{prediction.prediction.predictedWeight}g</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Growth Rate</p>
                <p className="text-2xl font-bold text-green-600">{prediction.prediction.growthRate}%</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Confidence: {prediction.prediction.confidenceScore}%</p>
              <p className="text-sm text-muted-foreground">Timeframe: {prediction.prediction.timeframe}</p>
            </div>
            {prediction.recommendations && (
              <div>
                <p className="font-medium mb-2">Recommendations:</p>
                <ul className="text-sm space-y-1">
                  {prediction.recommendations.map((rec: string, idx: number) => (
                    <li key={idx} className="text-muted-foreground">• {rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MLPrediction;