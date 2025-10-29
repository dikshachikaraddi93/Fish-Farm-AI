import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SensorCardProps {
  title: string;
  value: string | number;
  unit: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "stable";
  status?: "optimal" | "warning" | "critical";
  description?: string;
}

export const SensorCard = ({ 
  title, 
  value, 
  unit, 
  icon: Icon, 
  trend = "stable",
  status = "optimal",
  description 
}: SensorCardProps) => {
  const statusColors = {
    optimal: "text-success",
    warning: "text-warning",
    critical: "text-destructive",
  };

  const trendIcons = {
    up: "↑",
    down: "↓",
    stable: "→",
  };

  return (
    <Card className="shadow-card hover:shadow-glow transition-all duration-300 border-border/50">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className={cn("h-5 w-5", statusColors[status])} />
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <div className={cn("text-3xl font-bold", statusColors[status])}>
            {value}
          </div>
          <span className="text-sm text-muted-foreground">{unit}</span>
          <span className={cn("text-lg ml-auto", statusColors[status])}>
            {trendIcons[trend]}
          </span>
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-2">{description}</p>
        )}
      </CardContent>
    </Card>
  );
};
