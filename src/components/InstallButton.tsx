import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Download, X } from 'lucide-react';

export function InstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstall(true);
      setShowBanner(true); // Auto-show banner
    };

    // Check if mobile device
    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
      // Show install prompt immediately on mobile
      setTimeout(() => setShowBanner(true), 2000);
    }

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) {
      // Fallback for devices that don't support PWA install
      window.location.href = '/download';
      return;
    }
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setShowInstall(false);
      setShowBanner(false);
    }
    setDeferredPrompt(null);
  };

  const closeBanner = () => {
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <>
      {/* Install Banner */}
      <div className="fixed top-0 left-0 right-0 bg-blue-600 text-white p-3 z-50 shadow-lg">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div className="flex items-center gap-3">
            <Download className="w-5 h-5" />
            <div>
              <p className="font-medium text-sm">Install Fish Farm AI</p>
              <p className="text-xs opacity-90">Get the full app experience</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={handleInstall}
              size="sm"
              className="bg-white text-blue-600 hover:bg-gray-100 text-xs px-3 py-1"
            >
              Install
            </Button>
            <Button 
              onClick={closeBanner}
              size="sm"
              variant="ghost"
              className="text-white hover:bg-blue-700 p-1"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Floating Install Button */}
      {showInstall && (
        <Button 
          onClick={handleInstall}
          className="fixed bottom-4 right-4 z-40 bg-blue-600 hover:bg-blue-700 shadow-lg"
        >
          <Download className="w-4 h-4 mr-2" />
          Install App
        </Button>
      )}
    </>
  );
}