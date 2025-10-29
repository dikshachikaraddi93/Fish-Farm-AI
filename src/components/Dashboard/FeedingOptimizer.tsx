import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, TrendingUp, Droplets } from "lucide-react";

export const FeedingOptimizer = () => {
  return (
    <Card className="shadow-card border-accent/30">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-accent" />
          <CardTitle>RL Feeding Optimizer</CardTitle>
        </div>
        <CardDescription>
          Q-Learning recommendations based on current conditions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-3 bg-gradient-aqua rounded-lg text-white">
          <div>
            <p className="text-sm font-medium">Recommended Feed Rate</p>
            <p className="text-2xl font-bold">2.4 kg/hour</p>
          </div>
          <TrendingUp className="h-8 w-8" />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Next Feeding</span>
            <Badge variant="outline" className="bg-success/10 text-success border-success/30">
              In 2h 15m
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Water Quality Score</span>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
              Excellent (94/100)
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Growth Rate</span>
            <Badge variant="outline" className="bg-accent/10 text-accent border-accent/30">
              +12.3% vs target
            </Badge>
          </div>
        </div>

        <div className="pt-4 border-t">
          <div className="flex items-start gap-2">
            <Droplets className="h-4 w-4 text-primary mt-1" />
            <div>
              <p className="text-sm font-medium">System Advisory</p>
              <p className="text-xs text-muted-foreground mt-1">
                Optimal conditions detected. Increase feed rate by 8% to maximize growth efficiency.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
