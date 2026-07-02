"use client";

import { useEffect, useRef, useState, useMemo } from "react";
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
  FileCheck,
  Zap,
  Info,
  Phone,
  Share2,
  Instagram,
  Ghost,
  Copy,
  CheckCircle2,
  MessageCircle,
  Facebook,
  ScanLine
} from "lucide-react";

interface CategorieBillet {
  id: number;
  nom: string;
  prix: number;
  quantite_max: number;
  tickets_sold: number;
  tickets_remaining: number;
}
interface Guest {
  id: string;
  nom: string;
  prenom: string;
  categorie: string;
  statut: string;
  suggestion_chanson: string | null;
  reseau_social: string | null;
  plateforme_reseau: string | null;
  telephone_acheteur?: string;
  reference?: string;
}
interface SessionEvent {
  id: number;
  date_session: string;
  heure_debut: string;
  heure_fin: string;
}

interface AdminEventDetails {
  nom: string;
  lieu: string;
  sessions: SessionEvent[];
  categories: CategorieBillet[];
  description_ambiance: string | null;
  telephone_organisateur: string;
  numero_wave: string;
  is_kyc_verified: boolean;
  solde_virtuel: number;
  tickets_sold: number;
  tickets_remaining: number;
  token_public: string;
  token_admin: string;
  token_portier: string;
  guests: Guest[];
  url_affiche?: string | null;
}

/**
 * Composant `OrganizerDashboard` : Tableau de bord de l'organisateur.
 * Accessible via un token admin secret.
 * Permet de suivre les revenus, la jauge, la liste des invités en temps réel,
 * et d'uploader sa pièce d'identité (KYC) pour débloquer les virements Wave.
 */
