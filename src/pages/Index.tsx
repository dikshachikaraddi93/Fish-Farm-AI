import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Waves } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-ocean flex items-center justify-center p-4">
      <div className="text-center text-primary-foreground max-w-3xl">
        <Waves className="h-20 w-20 mx-auto mb-6 animate-pulse" />
        <h1 className="text-5xl font-bold mb-6">Aquaculture Predictive Modeling System</h1>
        <p className="text-xl mb-8 text-primary-foreground/90">
          AI-driven fish growth forecasting and water quality optimization for sustainable aquaculture
        </p>
        <div className="flex gap-4 justify-center">
          <Button
            size="lg"
            onClick={() => navigate("/home")}
            className="gap-2 bg-white text-primary hover:bg-white/90"
          >
            Explore Features
            <ArrowRight className="h-5 w-5" />
          </Button>
          <Button
            size="lg"
            onClick={() => navigate("/auth")}
            className="gap-2 border-white text-white hover:bg-white/10"
            variant="outline"
          >
            Get Started
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
