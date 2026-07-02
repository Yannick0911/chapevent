"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { 
  Flame, 
  MapPin, 
  Calendar, 
  Clock, 
  Tag, 
  Users, 
  Phone, 
  Sparkles, 
  Zap, 
  CreditCard, 
  Download, 
  CheckCircle2, 
  ArrowRight,
  Info,
  User,
  Instagram,
  Ghost
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface CategorieBillet {
  id: number;
  nom: string;
  prix: number;
  quantite_max: number;
  tickets_sold: number;
  tickets_remaining: number;
}

interface SessionEvent {
  id: number;
  date_session: string;
  heure_debut: string;
  heure_fin: string;
}

interface EventDetails {
  nom: string;
  lieu: string;
  sessions: SessionEvent[];
  categories: CategorieBillet[];
  description_ambiance: string | null;
  url_affiche: string | null;
  public_guests?: {
    prenom: string;
    nom_initial: string;
    reseau_social: string | null;
    plateforme_reseau: string | null;
  }[];
}

interface TicketDetails {
  reference: string;
  nom_acheteur: string;
  prenom_acheteur: string;
  telephone_acheteur: string;
  statut: string;
  qr_code: string | null;
  evenement: {
    nom: string;
    lieu: string;
    sessions: SessionEvent[];
  };
  categorie: {
    nom: string;
    prix: number;
  };
}

/**
 * Composant `PublicVibePage` : Interface d'achat de billets pour les participants.
 * Accessible via un token public.
 * Affiche les détails de l'événement, gère la sélection des catégories,
 * simule le processus de paiement (CinetPay) et génère le billet numérique avec QR Code.
 */
