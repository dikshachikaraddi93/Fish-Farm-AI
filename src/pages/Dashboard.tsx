import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Thermometer, Droplet, Activity, Flame, Upload, LogOut } from "lucide-react";
import { SensorCard } from "@/components/Dashboard/SensorCard";
import { GrowthChart } from "@/components/Dashboard/GrowthChart";
import { WaterQualityChart } from "@/components/Dashboard/WaterQualityChart";
import { FeedingOptimizer } from "@/components/Dashboard/FeedingOptimizer";
import { ModelMetrics } from "@/components/Dashboard/ModelMetrics";
import { useToast } from "@/hooks/use-toast";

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
