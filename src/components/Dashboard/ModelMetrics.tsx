import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const models = [
  { name: "Random Forest", accuracy: 94.2, color: "bg-primary" },
  { name: "XGBoost", accuracy: 96.8, color: "bg-accent" },
  { name: "Neural Network", accuracy: 93.5, color: "bg-secondary" },
  { name: "SVM", accuracy: 89.7, color: "bg-muted-foreground" },
];

export const ModelMetrics = () => {
  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>ML Model Performance</CardTitle>
        <CardDescription>
          Prediction accuracy comparison across algorithms
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {models.map((model) => (
          <div key={model.name} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{model.name}</span>
              <span className="text-muted-foreground">{model.accuracy}%</span>
            </div>
            <Progress value={model.accuracy} className="h-2" />
          </div>
        ))}

        <div className="pt-4 border-t space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Active Model</span>
            <span className="font-semibold text-accent">XGBoost</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Training Data</span>
            <span className="font-semibold">18,450 samples</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Last Updated</span>
            <span className="font-semibold">2 hours ago</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