export default function PublicVibePage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;
  
  const containerRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);
  const jaugeBarRef = useRef<HTMLDivElement>(null);

  const [event, setEvent] = useState<EventDetails | null>(null);
  const [loadingEvent, setLoadingEvent] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [phoneVal, setPhoneVal] = useState("");
  const [achats, setAchats] = useState<{[key: number]: number}>({});
  const [reseauSocial, setReseauSocial] = useState("");
  const [plateformeReseau, setPlateformeReseau] = useState("instagram");
  const [isPublic, setIsPublic] = useState(false);
  const [buying, setBuying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPosterModal, setShowPosterModal] = useState(false);

  const totalAmount = event ? Object.entries(achats).reduce((acc, [id, qte]) => {
    const cat = event.categories.find(c => c.id === parseInt(id));
    return acc + (cat ? cat.prix * qte : 0);
  }, 0) : 0;

  const totalTickets = Object.values(achats).reduce((acc, val) => acc + val, 0);

  // Simulated payment state
  const [showPaymentSim, setShowPaymentSim] = useState(false);
  const [currentReference, setCurrentReference] = useState<string | null>(null);
  const [simulating, setSimulating] = useState(false);

  // Success ticket receipt state
  const [tickets, setTickets] = useState<TicketDetails[] | null>(null);

  const getApiUrl = () => {
    if (typeof window === "undefined") {
      return "http://backend:8000";
    }
    return process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  };
  const API_URL = getApiUrl();

  // Phone number mask
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let digits = e.target.value.replace(/\D/g, "");
    if (digits.length > 10) {
      digits = digits.slice(0, 10);
    }
    const parts = [];
    for (let i = 0; i < digits.length; i += 2) {
      parts.push(digits.slice(i, i + 2));
    }
    setPhoneVal(parts.join(" "));
  };

  /**
   * Récupère les données publiques de l'événement au chargement.
   * Si le token est invalide, affiche une page d'erreur "Guichet Fermé".
   */
  useEffect(() => {
    async function fetchEvent() {
      try {
        const res = await fetch(`${API_URL}/events/public/${token}`);
        if (!res.ok) {
          throw new Error("L'événement demandé est introuvable ou fermé.");
        }
        const data = await res.json();
        setEvent(data);
        if (typeof window !== "undefined") {
          const stored = JSON.parse(localStorage.getItem("recent_public_vibes") || "[]");
          const filtered = stored.filter((v: any) => v.token !== token);
          filtered.unshift({ token, name: data.nom, timestamp: Date.now() });
          localStorage.setItem("recent_public_vibes", JSON.stringify(filtered.slice(0, 5)));
        }
      } catch (err: any) {
        setError(err.message || "Impossible de charger la vibe");
      } finally {
        setLoadingEvent(false);
      }
    }
    fetchEvent();
  }, [token, API_URL]);

  /**
   * Animations GSAP d'entrée et effets "FOMO" (Fear Of Missing Out)
   * comme le clignotement de la jauge et la pulsation du prix.
   */
  useEffect(() => {
    if (event && containerRef.current) {
      const q = gsap.utils.selector(containerRef);
      
      // Entrance stagger
      gsap.fromTo(
        q(".stagger-item"),
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out" }
      );

      // Heartbeat pulse for Price and Jauge
      if (priceRef.current) {
        gsap.to(priceRef.current, {
          scale: 1.05,
          textShadow: "0 0 10px rgba(132, 204, 22, 0.6)",
          duration: 0.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut"
        });
      }

      if (jaugeBarRef.current) {
        gsap.to(jaugeBarRef.current, {
          boxShadow: "0 0 15px rgba(6, 182, 212, 0.8)",
          duration: 1,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut"
        });
      }
    }
  }, [event]);

  // Input Focus Glows
  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    gsap.to(e.target, {
      boxShadow: "0 0 15px rgba(132, 204, 22, 0.4)",
      borderColor: "#84CC16",
      duration: 0.3,
      ease: "power2.out",
    });
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    gsap.to(e.target, {
      boxShadow: "0 0 0px rgba(132, 204, 22, 0)",
      borderColor: "rgba(255, 255, 255, 0.2)",
      duration: 0.3,
      ease: "power2.out",
    });
  };

  // Magnetic Button Effect
  const handleButtonMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    gsap.to(button, {
      x: x * 0.25,
      y: y * 0.25,
      scale: 1.03,
      boxShadow: "0 0 25px rgba(132, 204, 22, 0.6)",
      duration: 0.2,
      ease: "power2.out"
    });
  };

  const handleButtonMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    gsap.to(button, {
      x: 0,
      y: 0,
      scale: 1,
      boxShadow: "0 0 20px rgba(132, 204, 22, 0.3)",
      duration: 0.3,
      ease: "power2.out"
    });
  };

  /**
   * Gère la validation du formulaire d'achat et initie la transaction.
   * Vérifie le format du numéro de téléphone ivoirien, appelle l'API pour créer
   * les tickets avec un statut 'pending', puis affiche la modale de paiement.
   */
  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    const digitsOnly = phoneVal.replace(/\s/g, "");
    if (digitsOnly.length !== 10) {
      const phoneInput = formRef.current?.querySelector('input[name="telephone"]') as HTMLInputElement;
      if (phoneInput) {
        phoneInput.setCustomValidity("Le numéro ivoirien doit contenir exactement 10 chiffres !");
        phoneInput.reportValidity();
        phoneInput.addEventListener("input", () => {
          phoneInput.setCustomValidity("");
        }, { once: true });
      }
      return;
    }

    const totalT = Object.values(achats).reduce((acc, val) => acc + val, 0);
    if (totalT === 0) {
      setErrorMsg("Veuillez sélectionner au moins un billet.");
      return;
    }

    setBuying(true);
    const waveNum = "+225" + phoneVal.replace(/\s/g, "");
    
    const payloadAchats = Object.entries(achats)
      .filter(([_, qte]) => qte > 0)
      .map(([id, qte]) => ({ categorie_id: parseInt(id), quantite: qte }));

    try {
      const res = await fetch(`${API_URL}/events/${token}/buy`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nom_acheteur: nom,
          prenom_acheteur: prenom,
          telephone_acheteur: waveNum,
          reseau_social: reseauSocial || null,
          plateforme_reseau: reseauSocial ? plateformeReseau : null,
          is_public: isPublic,
          achats: payloadAchats
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Le guichet a rencontré une erreur.");
      }

      const data = await res.json();
      setCurrentReference(data.reference);
      setShowPaymentSim(true);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setBuying(false);
    }
  };

  /**
   * Simule la réussite du paiement via CinetPay en appelant directement le webhook du backend.
   * En production, c'est CinetPay qui enverrait cette requête S2S (Server-to-Server).
   * La signature HMAC est générée ici pour simuler la sécurité du webhook.
   */
  const simulatePaymentSuccess = async () => {
    if (!currentReference) return;
    setSimulating(true);

    try {
      // POST directly to CinetPay webhook mock endpoint
      const payloadData = {
        transaction_id: currentReference,
        status: "SUCCESS"
      };
      const payloadString = JSON.stringify(payloadData);
      
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw", encoder.encode("cinetpay_secret"),
        { name: "HMAC", hash: "SHA-256" },
        false, ["sign"]
      );
      const signatureBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadString));
      const signatureArray = Array.from(new Uint8Array(signatureBuffer));
      const signatureHex = signatureArray.map(b => b.toString(16).padStart(2, '0')).join('');

      const res = await fetch(`${API_URL}/events/webhook/cinetpay`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-token": signatureHex
        },
        body: payloadString
      });

      if (!res.ok) throw new Error("Échec de la validation CinetPay");

      // Fetch Paid Ticket Info
      const tRes = await fetch(`${API_URL}/events/tickets/${currentReference}`);
      if (!tRes.ok) throw new Error("Impossible de récupérer les détails des tickets");

      const tData = await tRes.json();
      setTickets(tData.tickets);
      setShowPaymentSim(false);
      
      // Animate digital ticket receipt entrance
      setTimeout(() => {
        gsap.fromTo(
          ".ticket-animate",
          { scale: 0.9, opacity: 0, y: 30 },
          { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: "back.out(1.5)" }
        );
      }, 50);

    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSimulating(false);
    }
  };

  const downloadImage = async (ticketData: any, index: number) => {
    const ticketElement = document.getElementById(`ticket-capture-${index}`);
    if (!ticketElement || !ticketData) return;
    const canvas = await html2canvas(ticketElement, { scale: 3, backgroundColor: "#0a0914", useCORS: true });
    const link = document.createElement("a");
    const eventName = event?.nom || "ChapEvent";
    link.download = `Ticket_${eventName.replace(/\s+/g, '_')}_${ticketData.prenom_acheteur}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const downloadAllTickets = async () => {
    if (!tickets) return;
    for (let i = 0; i < tickets.length; i++) {
      await downloadImage(tickets[i], i);
      // Petite pause pour permettre au navigateur de processer les téléchargements successifs
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  const downloadPDF = async (ticketData: any, index: number) => {
    const ticketElement = document.getElementById(`ticket-capture-${index}`);
    if (!ticketElement || !ticketData) return;
    const canvas = await html2canvas(ticketElement, { scale: 3, backgroundColor: "#0a0914", useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "px",
      format: [canvas.width / 3, canvas.height / 3]
    });
    const eventName = event?.nom || "ChapEvent";
    pdf.addImage(imgData, "PNG", 0, 0, canvas.width / 3, canvas.height / 3);
    pdf.save(`Ticket_${eventName.replace(/\s+/g, '_')}_${ticketData.prenom_acheteur}.pdf`);
  };

  const formRef = useRef<HTMLFormElement>(null);
  const totalSold = event?.categories.reduce((acc, c) => acc + c.tickets_sold, 0) || 0;
  const totalMax = event?.categories.reduce((acc, c) => acc + c.tickets_sold + c.tickets_remaining, 0) || 1;
  const fillPercent = event ? Math.round((totalSold / totalMax) * 100) : 0;

  const glassStyle = {
    background: "rgba(0, 0, 0, 0.45)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.1)"
  };

  const posterUrl = event?.url_affiche 
    ? (event.url_affiche.startsWith('http') ? event.url_affiche : `${API_URL}${event.url_affiche.startsWith('/') ? '' : '/'}${event.url_affiche}`)
    : null;

  if (loadingEvent) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-[#080711] flex items-center justify-center text-white">
        <div className="text-center space-y-2">
          <Zap className="h-10 w-10 text-[#84CC16] animate-bounce mx-auto" />
          <p className="text-xs text-gray-400 uppercase tracking-widest">Connexion à la vibe...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-[#080711] flex items-center justify-center p-6 text-white text-center">
        <div style={glassStyle} className="rounded-3xl p-6 space-y-4">
          <Info className="h-12 w-12 text-[#F43F5E] mx-auto" />
          <h2 className="text-lg font-display font-black text-white uppercase">Guichet Fermé</h2>
          <p className="text-xs text-gray-400">{error || "Cet événement n'est pas actif."}</p>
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
    <div className="max-w-md mx-auto min-h-screen relative shadow-2xl overflow-y-auto bg-[#080711] border-x border-white/5 text-white flex flex-col justify-between" ref={containerRef}>
      {/* Background glow glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-[#84CC16]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-[#F43F5E]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Main flow wrapper */}
      <div className="relative z-10 w-full flex-1 flex flex-col justify-between pb-8">
        
        {(!tickets || tickets.length === 0) ? (
          <>
            {/* Header Event Poster Hero section */}
            <div className="relative w-full aspect-[4/3] bg-[#080711] overflow-hidden stagger-item">
              {posterUrl ? (
                <div 
                  className="w-full h-full cursor-pointer" 
                  onClick={() => setShowPosterModal(true)}
                  style={{
                    backgroundImage: `url(${posterUrl})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 100%)'
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#121124] to-[#080711] flex items-center justify-center">
                  <Flame className="h-12 w-12 text-[#84CC16]/40" />
                </div>
              )}
            </div>

            {/* Event Meta Glassmorphic overlay card */}
            <div className="px-4 -mt-16 relative z-20 stagger-item">
              <div style={glassStyle} className="rounded-3xl p-5 space-y-4">
                <div className="border-b border-white/5 pb-2">
                  <span className="text-[9px] text-[#84CC16] font-bold uppercase tracking-widest flex items-center gap-1">
                    <Flame className="h-3 w-3" /> Event Vibe
                  </span>
                  <h1 className="text-2xl font-display font-black uppercase text-white break-words tracking-tight mt-1">{event.nom}</h1>
                </div>

                <div className="space-y-2">
                  <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold">Sessions</span>
                  {event.sessions.map(session => (
                    <div key={session.id} className="flex justify-between items-center bg-white/5 p-2 rounded-lg text-xs">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3 w-3 text-[#84CC16]" />
                        <span className="text-white font-medium">
                          {new Date(session.date_session).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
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

                <div className="text-xs">
                  <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold">Lieu</span>
                  <p className="text-white font-medium flex items-center gap-1.5 mt-0.5">
                    <MapPin className="h-4 w-4 text-[#84CC16] shrink-0" />
                    <span className="whitespace-normal break-words">{event.lieu}</span>
                  </p>
                </div>

                {event.description_ambiance && (
                  <p className="text-[10px] text-gray-400 italic bg-white/5 p-2.5 rounded-xl border border-white/5 whitespace-normal break-words">
                    {event.description_ambiance}
                  </p>
                )}
                {event?.public_guests && event.public_guests.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/5">
                    <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold block mb-3 flex items-center gap-1">
                      <Flame className="h-3 w-3 text-[#84CC16]" /> Déjà dans la vibe
                    </span>
                    <div className="flex overflow-x-auto gap-4 whitespace-nowrap no-scrollbar pb-2">
                      {event.public_guests
                        .filter((guest, index, self) => 
                          index === self.findIndex((t) => (
                            t.prenom === guest.prenom && t.nom_initial === guest.nom_initial
                          ))
                        )
                        .map((guest, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 bg-black/40 border border-white/10 rounded-full py-1.5 px-3 shrink-0">
                          {guest.plateforme_reseau === "snapchat" ? (
                            <Ghost className="h-3.5 w-3.5 text-yellow-400" />
                          ) : (
                            <Instagram className="h-3.5 w-3.5 text-pink-500" />
                          )}
                          <span className="text-xs text-gray-300 font-medium">{guest.prenom} {guest.nom_initial}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Category Selection & Price Section */}
            <div className="px-6 mt-6 space-y-4 stagger-item">
              <div>
                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold block mb-2">Choisir vos billets</span>
                <div className="grid gap-2">
                  {event.categories.map(cat => {
                    const qte = achats[cat.id] || 0;
                    const isSoldOut = cat.tickets_remaining <= 0;
                    const isSelected = qte > 0;
                    return (
                      <div 
                        key={cat.id}
                        className={`p-3 rounded-xl border flex justify-between items-center transition-all ${isSoldOut ? 'opacity-50 cursor-not-allowed bg-white/5 border-white/5' : isSelected ? 'bg-[#84CC16]/10 border-[#84CC16] shadow-[0_0_15px_rgba(132,204,22,0.2)]' : 'bg-white/5 border-white/10 hover:border-white/30'}`}
                      >
                        <div className="flex-1">
                          <h4 className={`font-bold text-sm ${isSelected ? 'text-[#84CC16]' : 'text-white'}`}>{cat.nom}</h4>
                          <p className="text-[10px] text-gray-400 mt-0.5">{cat.tickets_remaining} places restantes</p>
                          <div className={`font-black mt-1 ${isSelected ? 'text-[#84CC16]' : 'text-white'}`}>
                            {cat.prix === 0 ? "GRATUIT" : `${cat.prix} FCFA`}
                          </div>
                        </div>
                        
                        {!isSoldOut && (
                          <div className="flex items-center gap-3 bg-black/40 border border-white/10 rounded-xl p-1.5 w-fit">
                            <button 
                              type="button" 
                              onClick={() => setAchats(prev => ({...prev, [cat.id]: Math.max(0, (prev[cat.id] || 0) - 1)}))}
                              className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center font-bold text-white hover:bg-white/20"
                            >-</button>
                            <span className="w-4 text-center text-xs font-bold">{qte}</span>
                            <button 
                              type="button" 
                              onClick={() => setAchats(prev => ({...prev, [cat.id]: Math.min(cat.tickets_remaining, (prev[cat.id] || 0) + 1)}))}
                              className="w-7 h-7 rounded-lg bg-[#84CC16]/20 text-[#84CC16] flex items-center justify-center font-bold hover:bg-[#84CC16]/30"
                            >+</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Jauge Remaining laser bar */}
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden relative">
                <div 
                  ref={jaugeBarRef}
                  className="h-full bg-gradient-to-r from-[#06B6D4] to-[#84CC16] rounded-full shadow-[0_0_10px_#06B6D4] transition-all duration-1000 ease-out"
                  style={{ width: `${100 - fillPercent}%` }}
                />
              </div>
            </div>

            {/* Quick checkout form */}
            <div className="px-6 mt-6 stagger-item">
              <form ref={formRef} onSubmit={handleCheckout} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Prénom</label>
                    <input 
                      required 
                      type="text" 
                      value={prenom}
                      onChange={(e) => setPrenom(e.target.value)}
                      onFocus={handleInputFocus}
                      onBlur={handleInputBlur}
                      placeholder="Yann"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-gray-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Nom</label>
                    <input 
                      required 
                      type="text" 
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      onFocus={handleInputFocus}
                      onBlur={handleInputBlur}
                      placeholder="Kouassi"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-gray-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Téléphone de livraison</label>
                  <div className="relative flex items-center bg-white/5 border border-white/10 rounded-xl pr-4">
                    <div className="pl-3 pr-2 flex items-center pointer-events-none gap-1 border-r border-white/10 mr-2 py-2 text-xs font-bold text-[#84CC16]">
                      +225
                    </div>
                    <input 
                      required 
                      name="telephone"
                      type="tel" 
                      value={phoneVal}
                      onChange={handlePhoneChange}
                      onFocus={handleInputFocus}
                      onBlur={handleInputBlur}
                      className="flex-1 bg-transparent py-2 text-white placeholder-gray-600 focus:outline-none text-xs font-mono" 
                      placeholder="07 00 00 00 00" 
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-[9px] font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Pseudo Réseau Social (Optionnel)</label>
                  <div className="flex gap-2">
                    <div className="flex gap-1 bg-white/5 p-1 rounded-xl border border-white/10 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPlateformeReseau("instagram")}
                        className={`p-2 rounded-lg transition-colors ${plateformeReseau === "instagram" ? "bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-500 text-white" : "text-gray-500 hover:text-white"}`}
                      >
                        <Instagram className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPlateformeReseau("snapchat")}
                        className={`p-2 rounded-lg transition-colors ${plateformeReseau === "snapchat" ? "bg-yellow-400 text-black" : "text-gray-500 hover:text-white"}`}
                      >
                        <Ghost className="h-4 w-4" />
                      </button>
                    </div>
                    <input 
                      type="text" 
                      value={reseauSocial}
                      onChange={(e) => setReseauSocial(e.target.value)}
                      onFocus={handleInputFocus}
                      onBlur={handleInputBlur}
                      placeholder="@mon_pseudo"
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-gray-600 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <input 
                      type="checkbox" 
                      id="isPublic"
                      checked={isPublic}
                      onChange={(e) => setIsPublic(e.target.checked)}
                      className="w-4 h-4 rounded bg-white/5 border-white/10 text-[#84CC16] focus:ring-[#84CC16] focus:ring-offset-0"
                    />
                    <label htmlFor="isPublic" className="text-[10px] text-gray-400 cursor-pointer">
                      Rendre mon achat public avec mon pseudo pour hyper l'événement
                    </label>
                  </div>
                </div>

                {/* Moved public guests section to above Category Selection */}

                {/* Sticky Buy Button */}
                <div className="pt-4">
                  <button 
                    disabled={buying}
                    type="submit"
                    onMouseMove={handleButtonMouseMove}
                    onMouseLeave={handleButtonMouseLeave}
                    className="w-full bg-[#84CC16] hover:bg-[#a3e635] text-black font-bold py-4 px-6 rounded-2xl transition-all flex items-center justify-center gap-2 group border-0 text-sm disabled:opacity-50"
                  >
                    {buying ? "Réservation..." : totalTickets > 0 ? `Payer ${totalAmount} FCFA` : "Prendre mon ticket" } 
                    <Zap className="h-4 w-4 text-black shrink-0" />
                  </button>
                </div>
              </form>
            </div>
          </>
        ) : (
          /* Paid digital ticket receipt screen */
          <div className="px-6 pt-10 ticket-animate flex-1 flex flex-col justify-center">
            
            <div className="text-center space-y-2 mb-6 print-hidden">
              <div className="w-16 h-16 bg-[#84CC16]/10 rounded-full flex items-center justify-center mx-auto mb-2 shadow-[0_0_20px_rgba(132,204,22,0.2)]">
                <CheckCircle2 className="h-8 w-8 text-[#84CC16]" />
              </div>
              <h2 className="text-2xl font-display font-black uppercase text-white tracking-tight">Vibe Validée !</h2>
              <p className="text-gray-400 text-xs">Présente ce billet numérique ou enregistre le QR code pour entrer.</p>
            </div>

            <style>{`
              @media print {
                .print-hidden { display: none !important; }
                body { background: transparent !important; }
              }
            `}</style>

            {/* Global Actions */}
            {tickets && tickets.length > 0 && (
              <div className="flex flex-col gap-2 mb-6 print-hidden w-full max-w-sm mx-auto">
                <button 
                  onClick={() => window.print()}
                  className="w-full bg-[#84CC16] text-black hover:bg-[#a3e635] font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 border-0 text-sm shadow-[0_0_15px_rgba(132,204,22,0.3)]"
                >
                  <Download className="h-4 w-4" /> Enregistrer en PDF
                </button>
                {tickets.length > 1 && (
                  <button 
                    onClick={downloadAllTickets}
                    className="w-full bg-white/10 text-white hover:bg-white/20 font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 border-0 text-sm"
                  >
                    <Download className="h-4 w-4" /> Télécharger (Images)
                  </button>
                )}
              </div>
            )}

            {/* The Ticket cards */}
            <div className="flex flex-col gap-6 w-full max-w-sm mx-auto pb-8">
              {tickets?.map((t, idx) => (
                <div key={idx} className="space-y-4">
                  <div id={`ticket-capture-${idx}`} className="relative border border-white/10 rounded-2xl bg-[#0a0914] overflow-hidden flex flex-col shadow-2xl">
                    {/* Glow indicator at side */}
                    <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-[#84CC16] z-10" />

                    <div className="p-5 space-y-4">
                      {/* Header with Flyer and Event Name */}
                      <div className="border-b border-white/5 pb-3 flex items-center gap-4">
                        {posterUrl ? (
                          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white/10 shadow-lg">
                            <img src={posterUrl} alt="Flyer" className="w-full h-full object-cover" crossOrigin="anonymous" />
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center shrink-0 border border-white/10 shadow-lg">
                            <Flame className="h-8 w-8 text-[#84CC16]" />
                          </div>
                        )}
                        <div className="flex-1">
                          <span className="text-[9px] text-[#84CC16] uppercase tracking-widest block font-bold mb-1">Billet Officiel</span>
                          <h3 className="text-xl font-display font-extrabold text-white tracking-tight uppercase break-words leading-tight">{event?.nom}</h3>
                        </div>
                      </div>

                      {/* Date & Time (Sessions) */}
                      <div className="space-y-1.5 text-xs">
                        <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold flex items-center gap-0.5"><Calendar className="h-2.5 w-2.5 text-[#84CC16]" /> Sessions</span>
                        {event?.sessions?.map((session, sidx) => (
                          <div key={sidx} className="flex items-center justify-between text-white font-medium bg-white/5 px-2 py-1.5 rounded-lg">
                            <span>{new Date(session.date_session).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                            <span className="flex items-center gap-1 text-[10px] text-gray-400">
                              <Clock className="h-2.5 w-2.5 text-[#06B6D4]" /> {session.heure_debut.slice(0, 5)} - {session.heure_fin.slice(0, 5)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Lieu */}
                      <div className="text-xs">
                        <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold flex items-center gap-0.5"><MapPin className="h-2.5 w-2.5 text-[#84CC16]" /> Lieu</span>
                        <p className="text-white font-medium whitespace-normal break-words mt-0.5">{event?.lieu}</p>
                      </div>

                      {/* Buyer info */}
                      <div className="grid grid-cols-2 gap-2 text-xs border-t border-white/5 pt-3">
                        <div>
                          <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold flex items-center gap-0.5"><User className="h-2.5 w-2.5 text-[#84CC16]" /> Invité</span>
                          <p className="text-white font-bold mt-0.5">{t.prenom_acheteur} {t.nom_acheteur}</p>
                        </div>
                        <div>
                          <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold flex items-center gap-0.5"><Tag className="h-2.5 w-2.5 text-[#84CC16]" /> Catégorie</span>
                          <p className="text-[#84CC16] font-bold mt-0.5">
                            {t.categorie?.prix === 0 ? "INVITATION" : t.categorie?.nom?.toUpperCase() || "STANDARD"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Ticket Tear-off dashed divider */}
                    <div className="relative border-t border-dashed border-white/20 my-1 mx-2 flex justify-between items-center">
                      <div className="absolute -left-4 w-4 h-4 bg-[#080711] border border-white/5 rounded-full z-10" />
                      <div className="absolute -right-4 w-4 h-4 bg-[#080711] border border-white/5 rounded-full z-10" />
                    </div>

                    {/* QR Code Container */}
                    <div className="p-5 bg-white/5 flex flex-col justify-center items-center">
                      <div className="bg-white p-2 rounded-xl border border-white/10 shadow-lg">
                        <QRCodeSVG value={t.reference || ""} size={128} bgColor="#ffffff" fgColor="#000000" level="H" />
                      </div>
                      <span className="text-[9px] text-gray-500 font-mono tracking-widest mt-2">{t.reference}</span>
                    </div>
                  </div>

                  {/* Boutons de téléchargement pour ce ticket */}
                  <div className="flex gap-3 mt-3 print-hidden">
                    <button 
                      onClick={() => downloadImage(t, idx)}
                      className="flex-1 bg-white/10 text-white hover:bg-white/20 font-bold py-3 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 border-0 text-xs"
                    >
                      <Download className="h-4 w-4" /> Image
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Simulated CinetPay Payment Modal Overlay */}
      {showPaymentSim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div 
            style={glassStyle} 
            className="rounded-3xl p-6 max-w-sm w-full text-center space-y-6"
          >
            <div className="mx-auto w-12 h-12 rounded-full bg-[#06B6D4]/10 flex items-center justify-center">
              <CreditCard className="h-6 w-6 text-[#06B6D4]" />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-lg font-display font-black text-[#06B6D4] uppercase">ChapPay / CinetPay</h3>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest font-mono">Simulation de Paiement</p>
            </div>

            <div className="bg-black/60 p-4 rounded-xl border border-white/5 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Référence transaction :</span>
                <span className="font-mono font-bold text-white">{currentReference}</span>
              </div>
              <div className="flex justify-between border-t border-white/5 pt-2">
                <span className="text-gray-400">Montant à régler :</span>
                <span className="font-bold text-[#84CC16]">
                  {totalAmount} FCFA
                </span>
              </div>
            </div>

            <p className="text-[10px] text-gray-500 italic">
              Cette interface simule la redirection sécurisée vers l'opérateur mobile (Orange, MTN, Moov, Wave) via l'API CinetPay.
            </p>

            <div className="flex gap-3 pt-2">
              <button 
                type="button" 
                onClick={() => setShowPaymentSim(false)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold py-2.5 rounded-xl text-xs transition-all border-0"
              >
                Annuler
              </button>
              <button 
                type="button"
                disabled={simulating}
                onClick={simulatePaymentSuccess}
                className="flex-1 bg-[#84CC16] text-black font-bold py-2.5 rounded-xl text-xs hover:bg-[#a3e635] transition-all border-0 shadow-[0_0_15px_rgba(132,204,22,0.3)]"
              >
                {simulating ? "Validation..." : "Confirmer le paiement"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Poster Fullscreen Modal */}
      {showPosterModal && posterUrl && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 backdrop-blur-md p-4">
          <div className="relative w-full max-w-sm flex-1 flex items-center justify-center">
            <img src={posterUrl} alt="Flyer Grand Format" className="max-w-full max-h-full rounded-2xl shadow-2xl object-contain" crossOrigin="anonymous" />
          </div>
          <button 
            onClick={() => setShowPosterModal(false)}
            className="mt-6 w-full max-w-sm bg-white/10 hover:bg-white/20 text-white font-bold py-4 rounded-xl text-xs uppercase tracking-widest transition-all border-0 shadow-xl"
          >
            Fermer
          </button>
        </div>
      )}

      {/* Error UI Modal */}
      {errorMsg && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div style={glassStyle} className="rounded-3xl p-6 max-w-xs w-full text-center space-y-4 shadow-2xl border border-red-500/20">
            <div className="mx-auto w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
              <Info className="h-6 w-6 text-red-500" />
            </div>
            <h3 className="text-sm font-display font-black text-white uppercase tracking-wider">Erreur</h3>
            <p className="text-xs text-gray-400 whitespace-normal break-words">{errorMsg}</p>
            <button 
              onClick={() => setErrorMsg(null)}
              className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition-all border-0"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
