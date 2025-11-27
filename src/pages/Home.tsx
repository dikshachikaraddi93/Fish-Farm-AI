import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, BarChart3, Fish, Waves, Zap, MessageSquare, Star, Users, TrendingUp, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Home = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [feedback, setFeedback] = useState({ name: "", email: "", message: "", rating: 5 });

  const submitFeedback = () => {
    toast({ title: "Thank you for your feedback!", description: "We appreciate your input." });
    setFeedback({ name: "", email: "", message: "", rating: 5 });
  };

  return (
    <div className="min-h-screen bg-gradient-ocean">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/10 backdrop-blur-md z-50 border-b border-white/20">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-white">
            <Fish className="h-8 w-8" />
            <span className="text-xl font-bold">AquaAI</span>
          </div>
          <div className="flex gap-4">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="border-white text-white hover:bg-white/10">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Feedback
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Share Your Feedback</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Name</Label>
                    <Input value={feedback.name} onChange={(e) => setFeedback({...feedback, name: e.target.value})} />
                  </div>
                  <div>
                    <Label>Email</Label>
                    <Input value={feedback.email} onChange={(e) => setFeedback({...feedback, email: e.target.value})} />
                  </div>
                  <div>
                    <Label>Rating</Label>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(star => (
                        <Star 
                          key={star} 
                          className={`h-6 w-6 cursor-pointer ${star <= feedback.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                          onClick={() => setFeedback({...feedback, rating: star})}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label>Message</Label>
                    <Textarea value={feedback.message} onChange={(e) => setFeedback({...feedback, message: e.target.value})} rows={4} />
                  </div>
                  <Button onClick={submitFeedback} className="w-full">Submit Feedback</Button>
                </div>
              </DialogContent>
            </Dialog>
            <Button onClick={() => navigate("/auth")} className="bg-white text-primary hover:bg-white/90">
              Login
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4">
        <div className="container mx-auto text-center text-white">
          <div className="mb-8">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-white/20 rounded-full blur-3xl w-32 h-32 mx-auto"></div>
              <Fish className="h-20 w-20 mx-auto mb-4 animate-pulse relative z-10" />
            </div>
            <h1 className="text-6xl font-bold mb-6 animate-fade-in bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
              Smart Fish Farming
            </h1>
            <p className="text-xl mb-8 text-primary-foreground/90 max-w-3xl mx-auto leading-relaxed">
              Transform your aquaculture operations with AI-powered insights. Monitor water quality, 
              predict fish growth, and optimize feeding schedules for maximum productivity.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button 
              size="lg" 
              onClick={() => navigate("/auth")}
              className="bg-white text-primary hover:bg-white/90 shadow-glow px-8 py-4 text-lg"
            >
              Start Free Trial
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-white text-white hover:bg-white/10 px-8 py-4 text-lg"
            >
              Watch Demo
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">50K+</div>
              <div className="text-white/80">Fish Monitored</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">95%</div>
              <div className="text-white/80">Accuracy Rate</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">30%</div>
              <div className="text-white/80">Growth Increase</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-background">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Powerful Features</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to revolutionize your aquaculture operations
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="shadow-card hover:shadow-glow transition-all duration-300 group">
              <CardHeader>
                <div className="bg-blue-100 w-16 h-16 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                  <BarChart3 className="h-8 w-8 text-blue-600" />
                </div>
                <CardTitle>AI Analytics</CardTitle>
                <p className="text-muted-foreground">
                  Advanced machine learning for growth prediction and optimization
                </p>
              </CardHeader>
            </Card>

            <Card className="shadow-card hover:shadow-glow transition-all duration-300 group">
              <CardHeader>
                <div className="bg-green-100 w-16 h-16 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-200 transition-colors">
                  <Waves className="h-8 w-8 text-green-600" />
                </div>
                <CardTitle>Water Monitoring</CardTitle>
                <p className="text-muted-foreground">
                  Real-time tracking of temperature, pH, oxygen, and ammonia levels
                </p>
              </CardHeader>
            </Card>

            <Card className="shadow-card hover:shadow-glow transition-all duration-300 group">
              <CardHeader>
                <div className="bg-purple-100 w-16 h-16 rounded-lg flex items-center justify-center mb-4 group-hover:bg-purple-200 transition-colors">
                  <Users className="h-8 w-8 text-purple-600" />
                </div>
                <CardTitle>Team Management</CardTitle>
                <p className="text-muted-foreground">
                  Manage companies, employees, and track individual farmer performance
                </p>
              </CardHeader>
            </Card>

            <Card className="shadow-card hover:shadow-glow transition-all duration-300 group">
              <CardHeader>
                <div className="bg-orange-100 w-16 h-16 rounded-lg flex items-center justify-center mb-4 group-hover:bg-orange-200 transition-colors">
                  <TrendingUp className="h-8 w-8 text-orange-600" />
                </div>
                <CardTitle>Growth Tracking</CardTitle>
                <p className="text-muted-foreground">
                  Comprehensive charts and analytics for fish growth monitoring
                </p>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-50 to-green-50">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">Why Choose AquaAI?</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <Shield className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Proven Results</h3>
                    <p className="text-muted-foreground">Increase fish growth rates by up to 30% with our AI-driven insights.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <Zap className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Easy Integration</h3>
                    <p className="text-muted-foreground">Simple setup with existing farm infrastructure and equipment.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-purple-100 p-2 rounded-lg">
                    <Users className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Expert Support</h3>
                    <p className="text-muted-foreground">24/7 technical support and aquaculture expertise at your fingertips.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-xl">
              <h3 className="text-2xl font-bold mb-6 text-center">Start Your Free Trial</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span>✓ 30-day free trial</span>
                </div>
                <div className="flex justify-between">
                  <span>✓ No credit card required</span>
                </div>
                <div className="flex justify-between">
                  <span>✓ Full feature access</span>
                </div>
                <div className="flex justify-between">
                  <span>✓ Expert onboarding</span>
                </div>
                <Button onClick={() => navigate("/auth")} className="w-full mt-6" size="lg">
                  Get Started Now
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Fish className="h-8 w-8" />
                <span className="text-xl font-bold">AquaAI</span>
              </div>
              <p className="text-gray-400">Revolutionizing aquaculture with artificial intelligence.</p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Features</li>
                <li>Pricing</li>
                <li>API</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li>About</li>
                <li>Blog</li>
                <li>Careers</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Help Center</li>
                <li>Contact</li>
                <li>Status</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 AquaAI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;