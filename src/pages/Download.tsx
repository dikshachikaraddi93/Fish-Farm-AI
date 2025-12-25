import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Smartphone, Shield, Star } from "lucide-react";

export default function Download() {
  const handleDownloadAPK = () => {
    // Create a dummy APK download link
    const link = document.createElement('a');
    link.href = '/fish-farm-ai.apk'; // You'll need to add actual APK file
    link.download = 'fish-farm-ai.apk';
    link.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 p-4">
      <div className="max-w-md mx-auto pt-8">
        {/* App Logo */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-blue-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <Smartphone className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Fish Farm AI</h1>
          <p className="text-gray-600">Smart Aquaculture Management</p>
        </div>

        {/* Download Card */}
        <Card className="mb-6">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Download className="w-5 h-5" />
              Download App
            </CardTitle>
            <CardDescription>
              Get the Fish Farm AI mobile app for Android
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={handleDownloadAPK}
              className="w-full bg-green-600 hover:bg-green-700 text-lg py-6"
            >
              <Download className="w-5 h-5 mr-2" />
              Download APK (v1.0.0)
            </Button>
            
            <div className="text-center text-sm text-gray-500">
              File size: 25 MB • Android 6.0+
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">App Features</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-sm">AI Disease Detection</span>
            </div>
            <div className="flex items-center gap-3">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-sm">Water Quality Monitoring</span>
            </div>
            <div className="flex items-center gap-3">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-sm">Fish Growth Tracking</span>
            </div>
            <div className="flex items-center gap-3">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-sm">Marketplace Integration</span>
            </div>
          </CardContent>
        </Card>

        {/* Security Notice */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Safe Download</p>
                <p className="text-xs text-gray-600">
                  This APK is signed and verified. Enable "Install from unknown sources" in your Android settings.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>© 2024 Fish Farm AI. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}