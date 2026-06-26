"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { 
  DollarSign, 
  Ticket, 
  TrendingUp, 
  UploadCloud, 
  ShieldCheck, 
  AlertCircle, 
  Calendar, 
  MapPin, 
  Clock, 
  ArrowLeft,
  Loader2,
  FileCheck
} from "lucide-react";

interface AdminEventDetails {
  nom: string;
  date: string;
  heure: string;
  lieu: string;
  prix: number;
  jauge_max: number;
  description_ambiance: string | null;
  telephone_organisateur: string;
  numero_wave: string;
  is_kyc_verified: boolean;
  solde_virtuel: number;
  tickets_sold: number;
  tickets_remaining: number;
  token_public: string;
}

export default function OrganizerDashboard() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;

  const containerRef = useRef<HTMLDivElement>(null);
  const jaugeBarRef = useRef<HTMLDivElement>(null);
  const kycAlertRef = useRef<HTMLDivElement>(null);

  const [event, setEvent] = useState<AdminEventDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // KYC file state
  const [kycFile, setKycFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  // Fetch Admin event data
  const fetchEventData = async () => {
    try {
      const res = await fetch(`${API_URL}/events/admin/${token}`);
      if (!res.ok) {
        throw new Error("Impossible de charger les données d'administration.");
      }
      const data = await res.json();
      setEvent(data);
    } catch (err: any) {
      setError(err.message || "Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventData();
  }, [token, API_URL]);

  // Entrance and alert animations
  useEffect(() => {
    if (event && containerRef.current) {
      const q = gsap.utils.selector(containerRef);
      
      // Entrance stagger
      gsap.fromTo(
        q(".stagger-item"),
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out" }
      );

      // Glow pulse on dynamic progress bar
      if (jaugeBarRef.current) {
        gsap.to(jaugeBarRef.current, {
          boxShadow: "0 0 15px rgba(6, 182, 212, 0.8)",
          duration: 1,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut"
        });
      }

      // KYC Heartbeat Glow Warning Alert (orange-red)
      if (kycAlertRef.current) {
        gsap.to(kycAlertRef.current, {
          boxShadow: "0 0 20px rgba(244, 63, 94, 0.6)",
          borderColor: "rgba(244, 63, 94, 0.8)",
          duration: 0.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut"
        });
      }
    }
  }, [event]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        alert("Le fichier est trop volumineux (max 5 Mo).");
        return;
      }
      setKycFile(file);
      setUploadSuccess(false);
    }
  };

  const handleKycUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kycFile) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", kycFile);

    try {
      const res = await fetch(`${API_URL}/api/organizer/${token}/kyc`, {
        method: "POST",
        body: formData
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Échec du téléchargement.");
      }

      setUploadSuccess(true);
      setKycFile(null);
      // Refresh event details to remove KYC banner warning in real-time
      await fetchEventData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  const glassStyle = {
    background: "rgba(0, 0, 0, 0.45)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.1)"
  };

  const fillPercent = event ? Math.round((event.tickets_sold / event.jauge_max) * 100) : 0;

  if (loading) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-[#080711] flex items-center justify-center text-white">
        <div className="text-center space-y-2">
          <Loader2 className="h-10 w-10 text-[#84CC16] animate-spin mx-auto" />
          <p className="text-xs text-gray-400 uppercase tracking-widest">Chargement du dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-[#080711] flex items-center justify-center p-6 text-white text-center">
        <div style={glassStyle} className="rounded-3xl p-6 space-y-4 w-full">
          <AlertCircle className="h-12 w-12 text-[#F43F5E] mx-auto" />
          <h2 className="text-lg font-display font-black text-white uppercase">Lien d'admin incorrect</h2>
          <p className="text-xs text-gray-400">{error || "Vous n'avez pas accès à ces statistiques."}</p>
          <button 
            onClick={() => router.push("/")}
            className="w-full bg-white text-black py-2.5 rounded-xl text-xs font-bold border-0"
          >
            Créer un événement
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen relative shadow-2xl overflow-hidden bg-[#080711] border-x border-white/5 text-white p-6 flex flex-col justify-between" ref={containerRef}>
      
      {/* Background glow effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-[#06B6D4]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-[#84CC16]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 w-full flex-1 space-y-6 pb-6">
        
        {/* Header */}
        <div className="flex justify-between items-center stagger-item">
          <div>
            <h1 className="text-2xl font-display font-black uppercase text-white tracking-tight flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-[#84CC16]" /> Dashboard
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">Suivi de ta Vibe en temps réel</p>
          </div>
          <button 
            onClick={() => router.push(`/vibe/${event.token_public}`)}
            className="text-[10px] bg-white/5 border border-white/10 hover:bg-white/10 px-3 py-1.5 rounded-xl text-xs font-medium text-[#84CC16] flex items-center gap-1 transition-all"
          >
            Lien Public
          </button>
        </div>

        {/* Financial Overview Card */}
        <div style={glassStyle} className="rounded-3xl p-5 space-y-5 stagger-item">
          <div>
            <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold flex items-center gap-1">
              <DollarSign className="h-3.5 w-3.5 text-[#84CC16]" /> Solde Virtuel
            </span>
            <div className="text-4xl font-display font-black text-[#84CC16] mt-1">
              {event.solde_virtuel.toLocaleString("fr-FR")} <span className="text-xs font-normal text-gray-400">FCFA</span>
            </div>
            <p className="text-[10px] text-gray-400 mt-1 italic">
              Virement automatique vers ton Wave ({event.numero_wave})
            </p>
          </div>

          <div className="border-t border-white/5 pt-4 space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-gray-400">Tickets vendus :</span>
              <span className="text-white font-bold">{event.tickets_sold} / {event.jauge_max}</span>
            </div>
            {/* Sales progress bar */}
            <div className="h-2.5 w-full bg-white/5 rounded-full overflow-hidden relative">
              <div 
                ref={jaugeBarRef}
                className="h-full bg-gradient-to-r from-[#06B6D4] to-[#84CC16] rounded-full shadow-[0_0_10px_#06B6D4] transition-all duration-1000 ease-out"
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* JIT KYC Warning Alert banner */}
        {event.solde_virtuel > 0 && !event.is_kyc_verified && (
          <div 
            ref={kycAlertRef}
            style={{
              background: "rgba(244, 63, 94, 0.08)",
              border: "1px solid rgba(244, 63, 94, 0.3)"
            }}
            className="rounded-3xl p-4 space-y-4 shadow-[0_0_15px_rgba(244,63,94,0.1)] stagger-item"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-[#F43F5E] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-black uppercase text-[#F43F5E] tracking-wider">Virements suspendus</h4>
                <p className="text-[10px] text-gray-300 leading-relaxed">
                  Ton premier ticket est vendu ! 🔥 Envoie ta pièce d'identité (CNI, Passeport ou Permis de conduire) pour activer tes virements Wave.
                </p>
              </div>
            </div>

            {/* KYC Upload component */}
            <form onSubmit={handleKycUpload} className="space-y-3">
              <div className="relative border border-dashed border-white/20 rounded-2xl bg-black/30 p-4 text-center cursor-pointer hover:bg-black/45 transition-colors">
                <input 
                  type="file" 
                  accept=".pdf, image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <UploadCloud className="h-6 w-6 text-gray-500 mx-auto mb-1.5" />
                <p className="text-[10px] text-white font-bold">
                  {kycFile ? kycFile.name : "Glisser ou choisir un fichier"}
                </p>
                <p className="text-[9px] text-gray-500 mt-0.5">PDF ou Image (Max 5 Mo)</p>
              </div>

              {kycFile && (
                <button 
                  disabled={uploading}
                  type="submit"
                  className="w-full bg-[#F43F5E] hover:bg-[#fb7185] text-white font-bold py-2.5 rounded-xl text-xs transition-all border-0 shadow-[0_0_15px_rgba(244,63,94,0.2)] flex items-center justify-center gap-1.5"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Envoi...
                    </>
                  ) : (
                    <>
                      <FileCheck className="h-3.5 w-3.5" /> Envoyer ma pièce d'identité
                    </>
                  )}
                </button>
              )}
            </form>
          </div>
        )}

        {/* KYC Status indicator if verified */}
        {event.is_kyc_verified && (
          <div 
            style={{
              background: "rgba(132, 204, 22, 0.05)",
              border: "1px solid rgba(132, 204, 22, 0.2)"
            }}
            className="rounded-3xl p-4 flex items-center gap-3 stagger-item"
          >
            <ShieldCheck className="h-6 w-6 text-[#84CC16] shrink-0" />
            <div>
              <h4 className="text-xs font-black uppercase text-[#84CC16] tracking-wider">Identité Vérifiée</h4>
              <p className="text-[9px] text-gray-400 mt-0.5">
                Virements automatiques actifs. Les fonds seront transférés sur ton Wave toutes les 12 heures.
              </p>
            </div>
          </div>
        )}

        {/* Meta Info glassmorphic card */}
        <div style={glassStyle} className="rounded-3xl p-5 space-y-3 text-xs stagger-item">
          <h3 className="font-display font-black uppercase tracking-wider text-[#06B6D4] border-b border-white/5 pb-2">Infos de la vibe</h3>
          
          <div className="space-y-2 pt-1">
            <div className="flex justify-between">
              <span className="text-gray-500">Nom :</span>
              <span className="font-bold">{event.nom}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Date :</span>
              <span className="font-bold flex items-center gap-1">
                <Calendar className="h-3 w-3 text-[#84CC16]" /> {new Date(event.date).toLocaleDateString('fr-FR')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Heure :</span>
              <span className="font-bold flex items-center gap-1">
                <Clock className="h-3 w-3 text-[#84CC16]" /> {event.heure.slice(0, 5)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 flex items-center">Lieu :</span>
              <span className="font-bold flex items-center gap-1 truncate max-w-[200px]">
                <MapPin className="h-3 w-3 text-[#84CC16] shrink-0" /> {event.lieu}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Footer back button */}
      <div className="relative z-10 pt-4 stagger-item">
        <button 
          onClick={() => router.push("/")}
          className="w-full bg-white/5 hover:bg-white/10 text-white font-bold py-3.5 rounded-2xl text-xs transition-all flex items-center justify-center gap-1.5 border-0"
        >
          <ArrowLeft className="h-4 w-4" /> Retour à l'accueil
        </button>
      </div>

    </div>
  );
}
