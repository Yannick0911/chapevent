"use client";

import { useState, useEffect } from "react";
import { Share, PlusSquare, X, Download, Smartphone } from "lucide-react";

export default function PwaPrompt() {
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone) {
      setIsStandalone(true);
      return;
    }

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIos(isIOSDevice);

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    });

    if (isIOSDevice) {
      const timer = setTimeout(() => setShowPrompt(true), 2500);
      return () => clearTimeout(timer);
    }
  }, []);

  if (isStandalone || !showPrompt) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") setShowPrompt(false);
      setDeferredPrompt(null);
    }
  };

  const glassStyle = {
    background: "rgba(8, 7, 17, 0.75)",
    backdropFilter: "blur(16px)",
    borderTop: "1px solid rgba(255, 255, 255, 0.1)",
  };

  return (
    <div className="fixed bottom-0 left-0 w-full z-50 p-4 md:p-6 animate-in slide-in-from-bottom-full duration-700">
      <div style={glassStyle} className="max-w-md mx-auto rounded-2xl p-5 shadow-[0_-10px_40px_rgba(132,204,22,0.15)] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#84CC16] to-[#06B6D4]" />
        
        <button onClick={() => setShowPrompt(false)} className="absolute top-3 right-3 p-1.5 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-gray-400">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-4 mt-2">
          <div className="p-3 bg-gradient-to-br from-[#84CC16]/20 to-[#06B6D4]/20 rounded-xl border border-white/10">
            <Smartphone className="w-6 h-6 text-[#84CC16]" />
          </div>
          
          <div className="flex-1">
            <h3 className="text-white font-black uppercase tracking-widest text-sm mb-1">Installer l'Application</h3>
            
            {isIos ? (
              <div className="text-gray-400 text-xs space-y-3 mt-3 font-medium">
                <p>Pour une expérience optimale, ajoutez l'application à votre écran d'accueil :</p>
                <ol className="space-y-2 bg-black/40 p-3 rounded-lg border border-white/5">
                  <li className="flex items-center gap-2">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[10px] text-white">1</span>
                    Appuyez sur <Share className="w-4 h-4 text-[#06B6D4] mx-1 inline" /> dans la barre Safari
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[10px] text-white">2</span>
                    Choisissez <strong>Sur l'écran d'accueil</strong> <PlusSquare className="w-4 h-4 text-[#84CC16] mx-1 inline" />
                  </li>
                </ol>
              </div>
            ) : (
              <div className="mt-2">
                <p className="text-gray-400 text-xs mb-4">Installez l'application sur votre appareil pour un accès rapide et hors-ligne.</p>
                <button onClick={handleInstallClick} className="w-full py-2.5 bg-[#84CC16] text-black font-black uppercase tracking-widest text-xs rounded-xl hover:bg-[#95D827] transition-colors flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" /> Installer maintenant
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
