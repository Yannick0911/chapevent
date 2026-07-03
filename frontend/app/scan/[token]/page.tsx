"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Html5Qrcode } from "html5-qrcode";
import { 
  SwitchCamera, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  ScanLine,
  ArrowLeft
} from "lucide-react";

export default function ScanTicketPage() {
  const params = useParams();
  const token = params.token as string;
  const router = useRouter();

  const [scanner, setScanner] = useState<Html5Qrcode | null>(null);
  const [cameras, setCameras] = useState<any[]>([]);
  const [currentCameraIdx, setCurrentCameraIdx] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  
  const [manualCode, setManualCode] = useState("");
  const [processing, setProcessing] = useState(false);
  const [guests, setGuests] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [alertState, setAlertState] = useState<{ type: 'success' | 'error', message: string, guest?: { nom: string, prenom: string } } | null>(null);

  const getApiUrl = () => {
    if (typeof window === "undefined") {
      return "http://backend:8000";
    }
    return "/api";
  };
  const API_URL = getApiUrl();

  const fetchGuests = async (isSilent = false) => {
    try {
      const res = await fetch(`${API_URL}/events/scan/guests`, {
        headers: {
          "Authorization": token
        }
      });
      if (res.ok) {
        const data = await res.json();
        setGuests(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      fetchGuests(true);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && token) {
      const stored = JSON.parse(localStorage.getItem("recent_portier_vibes") || "[]");
      const filtered = stored.filter((v: any) => v.token !== token);
      filtered.unshift({ token, name: "Scanner", timestamp: Date.now() });
      localStorage.setItem("recent_portier_vibes", JSON.stringify(filtered.slice(0, 5)));
    }
  }, [token]);

  useEffect(() => {
    fetchGuests();
    // Initialize scanner instance on mount
    const html5Qrcode = new Html5Qrcode("reader");
    setScanner(html5Qrcode);

    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length) {
          setCameras(devices);
          // try to find back camera
          const backCamIdx = devices.findIndex(c => c.label.toLowerCase().includes('back') || c.label.toLowerCase().includes('arrière'));
          setCurrentCameraIdx(backCamIdx !== -1 ? backCamIdx : 0);
        }
      })
      .catch((err) => {
        console.error("Error getting cameras", err);
      });

    return () => {
      if (html5Qrcode.isScanning) {
        html5Qrcode.stop().catch(console.error);
      }
    };
  }, []);

  const startScanner = async (camIdx: number) => {
    if (!scanner || !cameras.length) return;
    
    if (scanner.isScanning) {
      await scanner.stop();
    }
    
    try {
      await scanner.start(
        cameras[camIdx].id,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        (decodedText) => {
          handleScan(decodedText);
        },
        (errorMessage) => {
          // ignore scan errors (they happen every frame when no QR code is found)
        }
      );
      setIsScanning(true);
    } catch (err) {
      console.error("Scanner error", err);
    }
  };

  useEffect(() => {
    if (scanner && cameras.length > 0 && !isScanning && !alertState && !processing) {
      startScanner(currentCameraIdx);
    }
  }, [scanner, cameras, currentCameraIdx, alertState, processing]);

  const switchCamera = () => {
    if (cameras.length > 1) {
      const nextIdx = (currentCameraIdx + 1) % cameras.length;
      setCurrentCameraIdx(nextIdx);
      if (isScanning) {
        startScanner(nextIdx);
      }
    }
  };

  const pauseScanner = async () => {
    if (scanner && scanner.isScanning) {
      try {
        await scanner.stop();
        setIsScanning(false);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleScan = async (uuid: string) => {
    if (processing) return;
    
    await pauseScanner();
    setProcessing(true);
    setAlertState(null);

    try {
      const res = await fetch(`${API_URL}/events/scan/${uuid.trim()}`, {
        method: "POST",
        headers: {
          "Authorization": token
        }
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setAlertState({
          type: 'success',
          message: data.message || "Ticket valide",
          guest: data.ticket
        });
      } else {
        setAlertState({
          type: 'error',
          message: data.detail || "Erreur de validation"
        });
      }
    } catch (err: any) {
      setAlertState({
        type: 'error',
        message: "Erreur de connexion au serveur"
      });
    } finally {
      setProcessing(false);
      setManualCode(""); // Reset manual input
      setSearchQuery("");
      fetchGuests();
      
      // Auto close alert after 3 seconds
      setTimeout(() => {
        setAlertState(null);
      }, 3000);
    }
  };

  const filteredGuests = guests.filter(g => 
    g.nom_acheteur.toLowerCase().includes(searchQuery.toLowerCase()) || 
    g.prenom_acheteur.toLowerCase().includes(searchQuery.toLowerCase()) ||
    g.reference.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-md mx-auto min-h-screen bg-black text-white relative flex flex-col items-center">
      
      {/* Header */}
      <div className="w-full absolute top-0 left-0 z-50 p-4 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent">
        <button 
          onClick={() => router.push('/')}
          className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-all backdrop-blur-md border-0"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <span className="text-xs font-black uppercase tracking-widest bg-[#06B6D4]/20 text-[#06B6D4] px-3 py-1 rounded-full border border-[#06B6D4]/30">
          Portier Mode
        </span>
        <button 
          onClick={switchCamera}
          disabled={cameras.length <= 1}
          className={`p-2 rounded-full transition-all backdrop-blur-md border-0 ${cameras.length > 1 ? 'bg-white/10 hover:bg-white/20' : 'bg-white/5 opacity-50'}`}
        >
          <SwitchCamera className="h-5 w-5" />
        </button>
      </div>

      {/* Video Scanner Container */}
      <div className="relative w-full h-[60vh] bg-[#111] overflow-hidden flex items-center justify-center">
        <div id="reader" className="w-full h-full object-cover"></div>
        
        {/* Overlay Scanner UI */}
        {isScanning && !processing && !alertState && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-[250px] h-[250px] border-2 border-[#84CC16] rounded-xl relative shadow-[0_0_20px_rgba(132,204,22,0.4)]">
              <div className="absolute top-[-2px] left-[-2px] w-6 h-6 border-t-4 border-l-4 border-white rounded-tl-xl"></div>
              <div className="absolute top-[-2px] right-[-2px] w-6 h-6 border-t-4 border-r-4 border-white rounded-tr-xl"></div>
              <div className="absolute bottom-[-2px] left-[-2px] w-6 h-6 border-b-4 border-l-4 border-white rounded-bl-xl"></div>
              <div className="absolute bottom-[-2px] right-[-2px] w-6 h-6 border-b-4 border-r-4 border-white rounded-br-xl"></div>
              <div className="w-full h-[2px] bg-[#84CC16]/70 absolute top-0 left-0 animate-scan-line shadow-[0_0_8px_rgba(132,204,22,0.8)]"></div>
            </div>
          </div>
        )}

        {/* Processing State */}
        {processing && (
          <div className="absolute inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center">
            <div className="text-center space-y-4">
              <Loader2 className="h-12 w-12 text-white animate-spin mx-auto" />
              <p className="text-sm font-bold uppercase tracking-widest animate-pulse">Vérification...</p>
            </div>
          </div>
        )}

        {/* Alert States */}
        {alertState && (
          <div className={`absolute inset-0 z-50 flex items-center justify-center backdrop-blur-md transition-all duration-300 ${alertState.type === 'success' ? 'bg-[#84CC16]/90' : 'bg-[#F43F5E]/90'}`}>
            <div className="text-center p-6 space-y-4 max-w-[80%]">
              {alertState.type === 'success' ? (
                <CheckCircle2 className="h-24 w-24 text-black mx-auto drop-shadow-xl" />
              ) : (
                <XCircle className="h-24 w-24 text-white mx-auto drop-shadow-xl" />
              )}
              
              <h2 className={`text-2xl font-black uppercase tracking-tight ${alertState.type === 'success' ? 'text-black' : 'text-white'}`}>
                {alertState.type === 'success' ? 'Accès Autorisé' : 'Accès Refusé'}
              </h2>
              
              <p className={`text-sm font-bold ${alertState.type === 'success' ? 'text-black/70' : 'text-white/80'}`}>
                {alertState.message}
              </p>
              
              {alertState.guest && (
                <div className="bg-black/20 p-4 rounded-2xl mt-4 border border-black/10">
                  <p className="text-xs uppercase tracking-widest text-black/60 font-bold mb-1">Invité</p>
                  <p className="text-xl font-black text-black leading-none">
                    {alertState.guest.nom} {alertState.guest.prenom}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Manual Input Fallback */}
      <div className="flex-1 w-full bg-[#0a0a0a] rounded-t-[40px] -mt-6 z-20 relative p-8 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] border-t border-white/5 flex flex-col space-y-6 overflow-hidden">
        <div className="text-center space-y-1 shrink-0">
          <h3 className="text-sm font-black uppercase tracking-widest text-gray-300 flex items-center justify-center gap-2">
            <ScanLine className="h-4 w-4" /> Recherche Manuelle
          </h3>
          <p className="text-[10px] text-gray-500">
            Recherchez un invité par nom, prénom ou référence.
          </p>
        </div>

        <div className="space-y-4 flex-1 flex flex-col overflow-hidden">
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ex: John Doe ou référence..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-center text-sm font-bold tracking-widest text-white focus:outline-none focus:border-[#84CC16]/50 transition-colors placeholder-gray-600 shrink-0"
          />
          
          <div className="flex-1 overflow-y-auto space-y-2 pr-2">
            {filteredGuests.map((g, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 rounded-lg p-2.5 flex justify-between items-center gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-black text-xs uppercase truncate">{g.nom_acheteur} {g.prenom_acheteur}</p>
                    <span className={`text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded ${g.statut === 'scanned' || g.statut === 'boisson_recuperee' ? 'bg-[#F43F5E]/20 text-[#F43F5E]' : 'bg-[#06B6D4]/20 text-[#06B6D4]'}`}>
                      {g.statut}
                    </span>
                  </div>
                  <p className="text-gray-400 font-mono text-[9px] mt-0.5 truncate flex items-center gap-1.5">
                    {g.reference} <span className="text-gray-600">•</span> <span className="text-[#84CC16] font-bold">{g.categorie}</span>
                  </p>
                </div>
                
                <button 
                  onClick={() => {
                    if (!window.confirm("Confirmer l'entrée pour ce ticket ?")) return;
                    handleScan(g.reference);
                  }}
                  disabled={processing || g.statut === 'scanned' || g.statut === 'boisson_recuperee'}
                  className={`px-3 py-1.5 rounded-md text-[9px] uppercase font-black tracking-widest transition-all border-0 whitespace-nowrap shrink-0 ${
                    g.statut === 'scanned' || g.statut === 'boisson_recuperee'
                      ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                      : 'bg-[#84CC16] text-black hover:bg-[#a3e635] shadow-[0_0_10px_rgba(132,204,22,0.2)]'
                  }`}
                >
                  {g.statut === 'scanned' || g.statut === 'boisson_recuperee' ? 'Déjà validé' : "Valider"}
                </button>
              </div>
            ))}
            {filteredGuests.length === 0 && (
              <p className="text-center text-gray-500 text-xs italic py-4">Aucun résultat.</p>
            )}
          </div>
        </div>
      </div>

      {/* Styles for scanning line animation */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scanLine {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan-line {
          animation: scanLine 2s linear infinite;
        }
        
        #reader { border: none !important; }
        #reader video { object-fit: cover !important; height: 100% !important; width: 100% !important; }
      `}} />
    </div>
  );
}