export default function OrganizerDashboard() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;

  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const [event, setEvent] = useState<AdminEventDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // --- États pour l'effet 3D (Tilt) des cartes de statistiques ---
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  // --- États pour l'upload de la pièce d'identité (KYC) ---
  const [kycFile, setKycFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Category Filter state
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string | null>(null);

  // Info modal state
  const [showInfosModal, setShowInfosModal] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<any | null>(null);
  
  // Share modal state
  const [showShareModal, setShowShareModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "guests" | "kyc">("overview");
  
  const hasAnimated = useRef(false);

  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const getApiUrl = () => {
    if (typeof window === "undefined") {
      return "http://backend:8000";
    }
    return process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  };

  const API_URL = getApiUrl();

  /**
   * Récupère les données de l'événement depuis le backend FastAPI en utilisant le token admin.
   */
  const fetchEventData = async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      const res = await fetch(`${API_URL}/events/admin/${token}`);
      if (!res.ok) {
        throw new Error("Impossible de charger les données d'administration.");
      }
      const data = await res.json();
      setEvent(data);
      if (typeof window !== "undefined") {
        const stored = JSON.parse(localStorage.getItem("recent_admin_vibes") || "[]");
        const filtered = stored.filter((v: any) => v.token !== token);
        filtered.unshift({ token, name: data.nom, timestamp: Date.now() });
        localStorage.setItem("recent_admin_vibes", JSON.stringify(filtered.slice(0, 5)));
      }
    } catch (err: any) {
      setError(err.message || "Erreur de connexion.");
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventData();
    const interval = setInterval(() => {
      fetchEventData(true);
    }, 10000);
    return () => clearInterval(interval);
  }, [token]);

  /**
   * Animation GSAP de l'overlay rouge clignotant.
   * Cet effet se déclenche visuellement si l'organisateur a des fonds mais n'a pas validé son KYC.
   */
  useEffect(() => {
    if (event && event.solde_virtuel > 0 && !event.is_kyc_verified) {
      gsap.fromTo(
        ".kyc-glow-overlay",
        { opacity: 0.1 },
        { opacity: 0.35, duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut" }
      );
    }
  }, [event]);

  /**
   * Animations d'entrée (stagger) et effet de pulsation sur le titre.
   */
  useEffect(() => {
    if (event && containerRef.current && !hasAnimated.current) {
      hasAnimated.current = true;
      const q = gsap.utils.selector(containerRef);
      
      gsap.fromTo(
        q(".stagger-item"),
        { y: 35, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power3.out" }
      );

      // Pulse title glow
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { textShadow: "0 0 10px rgba(132, 204, 22, 0.1)" },
          { textShadow: "0 0 20px rgba(132, 204, 22, 0.6)", duration: 1.5, repeat: -1, yoyo: true, ease: "sine.inOut" }
        );
      }
    }
  }, [event]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // range [-0.5, 0.5]
    const y = (e.clientY - rect.top) / rect.height - 0.5;  // range [-0.5, 0.5]
    setCoords({ x, y });
  };

  const handleMouseLeave = () => {
    setCoords({ x: 0, y: 0 });
  };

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

  /**
   * Envoi du fichier KYC au backend pour débloquer les paiements.
   * Utilise FormData car on envoie un fichier binaire (UploadFile dans FastAPI).
   */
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
      // On rafraîchit les données pour enlever le blocage visuel
      await fetchEventData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  const glassStyle = {
    background: "rgba(255, 255, 255, 0.05)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)"
  };

  const isLocked = event ? (event.solde_virtuel > 0 && !event.is_kyc_verified) : false;

  // Derive deduplicated guests
  const groupedGuests = useMemo(() => {
    if (!event) return [];
    
    const groups: { [key: string]: { nom: string; prenom: string; categorieCounts: { [key: string]: number }; totalTickets: number; tickets: any[] } } = {};
    
    event.guests.forEach(g => {
      const key = `${g.nom}_${g.prenom}`.toLowerCase();
      if (!groups[key]) {
        groups[key] = {
          nom: g.nom,
          prenom: g.prenom,
          categorieCounts: {},
          totalTickets: 0,
          tickets: []
        };
      }
      groups[key].categorieCounts[g.categorie] = (groups[key].categorieCounts[g.categorie] || 0) + 1;
      groups[key].totalTickets += 1;
      groups[key].tickets.push(g);
    });
    
    return Object.values(groups).sort((a, b) => b.totalTickets - a.totalTickets);
  }, [event]);

  // Derived filtered counts
  const totalUniqueBuyers = groupedGuests.length;
  
  // To get count per category (unique buyers having this category)
  const getUniqueBuyersCountForCat = (catName: string) => {
    return groupedGuests.filter(g => g.categorieCounts[catName] > 0).length;
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-[#050505] flex items-center justify-center text-white">
        <div className="text-center space-y-2">
          <Loader2 className="h-10 w-10 text-[#84CC16] animate-spin mx-auto" />
          <p className="text-xs text-gray-400 uppercase tracking-widest font-black">Accès au Cockpit...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-[#050505] flex items-center justify-center p-6 text-white text-center">
        <div style={glassStyle} className="rounded-[40px] p-8 space-y-6 w-full shadow-2xl">
          <AlertCircle className="h-14 w-14 text-[#F43F5E] mx-auto animate-pulse" />
          <h2 className="text-xl font-display font-black text-white uppercase tracking-tight">Accès admin invalide</h2>
          <p className="text-xs text-gray-400 leading-relaxed">{error || "Ce jeton d'accès n'existe plus ou est expiré."}</p>
          <button 
            onClick={() => router.push("/")}
            className="w-full bg-white hover:bg-gray-150 text-black py-4 rounded-2xl text-xs font-black uppercase tracking-wider transition-all border-0 shadow-lg"
          >
            Créer une Vibe
          </button>
        </div>
      </div>
    );
  }

  const posterUrl = event?.url_affiche 
    ? (event.url_affiche.startsWith('http') ? event.url_affiche : `${API_URL}${event.url_affiche.startsWith('/') ? '' : '/'}${event.url_affiche}`)
    : null;


  return (
    <div 
      className="max-w-md mx-auto min-h-screen relative overflow-y-auto bg-[#050505] border-x border-white/10 text-white flex flex-col justify-between"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {posterUrl && (
        <img 
          src={posterUrl} 
          alt="Background" 
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay z-0 pointer-events-none" 
          crossOrigin="anonymous" 
        />
      )}
      {/* Background ambient radial gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[70%] h-[70%] bg-gradient-to-br from-[#84CC16]/10 to-transparent rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[70%] h-[70%] bg-gradient-to-br from-[#06B6D4]/10 to-transparent rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[40%] left-[20%] w-[50%] h-[50%] bg-gradient-to-br from-[#F43F5E]/5 to-transparent rounded-full blur-[160px] pointer-events-none" />

      {/* Red Pulse Overlay if locked */}
      {isLocked && (
        <div className="absolute inset-0 bg-radial-gradient(circle, rgba(244,63,94,0.2) 0%, rgba(5,5,5,0.96) 90%) kyc-glow-overlay z-20 pointer-events-none transition-all duration-1000" />
      )}

      {/* Header */}
      <div className="relative z-30 px-6 pt-6 flex justify-between items-center">
        <div>
          <span className="text-[9px] text-[#84CC16] uppercase tracking-widest font-black flex items-center gap-1.5">
            <Zap className="h-3 w-3 fill-[#84CC16]" /> COCKPIT VIP
          </span>
          <h1 
            ref={titleRef}
            className="text-2xl font-display font-black uppercase text-white tracking-tighter"
          >
            {event.nom}
          </h1>
        </div>
        <div className="flex flex-col gap-2">
          <button 
            onClick={() => router.push(`/scan/${event.token_portier}`)}
            className="bg-[#84CC16] border border-[#84CC16]/20 hover:bg-[#a3e635] px-4 py-2 rounded-2xl text-[10px] uppercase font-black tracking-widest text-black transition-all flex items-center justify-center gap-1 shadow-[0_0_15px_rgba(132,204,22,0.3)]"
          >
            <ScanLine className="h-3 w-3" /> Scanner les tickets
          </button>
          <div className="flex gap-2 w-full">
            <button 
              onClick={() => router.push(`/vibe/${event.token_public}`)}
              className="flex-1 bg-white/5 border border-white/10 hover:bg-white/15 px-4 py-2 rounded-2xl text-[10px] uppercase font-black tracking-widest text-[#06B6D4] transition-all text-center"
            >
              Billetterie
            </button>
            <button 
              onClick={() => setShowShareModal(true)}
              className="flex-1 bg-[#84CC16]/10 border border-[#84CC16]/20 hover:bg-[#84CC16]/20 px-4 py-2 rounded-2xl text-[10px] uppercase font-black tracking-widest text-[#84CC16] transition-all flex items-center justify-center gap-1"
            >
              <Share2 className="h-3 w-3" /> Partager
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic contents - locked/blurred if KYC is required */}
      <div className={`relative z-10 px-6 flex-1 flex flex-col justify-center space-y-8 py-6 transition-all duration-700 ${isLocked ? "blur-xl scale-95 pointer-events-none" : ""}`}>
        
        {/* Main Payout Display (Giant brutalist typography) */}
        <div className="text-center stagger-item space-y-1">
          <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Solde disponible</p>
          <div 
            className="text-6xl font-black text-white tracking-tighter leading-none"
            style={{
              filter: "drop-shadow(0 0 20px rgba(132, 204, 22, 0.45))",
              textShadow: "0 0 30px rgba(132, 204, 22, 0.2)"
            }}
          >
            {event.solde_virtuel.toLocaleString("fr-FR")}
          </div>
          <p className="text-xs uppercase font-extrabold text-[#84CC16] tracking-widest mt-2 block">FCFA DISPONIBLE</p>
        </div>

        {/* Résumé Global */}
        <div className="stagger-item flex justify-between bg-white/5 border border-white/10 rounded-2xl p-4 shadow-xl mb-4" style={glassStyle}>
          <div className="text-center flex-1 border-r border-white/10">
            <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold mb-1">Total</p>
            <p className="text-xl font-black text-white">{event.tickets_sold + event.tickets_remaining}</p>
          </div>
          <div className="text-center flex-1 border-r border-white/10">
            <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold mb-1">Vendus</p>
            <p className="text-xl font-black text-[#06B6D4]">{event.tickets_sold}</p>
          </div>
          <div className="text-center flex-1 border-r border-white/10">
            <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold mb-1">Présents</p>
            <p className="text-xl font-black text-[#84CC16]">
              {event.guests.filter((g: any) => g.statut === "scanned").length}
            </p>
          </div>
          <div className="text-center flex-1">
            <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold mb-1">Restants</p>
            <p className="text-xl font-black text-white">{event.tickets_remaining}</p>
          </div>
        </div>

        {/* Tickets sold display (Categories mapped) */}
        <div className="space-y-3 stagger-item">
          {event.categories.map((cat) => {
            const percent = Math.round((cat.tickets_sold / (cat.quantite_max || 1)) * 100);
            return (
              <div 
                key={cat.id}
                style={{
                  ...glassStyle,
                  transform: `translate(${coords.x * -6}px, ${coords.y * -6}px)`,
                  transition: "transform 0.2s ease-out"
                }}
                className="rounded-2xl px-4 py-2 space-y-2 shadow-xl"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[9px] text-[#06B6D4] uppercase tracking-widest font-black">{cat.nom}</p>
                    <h3 className="text-2xl font-black text-white mt-1 leading-none" style={{ filter: "drop-shadow(0 0 10px rgba(6, 182, 212, 0.3))" }}>
                      {cat.tickets_sold}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold block">MAX</p>
                    <h4 className="text-sm font-extrabold text-white/40 mt-1">
                      / {cat.quantite_max}
                    </h4>
                  </div>
                </div>

                <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden mt-2">
                  <div 
                    className="h-full bg-gradient-to-r from-[#06B6D4] to-[#84CC16] rounded-full shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="text-[9px] text-gray-400 font-bold text-right pt-1">Restants : {cat.tickets_remaining}</p>
              </div>
            );
          })}
        </div>

        {/* Verification status if verified */}
        {event.is_kyc_verified && (
          <div 
            style={{
              ...glassStyle,
              transform: `translate(${coords.x * 6}px, ${coords.y * 6}px)`,
              transition: "transform 0.2s ease-out",
              background: "rgba(132, 204, 22, 0.04)",
              borderColor: "rgba(132, 204, 22, 0.15)"
            }}
            className="rounded-[30px] p-5 flex items-center gap-4 stagger-item"
          >
            <ShieldCheck className="h-7 w-7 text-[#84CC16]" />
            <div>
              <h4 className="text-xs font-black uppercase text-[#84CC16] tracking-wider">Compte KYC actif</h4>
              <p className="text-[9px] text-gray-400 leading-relaxed mt-0.5">
                Virement automatique vers Wave ({event.numero_wave}).
              </p>
            </div>
          </div>
        )}

        {/* Button to open Event details */}
        <div className="stagger-item text-center">
          <button
            onClick={() => setShowInfosModal(true)}
            className="text-[10px] uppercase font-bold text-[#06B6D4] border border-[#06B6D4]/30 bg-[#06B6D4]/10 hover:bg-[#06B6D4]/20 py-2 px-6 rounded-full transition-all flex items-center gap-2 mx-auto"
          >
            <Info className="h-3 w-3" /> Voir les infos de l'événement
          </button>
        </div>

        {/* Guest List & Categories */}
        <div className="stagger-item space-y-4 pt-4">
          <h3 className="text-xs font-black uppercase tracking-widest text-[#84CC16] flex items-center gap-2">
            <Ticket className="h-4 w-4" /> La Guest List
          </h3>
          
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => setActiveCategoryFilter(null)}
              className={`text-[10px] px-3 py-1.5 rounded-full font-bold uppercase tracking-wider transition-all border ${activeCategoryFilter === null ? 'bg-[#84CC16] text-black border-[#84CC16] shadow-[0_0_15px_rgba(132,204,22,0.4)]' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'}`}
            >
              TOUS ({totalUniqueBuyers})
            </button>
            {event.categories.map(cat => (
              <button 
                key={cat.id}
                onClick={() => setActiveCategoryFilter(cat.nom)}
                className={`text-[10px] px-3 py-1.5 rounded-full font-bold uppercase tracking-wider transition-all border ${activeCategoryFilter === cat.nom ? 'bg-[#06B6D4] text-black border-[#06B6D4] shadow-[0_0_15px_rgba(6,182,212,0.4)]' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'}`}
              >
                {cat.nom} ({getUniqueBuyersCountForCat(cat.nom)})
              </button>
            ))}
          </div>

          {/* List */}
          <div className="space-y-3">
            {groupedGuests
              .filter(g => !activeCategoryFilter || g.categorieCounts[activeCategoryFilter] > 0)
              .map((guest, idx) => (
              <div 
                key={idx} 
                className="bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col gap-2"
                style={{ backdropFilter: "blur(10px)" }}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 
                      className="text-white font-black text-sm uppercase cursor-pointer hover:text-[#84CC16] transition-colors"
                      onClick={() => setSelectedGuest(guest)}
                    >
                      {guest.nom} {guest.prenom}
                    </h4>
                    {guest.tickets[0]?.reseau_social && (
                      <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                        {guest.tickets[0].plateforme_reseau === 'instagram' ? <Instagram className="h-3 w-3" /> : <Ghost className="h-3 w-3" />}
                        @{guest.tickets[0].reseau_social}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                  {Object.entries(guest.categorieCounts)
                    .filter(([catName, count]) => !activeCategoryFilter || catName === activeCategoryFilter)
                    .map(([catName, count], i) => (
                      <span key={i} className="text-[10px] uppercase px-2 py-1 rounded bg-[#84CC16]/20 text-[#84CC16] font-bold border border-[#84CC16]/30">
                        {count}x {catName}
                      </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {event.guests.length === 0 && (
              <div className="text-center py-6 text-gray-500 text-xs italic">
                Aucun invité pour le moment.
              </div>
            )}
          </div>
        </div>

      {/* Blocking Full-screen JIT KYC Lock screen */}
      {isLocked && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-6 bg-black/50 backdrop-blur-md">
          <div 
            style={{
              background: "rgba(10, 10, 10, 0.95)",
              border: "1px solid rgba(244, 63, 94, 0.4)",
              boxShadow: "0 0 40px rgba(244, 63, 94, 0.3)"
            }}
            className="rounded-[40px] p-8 w-full space-y-6 text-center transform rotate-[-1deg] hover:rotate-0 transition-transform duration-500"
          >
            <div className="w-16 h-16 bg-[#F43F5E]/10 rounded-full flex items-center justify-center mx-auto border border-[#F43F5E]/20 animate-pulse">
              <AlertCircle className="h-8 w-8 text-[#F43F5E]" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-display font-black uppercase text-white tracking-wider">
                Sécurisation des fonds
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed px-1">
                Premier ticket vendu ! Pour débloquer et virer ton solde de <strong className="text-[#84CC16]">{event.solde_virtuel.toLocaleString("fr-FR")} FCFA</strong> vers Wave, charge une photo de ta CNI.
              </p>
            </div>

            {/* Asymmetrical Custom Upload Component */}
            <form onSubmit={handleKycUpload} className="space-y-4">
              <div className="relative border-2 border-dashed border-[#F43F5E]/30 rounded-3xl bg-black/60 p-6 text-center cursor-pointer hover:bg-black/80 transition-colors">
                <input 
                  type="file" 
                  accept=".pdf, image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <UploadCloud className="h-8 w-8 text-gray-500 mx-auto mb-2" />
                <p className="text-xs text-white font-bold">
                  {kycFile ? kycFile.name : "Glisse ta pièce d'identité ici"}
                </p>
                <p className="text-[9px] text-gray-500 mt-1">Format PDF ou Image (Max 5 Mo)</p>
              </div>

              {kycFile && (
                <button 
                  disabled={uploading}
                  type="submit"
                  className="w-full bg-[#F43F5E] hover:bg-[#fb7185] text-white font-black py-4 rounded-2xl text-xs uppercase tracking-wider transition-all border-0 shadow-[0_0_20px_rgba(244,63,94,0.3)] flex items-center justify-center gap-2"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Transfert...
                    </>
                  ) : (
                    <>
                      <FileCheck className="h-4 w-4" /> Activer mon Wave
                    </>
                  )}
                </button>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Modal Guest Details */}
      {selectedGuest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedGuest(null)} />
          <div 
            style={glassStyle}
            className="relative w-full max-w-sm rounded-[30px] p-6 space-y-6 shadow-2xl z-10"
          >
            <h3 className="text-sm font-black uppercase tracking-widest text-white border-b border-white/10 pb-3 flex flex-col items-center justify-center gap-1">
              <span className="flex items-center gap-2"><Ticket className="h-5 w-5 text-[#84CC16]" /> Détails de l'invité</span>
              <span className="text-[#84CC16] text-lg mt-1">{selectedGuest.nom} {selectedGuest.prenom}</span>
            </h3>
            
            <div className="space-y-4 text-xs max-h-[60vh] overflow-y-auto pr-2">
              <div className="pt-2">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold mb-1">Contact</span>
                <span className="font-bold flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#06B6D4]" /> 
                  <span className="text-white tracking-widest font-mono">{selectedGuest.tickets[0]?.telephone_acheteur || "N/A"}</span>
                </span>
              </div>
              
              {selectedGuest.tickets[0]?.reseau_social && (
                <div className="pt-2 border-t border-white/5">
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold mb-1">Réseau Social</span>
                  <span className="font-bold flex items-center gap-1.5 text-white">
                    {selectedGuest.tickets[0].plateforme_reseau === 'instagram' ? <Instagram className="h-4 w-4 text-pink-500" /> : <Ghost className="h-4 w-4 text-yellow-400" />}
                    @{selectedGuest.tickets[0].reseau_social}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-white/5 space-y-2">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold mb-2">Billets achetés ({selectedGuest.totalTickets})</span>
                {selectedGuest.tickets.map((t: any, idx: number) => (
                  <div key={idx} className="flex flex-col bg-white/5 p-2 rounded-lg gap-1">
                    <div className="flex justify-between items-center">
                      <span className="text-white font-bold">{t.categorie}</span>
                      <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${t.statut === 'scanned' || t.statut === 'boisson_recuperee' ? 'bg-[#F43F5E]/20 text-[#F43F5E]' : 'bg-[#84CC16]/20 text-[#84CC16]'}`}>
                        {t.statut}
                      </span>
                    </div>
                    <span className="text-gray-400 font-mono text-[10px]">{t.reference}</span>
                  </div>
                ))}
              </div>
            </div>

            <button 
              onClick={() => setSelectedGuest(null)}
              className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition-all border-0"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Modal Détails de la Vibe */}
      {showInfosModal && event && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowInfosModal(false)} />
          <div 
            style={glassStyle}
            className="relative w-full max-w-sm rounded-[30px] p-6 space-y-6 shadow-2xl z-10"
          >
            <h3 className="text-sm font-black uppercase tracking-widest text-[#06B6D4] border-b border-white/10 pb-3 flex flex-col items-center justify-center gap-1">
              <span className="flex items-center gap-2"><Info className="h-5 w-5" /> Détails de la Vibe</span>
              <span className="text-white text-lg mt-1">{event.nom}</span>
            </h3>
            
            <div className="space-y-4 text-xs max-h-[60vh] overflow-y-auto pr-2">
              <div className="space-y-2">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold">Sessions</span>
                {event.sessions.map((session, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3 w-3 text-[#84CC16]" />
                      <span className="text-white font-medium">
                        {new Date(session.date_session).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3 text-[#06B6D4]" />
                      <span className="text-white font-medium">
                        {session.heure_debut.slice(0, 5)} - {session.heure_fin.slice(0, 5)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-white/5">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold mb-1">Spot</span>
                <span className="font-bold flex items-start gap-1.5 whitespace-normal break-words">
                  <MapPin className="h-3.5 w-3.5 text-[#84CC16] shrink-0 mt-0.5" /> 
                  <span className="flex-1">{event.lieu}</span>
                </span>
              </div>

              <div className="pt-2 border-t border-white/5 space-y-2">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold">Catégories</span>
                {event.categories.map((cat, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
                    <span className="text-white font-bold">{cat.nom}</span>
                    <span className="text-[#84CC16] font-medium">{cat.prix === 0 ? "GRATUIT" : `${cat.prix} FCFA`}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-white/5">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold mb-1">Wave de Réception</span>
                <span className="font-bold flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#06B6D4]" /> 
                  <span className="text-white tracking-widest font-mono">{event.numero_wave}</span>
                </span>
              </div>
            </div>

            <button 
              onClick={() => setShowInfosModal(false)}
              className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition-all border-0"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && event && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={() => setShowShareModal(false)} />
          <div style={glassStyle} className="relative w-full max-w-sm rounded-[30px] p-6 space-y-6 shadow-2xl z-10 border border-white/20">
            <h3 className="text-sm font-black uppercase tracking-widest text-white border-b border-white/10 pb-3 flex items-center justify-center gap-2">
              <Share2 className="h-5 w-5 text-[#84CC16]" /> Partager l'événement
            </h3>
            
            <div className="space-y-4 text-left">
              {[
                { label: "Lien Public (Billetterie)", value: `${typeof window !== 'undefined' ? window.location.origin : ''}/vibe/${event.token_public}`, type: "public", color: "text-[#84CC16]" },
                { label: "Lien Admin (Dashboard)", value: `${typeof window !== 'undefined' ? window.location.origin : ''}/admin/${event.token_admin}`, type: "admin", color: "text-white" },
                { label: "Lien Portier (Scanner)", value: `${typeof window !== 'undefined' ? window.location.origin : ''}/scan/${event.token_portier}`, type: "portier", color: "text-[#F43F5E]" }
              ].map((link, i) => (
                <div key={i} className="bg-black/60 p-4 rounded-xl border border-white/5 flex items-center justify-between group hover:border-[#84CC16]/30 transition-colors">
                  <div className="overflow-hidden pr-4">
                    <p className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${link.color}`}>{link.label}</p>
                    <p className="text-gray-300 font-mono text-xs truncate">{link.value}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <a 
                      href={`whatsapp://send?text=${encodeURIComponent(link.value)}`}
                      className="p-3 bg-[#25D366]/10 hover:bg-[#25D366]/20 rounded-lg transition-colors border-0"
                      title="WhatsApp"
                    >
                      <MessageCircle className="h-4 w-4 text-[#25D366]" />
                    </a>
                    <a 
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link.value)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-[#1877F2]/10 hover:bg-[#1877F2]/20 rounded-lg transition-colors border-0"
                      title="Facebook"
                    >
                      <Facebook className="h-4 w-4 text-[#1877F2]" />
                    </a>
                    <button 
                      onClick={() => copyToClipboard(link.value || "", link.type)}
                      className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors border-0"
                      title="Copier le lien"
                    >
                      {copied === link.type ? <CheckCircle2 className="h-4 w-4 text-[#84CC16]" /> : <Copy className="h-4 w-4 text-white" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={() => setShowShareModal(false)}
              className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition-all border-0 mt-4"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Footer Back action */}
      <div className={`relative z-20 px-6 pb-6 transition-all ${isLocked ? "blur-md pointer-events-none" : ""}`}>
        <button 
          onClick={() => router.push("/")}
          className="w-full bg-white/5 hover:bg-white/10 text-white font-black py-4 rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 border-0"
        >
          <ArrowLeft className="h-4 w-4" /> Accueil
        </button>
      </div>

    </div>
  );
}
