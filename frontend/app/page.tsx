"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { gsap } from "gsap";
import { 
  Copy, 
  CheckCircle2, 
  ArrowRight, 
  Phone, 
  Upload, 
  Flame, 
  MapPin, 
  Calendar, 
  Sparkles, 
  Shirt, 
  Users, 
  Tag, 
  Clock, 
  Moon, 
  Zap, 
  Info,
  Share2,
  MessageCircle,
  Facebook,
  Twitter,
  AlertCircle
} from "lucide-react";

/**
 * Composant principal `Home` : Gère le tunnel de création d'un événement (SaaS).
 * Implémente un formulaire multi-étapes (5 steps) avec des animations complexes via GSAP.
 * Gère de multiples états locaux pour la saisie (sessions, tickets, adresse avec auto-complétion Nominatim)
 * et interagit avec l'API backend pour la persistance et la génération des tokens d'accès.
 */
export default function Home() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const splashRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);

  // --- Références pour l'animation GSAP des 5 étapes du formulaire ---
  const panel1Ref = useRef<HTMLDivElement>(null);
  const panel2Ref = useRef<HTMLDivElement>(null);
  const panel3Ref = useRef<HTMLDivElement>(null);
  const panel4Ref = useRef<HTMLDivElement>(null);
  const panel5Ref = useRef<HTMLDivElement>(null);

  // --- États globaux de l'interface ---
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [links, setLinks] = useState<{ public: string; admin: string; portier: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  
  const [recentPublic, setRecentPublic] = useState<any[]>([]);
  const [recentAdmin, setRecentAdmin] = useState<any[]>([]);
  const [recentPortier, setRecentPortier] = useState<any[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setRecentPublic(JSON.parse(localStorage.getItem("recent_public_vibes") || "[]"));
      setRecentAdmin(JSON.parse(localStorage.getItem("recent_admin_vibes") || "[]"));
      setRecentPortier(JSON.parse(localStorage.getItem("recent_portier_vibes") || "[]"));
    }
  }, []);
  
  // Gestion du tunnel de création (étapes de 1 à 5)
  const [step, setStep] = useState(1);
  const [showSplash, setShowSplash] = useState(true);

  // --- États pour les fenêtres modales de confirmation ---
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);

  // Dresscode states
  const [showDresscode, setShowDresscode] = useState(false);
  const dresscodeRef = useRef<HTMLDivElement>(null);

  const [recoverPhone, setRecoverPhone] = useState("");
  const [recoverStatus, setRecoverStatus] = useState<"idle"|"loading"|"success"|"error">("idle");

  const handleRecover = async () => {
    if(!recoverPhone) return;
    setRecoverStatus("loading");
    try {
      const res = await fetch(`/api/events/recover`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ phone: recoverPhone.replace(/\s+/g, "") })
      });
      if(res.ok) setRecoverStatus("success");
      else setRecoverStatus("error");
    } catch {
      setRecoverStatus("error");
    }
  };

  // Sticker rotation & selection states for badges
  const [activePrice, setActivePrice] = useState<number | null>(null);
  const [activeNeighborhood, setActiveNeighborhood] = useState<string | null>(null);
  const [badgeRotations, setBadgeRotations] = useState<{[key: string]: number}>({});

  const [sessions, setSessions] = useState([{ date_session: "", heure_debut: "18:00", heure_fin: "23:00" }]);
  const [todayStr, setTodayStr] = useState("");
  useEffect(() => {
    const td = new Date().toISOString().split("T")[0];
    setTodayStr(td);
    setSessions([{ date_session: td, heure_debut: "18:00", heure_fin: "23:00" }]);
  }, []);

  const addSession = () => setSessions([...sessions, { date_session: todayStr, heure_debut: "18:00", heure_fin: "23:00" }]);
  const updateSession = (idx: number, field: string, val: string) => {
    const newSessions = [...sessions];
    newSessions[idx] = { ...newSessions[idx], [field]: val };
    setSessions(newSessions);
  };
  const removeSession = (idx: number) => {
    if (sessions.length > 1) setSessions(sessions.filter((_, i) => i !== idx));
  };

  const [categories, setCategories] = useState([{ nom: "", prix: "5000", quantite_max: "100" }]);

  const addCategory = () => setCategories([...categories, { nom: "", prix: "", quantite_max: "" }]);
  const updateCategory = (idx: number, field: string, val: string) => {
    const newCats = [...categories];
    if (field === 'nom') val = val.toUpperCase();
    newCats[idx] = { ...newCats[idx], [field]: val };
    setCategories(newCats);
  };
  const removeCategory = (idx: number) => {
    if (categories.length > 1) setCategories(categories.filter((_, i) => i !== idx));
  };

  // Autocomplete state for Nominatim
  const [lieuVal, setLieuVal] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searching, setSearching] = useState(false);
  const [suggestionSelected, setSuggestionSelected] = useState(false);



  // Image Upload states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Phone input formatting (Ivorian 10 digits)
  const [phoneVal, setPhoneVal] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  // Debounced geocoding search
  useEffect(() => {
    if (lieuVal.trim().length < 3 || suggestionSelected) {
      setSuggestions([]);
      return;
    }
    const delayDebounce = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=Abidjan+${encodeURIComponent(
            lieuVal
          )}&addressdetails=1&limit=5`
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data);
          setShowSuggestions(true);
        }
      } catch (err) {
        console.error("Nominatim search error:", err);
      } finally {
        setSearching(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [lieuVal]);

  // Recap state for Step 5 ticket
  const [recapData, setRecapData] = useState<any>(null);

  // Splash Screen Animation
  useEffect(() => {
    if (showSplash) {
      if (logoRef.current) {
        gsap.fromTo(
          logoRef.current,
          { opacity: 0, scale: 0.8 },
          { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" }
        );
      }
      const timer = setTimeout(() => {
        if (splashRef.current) {
          gsap.to(splashRef.current, {
            opacity: 0,
            duration: 0.5,
            ease: "power2.inOut",
            onComplete: () => setShowSplash(false),
          });
        } else {
          setShowSplash(false);
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showSplash]);

  // Main Page Entrance Animation
  useEffect(() => {
    if (!showSplash && containerRef.current) {
      const q = gsap.utils.selector(containerRef);
      gsap.fromTo(
        q(".animate-item"),
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power3.out" }
      );
    }
  }, [showSplash]);

  const getPanels = () => [
    panel1Ref.current,
    panel2Ref.current,
    panel3Ref.current,
    panel4Ref.current,
    panel5Ref.current,
  ];

  /**
   * Orchestre la transition visuelle entre les étapes du formulaire.
   * Utilise GSAP pour faire glisser les panneaux (Slide In/Out) et pour l'effet "Stagger"
   * sur l'apparition des éléments enfants de chaque étape.
   * @param current L'étape actuelle
   * @param target L'étape de destination
   */
  const animateTransition = (current: number, target: number) => {
    const panels = getPanels();
    const currentPanel = panels[current - 1];
    const targetPanel = panels[target - 1];
    if (!currentPanel || !targetPanel) return;

    const isForward = target > current;

    // Position target panel off-screen and make it visible before animating
    gsap.set(targetPanel, {
      xPercent: isForward ? 100 : -100,
      display: "flex",
    });

    // Slide out current panel
    gsap.to(currentPanel, {
      xPercent: isForward ? -100 : 100,
      duration: 0.4, // Accelerated liquid slide transitions
      ease: "power2.out",
      onComplete: () => {
        gsap.set(currentPanel, { display: "none" });
      }
    });

    // Slide in target panel
    gsap.to(targetPanel, {
      xPercent: 0,
      duration: 0.4,
      ease: "power2.out",
    });

    // Stagger Entrance for contents inside target panel
    const staggerElements = targetPanel.querySelectorAll(".stagger-item");
    if (staggerElements.length > 0) {
      gsap.fromTo(
        staggerElements,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.08, ease: "power2.out" }
      );
    }
  };

  /**
   * Valide l'étape 1 : Vérifie que le nom de l'événement est bien renseigné via l'API HTML5.
   */
  const validateStep1 = () => {
    const input = formRef.current?.querySelector('input[name="nom"]') as HTMLInputElement;
    if (input && !input.checkValidity()) {
      input.reportValidity();
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    const inputs = formRef.current?.querySelectorAll(".step-2-input");
    let isValid = true;
    inputs?.forEach((input) => {
      if (input instanceof HTMLInputElement) {
        if (!input.checkValidity()) {
          input.reportValidity();
          isValid = false;
        }
      }
    });

    if (!isValid) return false;

    // Strict date and timing check
    const now = new Date();
    for (let i = 0; i < sessions.length; i++) {
      const s = sessions[i];
      if (s.date_session && s.heure_debut) {
        const selected = new Date(`${s.date_session}T${s.heure_debut}`);
        if (selected < now) {
          setErrorMsg(`L'heure de début de la session ${i + 1} est passée !`);
          return false;
        }
      }
    }

    return true;
  };

  const validateStep3 = () => {
    let isValid = true;
    if (categories.length === 0) return false;
    categories.forEach(cat => {
      if (!cat.nom || !cat.prix || !cat.quantite_max) isValid = false;
    });
    return isValid;
  };

  const validateStep4 = () => {
    const digitsOnly = phoneVal.replace(/\s/g, "");
    if (digitsOnly.length !== 10) {
      const phoneInput = formRef.current?.querySelector('input[name="numero_wave"]') as HTMLInputElement;
      if (phoneInput) {
        phoneInput.setCustomValidity("Le numéro ivoirien doit contenir exactement 10 chiffres !");
        phoneInput.reportValidity();
        phoneInput.addEventListener("input", () => {
          phoneInput.setCustomValidity("");
        }, { once: true });
      }
      return false;
    }
    return true;
  };

  const updateRecapData = () => {
    const form = formRef.current;
    if (!form) return;
    const nom = (form.querySelector('input[name="nom"]') as HTMLInputElement)?.value || "";
    const lieu = (form.querySelector('input[name="lieu"]') as HTMLInputElement)?.value || "";
    const complement = (form.querySelector('input[name="complement_adresse"]') as HTMLInputElement)?.value || "";
    const desc = (form.querySelector('textarea[name="description_ambiance"]') as HTMLInputElement)?.value || "";
    const dresscode = (form.querySelector('input[name="dresscode"]') as HTMLInputElement)?.value || "";

    setRecapData({ 
      nom, 
      sessions,
      lieu, 
      complement, 
      categories, 
      wave: "+225 " + phoneVal, 
      desc,
      dresscode,
      previewUrl 
    });
  };

  const handleNext = () => {
    if (step === 1) {
      if (validateStep1()) {
        animateTransition(1, 2);
        setStep(2);
      }
    } else if (step === 2) {
      if (validateStep2()) {
        animateTransition(2, 3);
        setStep(3);
      }
    } else if (step === 3) {
      if (validateStep3()) {
        setShowPriceModal(true); // Intercept Step 3 with Modal
      }
    } else if (step === 4) {
      if (validateStep4()) {
        setShowPhoneModal(true); // Intercept Step 4 with Modal
      }
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      const prevStep = step - 1;
      animateTransition(step, prevStep);
      setStep(prevStep);
    }
  };

  // Block negative symbols, decimal dots, commas, exponents
  const blockInvalidNumberChars = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-", ".", ","].includes(e.key)) {
      e.preventDefault();
    }
  };

  // Sanitize paste or raw entry for positive integers only
  const sanitizeNumberInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = e.target.value.replace(/[^0-9]/g, "");
  };

  const setLieuValue = (val: string) => {
    setSuggestionSelected(true);
    setLieuVal(val);
    setShowSuggestions(false);
  };

  const setPriceValue = (val: number) => {
    const input = formRef.current?.querySelector('input[name="prix"]') as HTMLInputElement;
    if (input) {
      input.value = val.toString();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  /**
   * Soumission finale du formulaire.
   * Rassemble toutes les données des states (sessions, catégories) et du FormData,
   * formate les numéros (ajout de +225) et envoie la requête POST à l'API.
   * En cas de succès, affiche les liens magiques (admin, public, portier).
   */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 5) {
      handleNext();
      return;
    }

    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const finalLieu = (formData.get("lieu") as string) + 
      (formData.get("complement_adresse") ? ` (${formData.get("complement_adresse")})` : "");

    // Database phone value is formatted with +225 prefix and no spaces
    const waveNum = "+225" + phoneVal.replace(/\s/g, "");

    const dataPayload = {
      nom: formData.get("nom"),
      lieu: finalLieu,
      sessions: sessions.map(s => ({
        date_session: s.date_session,
        heure_debut: s.heure_debut + ":00",
        heure_fin: s.heure_fin + ":00"
      })),
      categories: categories.map(c => ({
        nom: c.nom,
        prix: parseInt(c.prix) || 0,
        quantite_max: parseInt(c.quantite_max) || 0
      })),
      description_ambiance: formData.get("description_ambiance") + 
        (formData.get("dresscode") ? ` [Dresscode: ${formData.get("dresscode")}]` : ""),
      telephone_organisateur: waveNum,
      numero_wave: waveNum,
    };

    const finalData = new FormData();
    finalData.append("data", JSON.stringify(dataPayload));

    const afficheFile = formData.get("affiche") as File;
    if (afficheFile && afficheFile.size > 0) {
      finalData.append("affiche", afficheFile);
    }

    try {
      const res = await fetch(`/api/events`, {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "ngrok-skip-browser-warning": "true"
        },
        body: finalData,
      });

      if (!res.ok) throw new Error("Erreur lors de la création de l'événement");

      const result = await res.json();
      
      const baseUrl = window.location.origin;
      setLinks({
        public: `${baseUrl}/vibe/${result.token_public}`,
        admin: `${baseUrl}/dashboard/${result.token_admin}`,
        portier: `${baseUrl}/scan/${result.token_portier}`,
      });
      setSuccess(true);
      
      // Animate success view
      setTimeout(() => {
        gsap.fromTo(
          ".success-animate",
          { y: 20, opacity: 0, scale: 0.95 },
          { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.1, ease: "back.out(1.7)" }
        );
      }, 50);

    } catch (error) {
      console.error(error);
      setErrorMsg("Une erreur est survenue lors de la création de la vibe.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  // GSAP micro-animations for input focus/blur glows
  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    gsap.to(e.target, {
      boxShadow: "0 0 15px rgba(132, 204, 22, 0.4)",
      borderColor: "#84CC16",
      duration: 0.3,
      ease: "power2.out",
    });
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    gsap.to(e.target, {
      boxShadow: "0 0 0px rgba(132, 204, 22, 0)",
      borderColor: "rgba(255, 255, 255, 0.2)",
      duration: 0.3,
      ease: "power2.out",
    });
  };

  // GSAP Magnetic button pull effect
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

  // Toggle reveal for Dresscode
  const toggleDresscodeReveal = () => {
    if (!showDresscode) {
      setShowDresscode(true);
      setTimeout(() => {
        if (dresscodeRef.current) {
          gsap.fromTo(
            dresscodeRef.current,
            { height: 0, opacity: 0, scaleY: 0.8 },
            { height: "auto", opacity: 1, scaleY: 1, duration: 0.3, ease: "power2.out" }
          );
        }
      }, 10);
    } else {
      if (dresscodeRef.current) {
        gsap.to(dresscodeRef.current, {
          height: 0,
          opacity: 0,
          scaleY: 0.8,
          duration: 0.3,
          ease: "power2.inOut",
          onComplete: () => setShowDresscode(false),
        });
      }
    }
  };

  // Sticker badge click handler with dynamic rotation angle
  const handleBadgeSelect = (value: number | string, type: 'price' | 'neighborhood', idx: number) => {
    const angle = Math.random() * 6 - 3;
    const key = `${type}-${idx}`;
    setBadgeRotations(prev => ({ ...prev, [key]: angle }));

    if (type === 'price') {
      setActivePrice(value as number);
      setPriceValue(value as number);
    } else {
      setActiveNeighborhood(value as string);
      setLieuValue(value as string);
    }
  };

  const glassStyle = {
    background: "rgba(0, 0, 0, 0.45)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.1)"
  };

  return (
    <>
      {showSplash && (
        <div 
          ref={splashRef} 
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080711]"
        >
          <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-[#84CC16]/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-[#F43F5E]/10 rounded-full blur-[100px] pointer-events-none" />
          <div ref={logoRef} className="text-center relative z-10">
            <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-2 font-display text-white">
              Chap<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#84CC16] to-[#F43F5E]">Event</span>
            </h1>
            <p className="text-gray-400 text-sm tracking-widest uppercase">Zéro friction. Que de la vibe.</p>
          </div>
        </div>
      )}

      {/* Confirmation Modal 1: Step 2 Nuit Blanche Confirmation */}
      {showTimeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div 
            style={glassStyle} 
            className="rounded-3xl p-6 max-w-sm w-full text-center space-y-4"
          >
            <div className="mx-auto w-12 h-12 rounded-full bg-[#84CC16]/10 flex items-center justify-center">
              <Moon className="h-6 w-6 text-[#84CC16]" />
            </div>
            <h3 className="text-lg font-display font-black text-[#84CC16] uppercase">Fin au petit matin</h3>
            <p className="text-xs text-gray-300">
              Les horaires indiquent une fin au petit matin. L'événement se termine-t-il bien le lendemain ?
            </p>
            <div className="flex gap-3 pt-2">
              <button 
                type="button" 
                onClick={() => setShowTimeModal(false)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold py-2.5 rounded-xl text-xs transition-all border-0"
              >
                Non, je modifie
              </button>
              <button 
                type="button"
                onClick={() => {
                  setShowTimeModal(false);
                  const nextStep = 3;
                  animateTransition(2, nextStep);
                  setStep(nextStep);
                }}
                className="flex-1 bg-[#84CC16] text-black font-bold py-2.5 rounded-xl text-xs hover:bg-[#a3e635] transition-all border-0 shadow-[0_0_15px_rgba(132,204,22,0.3)]"
              >
                Oui, le lendemain
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal 2: Step 3 Price & Jauge */}
      {showPriceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div 
            style={glassStyle} 
            className="rounded-3xl p-6 max-w-sm w-full text-center space-y-4"
          >
            <div className="mx-auto w-12 h-12 rounded-full bg-[#84CC16]/10 flex items-center justify-center">
              <Tag className="h-6 w-6 text-[#84CC16]" />
            </div>
            <h3 className="text-lg font-display font-black text-[#84CC16] uppercase">Confirmation</h3>
            <p className="text-xs text-gray-300">
              Confirmes-tu les catégories créées ?
            </p>
            <div className="flex gap-3 pt-2">
              <button 
                type="button" 
                onClick={() => setShowPriceModal(false)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold py-2.5 rounded-xl text-xs transition-all border-0"
              >
                Modifier
              </button>
              <button 
                type="button"
                onClick={() => {
                  setShowPriceModal(false);
                  const nextStep = 4;
                  animateTransition(3, nextStep);
                  setStep(nextStep);
                }}
                className="flex-1 bg-[#84CC16] text-black font-bold py-2.5 rounded-xl text-xs hover:bg-[#a3e635] transition-all border-0 shadow-[0_0_15px_rgba(132,204,22,0.3)]"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal 3: Step 4 Wave Reception Number */}
      {showPhoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div 
            style={glassStyle} 
            className="rounded-3xl p-6 max-w-sm w-full text-center space-y-4"
          >
            <div className="mx-auto w-12 h-12 rounded-full bg-[#84CC16]/10 flex items-center justify-center">
              <Phone className="h-6 w-6 text-[#84CC16]" />
            </div>
            <h3 className="text-lg font-display font-black text-[#84CC16] uppercase">Vérification de Réception</h3>
            <p className="text-xs text-gray-300">
              Confirmes-tu que les revenus seront envoyés sur le compte associé au numéro <strong className="text-white text-sm font-mono">+225 {phoneVal}</strong> ?
            </p>
            <div className="flex gap-3 pt-2">
              <button 
                type="button" 
                onClick={() => setShowPhoneModal(false)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold py-2.5 rounded-xl text-xs transition-all border-0"
              >
                Modifier
              </button>
              <button 
                type="button"
                onClick={() => {
                  setShowPhoneModal(false);
                  updateRecapData();
                  const nextStep = 5;
                  animateTransition(4, nextStep);
                  setStep(nextStep);
                }}
                className="flex-1 bg-[#84CC16] text-black font-bold py-2.5 rounded-xl text-xs hover:bg-[#a3e635] transition-all border-0 shadow-[0_0_15px_rgba(132,204,22,0.3)]"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-md mx-auto min-h-[100dvh] relative shadow-2xl bg-[#080711] border-x border-white/5 p-3 md:p-6 w-full box-border pb-24" ref={containerRef}>
        {/* Glow backgrounds */}
        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-[#84CC16]/5 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-[#F43F5E]/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="w-full relative z-10 flex-1 flex flex-col justify-between">
          <div className="text-center my-4 animate-item relative inline-flex items-center justify-center w-full max-w-[300px] mx-auto">
            <div className="text-center">
              <h1 className="text-4xl font-display font-black tracking-tight mb-1 uppercase text-white">
                Chap<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#84CC16] to-[#F43F5E]">Event</span>
              </h1>
              <p className="text-gray-400 text-xs tracking-wide">La billetterie flash sans friction d'Abidjan.</p>
            </div>
            <Link 
              href="/about" 
              className="absolute -right-4 top-2 p-1.5 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-black hover:bg-[#84CC16] transition-all"
            >
              <Info className="h-4 w-4" />
            </Link>
          </div>

          {(recentAdmin.length > 0 || recentPublic.length > 0 || recentPortier.length > 0) && !success && step === 1 && (
            <div className="mb-6 animate-item px-2">
              <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold mb-3 flex items-center justify-center gap-1">
                <Clock className="h-3 w-3" /> Récents
              </span>
              <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2 snap-x">
                {recentAdmin.map((v, i) => (
                  <button key={`adm-${i}`} onClick={() => router.push(`/dashboard/${v.token}`)} className="snap-start shrink-0 flex items-center gap-2 bg-[#84CC16]/10 border border-[#84CC16]/20 px-3 py-2 rounded-xl">
                    <div className="bg-[#84CC16]/20 p-1 rounded-md"><Zap className="h-3 w-3 text-[#84CC16]" /></div>
                    <div className="text-left"><p className="text-[10px] text-[#84CC16] font-bold uppercase truncate max-w-[80px]">{v.name}</p><p className="text-[8px] text-gray-500">Dashboard</p></div>
                  </button>
                ))}
                {recentPortier.map((v, i) => (
                  <button key={`prt-${i}`} onClick={() => router.push(`/scan/${v.token}`)} className="snap-start shrink-0 flex items-center gap-2 bg-[#06B6D4]/10 border border-[#06B6D4]/20 px-3 py-2 rounded-xl">
                    <div className="bg-[#06B6D4]/20 p-1 rounded-md"><CheckCircle2 className="h-3 w-3 text-[#06B6D4]" /></div>
                    <div className="text-left"><p className="text-[10px] text-[#06B6D4] font-bold uppercase truncate max-w-[80px]">Portier</p><p className="text-[8px] text-gray-500">Scanner</p></div>
                  </button>
                ))}
                {recentPublic.map((v, i) => (
                  <button key={`pub-${i}`} onClick={() => router.push(`/vibe/${v.token}`)} className="snap-start shrink-0 flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-2 rounded-xl">
                    <div className="bg-white/10 p-1 rounded-md"><Flame className="h-3 w-3 text-white" /></div>
                    <div className="text-left"><p className="text-[10px] text-white font-bold uppercase truncate max-w-[80px]">{v.name}</p><p className="text-[8px] text-gray-500">Billetterie</p></div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!success && step === 1 && (
            <div className="mb-6 animate-item px-2 mt-2">
              <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold mb-3 flex items-center justify-center gap-1">
                <Info className="h-3 w-3" /> Accès perdu ?
              </span>
              <div className="flex flex-col gap-2 items-center">
                <input 
                  type="tel" 
                  placeholder="Numéro de téléphone (+225...)" 
                  value={recoverPhone}
                  onChange={(e) => setRecoverPhone(e.target.value)}
                  className="w-full max-w-[200px] bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-gray-500 text-center focus:outline-none focus:border-[#84CC16]"
                />
                <button 
                  onClick={handleRecover}
                  disabled={recoverStatus === "loading"}
                  className="bg-white/10 hover:bg-white/20 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all border-0 disabled:opacity-50"
                >
                  {recoverStatus === "loading" ? "Envoi..." : "Récupérer mes liens"}
                </button>
                {recoverStatus === "success" && (
                  <p className="text-[#84CC16] text-[10px] text-center mt-1">Si le numero est connu, vos liens d'acces viennent de vous etre envoyes sur WhatsApp !</p>
                )}
                {recoverStatus === "error" && (
                  <p className="text-red-500 text-[10px] text-center mt-1">Une erreur est survenue.</p>
                )}
              </div>
            </div>
          )}

          {!success ? (
            <form ref={formRef} onSubmit={handleSubmit} className="glass rounded-3xl relative w-full h-auto box-border mt-2 mb-12 overflow-x-hidden">
              
              {/* Laser Progress Bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-white/5 overflow-hidden z-20">
                <div 
                  className="h-full bg-gradient-to-r from-[#06B6D4] to-[#84CC16] transition-all duration-500 ease-out shadow-[0_0_10px_#06B6D4]"
                  style={{ width: `${(step / 5) * 100}%` }}
                />
              </div>

              {/* Steps panels container */}
              <div className="grid w-full h-auto items-start">
                
                {/* Etape 1 : Le Hook */}
                <div 
                  ref={panel1Ref} 
                  className="col-start-1 row-start-1 w-full pt-12 px-3 sm:px-6 pb-6 flex flex-col justify-between h-auto will-change-transform box-border"
                  style={{ display: "flex" }}
                >
                  {/* Stroke Text background */}
                  <div 
                    className="absolute bottom-6 right-6 text-[12rem] font-display font-black select-none pointer-events-none z-0 opacity-15"
                    style={{
                      WebkitTextStroke: "1px rgba(255, 255, 255, 0.1)",
                      color: "transparent",
                      lineHeight: 1
                    }}
                  >
                    01
                  </div>

                  <div className="flex flex-col items-center justify-center flex-1 py-10 relative z-10">
                    <div className="mx-auto w-12 h-12 rounded-full bg-[#84CC16]/10 flex items-center justify-center mb-4 stagger-item">
                      <Flame className="h-6 w-6 text-[#84CC16]" />
                    </div>
                    <h2 className="text-2xl font-display font-black text-[#84CC16] mb-6 text-center uppercase tracking-tight stagger-item">C'est quoi le nom de la Vibe ?</h2>
                    <input 
                      required 
                      name="nom" 
                      type="text" 
                      autoFocus
                      onFocus={handleInputFocus}
                      onBlur={handleInputBlur}
                      className="stagger-item w-full bg-transparent border-b-2 border-white/20 text-3xl font-display font-bold py-4 text-center focus:outline-none focus:border-[#84CC16] text-white placeholder-white/5 uppercase transition-all tracking-tighter" 
                      placeholder="EX: NEON NIGHTS" 
                    />
                  </div>

                  <div className="pt-4 stagger-item relative z-10">
                    <button 
                      type="button"
                      onClick={handleNext}
                      onMouseMove={handleButtonMouseMove}
                      onMouseLeave={handleButtonMouseLeave}
                      className="w-full bg-[#84CC16] hover:bg-[#a3e635] text-black font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group border-0 text-sm"
                    >
                      On valide <Sparkles className="h-4 w-4 shrink-0" />
                    </button>
                  </div>
                </div>

                {/* Etape 2 : Le Spot & Timing */}
                <div 
                  ref={panel2Ref} 
                  className="col-start-1 row-start-1 w-full pt-12 px-3 sm:px-6 pb-6 flex flex-col justify-between h-auto will-change-transform box-border"
                  style={{ display: "none" }}
                >
                  {/* Stroke Text background */}
                  <div 
                    className="absolute bottom-6 right-6 text-[12rem] font-display font-black select-none pointer-events-none z-0 opacity-15"
                    style={{
                      WebkitTextStroke: "1px rgba(255, 255, 255, 0.1)",
                      color: "transparent",
                      lineHeight: 1
                    }}
                  >
                    02
                  </div>

                  <div className="space-y-4 flex-1 flex flex-col justify-center relative z-10">
                    <div className="mx-auto w-12 h-12 rounded-full bg-[#84CC16]/10 flex items-center justify-center mb-1 stagger-item">
                      <MapPin className="h-6 w-6 text-[#84CC16]" />
                    </div>
                    <h2 className="text-xl font-display font-black text-[#84CC16] text-center uppercase tracking-tight stagger-item">Le Spot & Timing</h2>
                    
                    <div className="space-y-4 stagger-item">
                      <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                        Sessions de l'événement
                      </label>
                      {sessions.map((session, idx) => (
                        <div key={idx} className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-3 relative overflow-hidden">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] text-[#84CC16] font-bold">Session {idx + 1}</span>
                            {sessions.length > 1 && (
                              <button type="button" onClick={() => removeSession(idx)} className="text-[9px] text-red-500 font-bold hover:text-red-400">
                                Retirer
                              </button>
                            )}
                          </div>
                          <div>
                            <label className="w-full text-center block mb-2 text-[10px] text-gray-400 uppercase tracking-wider">Date</label>
                            <input 
                              required 
                              type="date" 
                              value={session.date_session}
                              onChange={(e) => updateSession(idx, 'date_session', e.target.value)}
                              min={todayStr} 
                              className="step-2-input bg-black/40 border border-white/10 px-3 text-white focus:outline-none focus:border-[#84CC16] transition-all text-xs min-w-0 box-border w-[85%] max-w-[250px] mx-auto block text-center py-3 rounded-xl appearance-none [&::-webkit-datetime-edit]:w-full [&::-webkit-datetime-edit]:text-center [&::-webkit-date-and-time-value]:text-center flex justify-center items-center" 
                            />
                          </div>
                          <div className="flex flex-col w-full gap-4 items-center justify-center">
                            <div className="w-full">
                              <label className="w-full text-center block mb-2 text-[10px] text-gray-400 uppercase tracking-wider">Début</label>
                              <input 
                                required 
                                type="time" 
                                value={session.heure_debut}
                                onChange={(e) => updateSession(idx, 'heure_debut', e.target.value)}
                                className="step-2-input bg-black/40 border border-white/10 px-3 text-white focus:outline-none focus:border-[#84CC16] transition-all text-xs min-w-0 box-border w-[85%] max-w-[250px] mx-auto block text-center py-3 rounded-xl appearance-none [&::-webkit-datetime-edit]:w-full [&::-webkit-datetime-edit]:text-center [&::-webkit-date-and-time-value]:text-center flex justify-center items-center" 
                              />
                            </div>
                            <div className="w-full">
                              <label className="w-full text-center block mb-2 text-[10px] text-gray-400 uppercase tracking-wider">Fin</label>
                              <input 
                                required 
                                type="time" 
                                value={session.heure_fin}
                                onChange={(e) => updateSession(idx, 'heure_fin', e.target.value)}
                                className="step-2-input bg-black/40 border border-white/10 px-3 text-white focus:outline-none focus:border-[#84CC16] transition-all text-xs min-w-0 box-border w-[85%] max-w-[250px] mx-auto block text-center py-3 rounded-xl appearance-none [&::-webkit-datetime-edit]:w-full [&::-webkit-datetime-edit]:text-center [&::-webkit-date-and-time-value]:text-center flex justify-center items-center" 
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addSession}
                        className="mt-2 text-[10px] text-[#84CC16] font-bold flex items-center justify-center gap-1 w-full bg-[#84CC16]/10 py-2 rounded-lg hover:bg-[#84CC16]/20 transition-colors border border-[#84CC16]/20"
                      >
                        + Ajouter une date
                      </button>
                    </div>

                    <div className="relative z-50 stagger-item">
                      <label className="block text-[10px] font-semibold text-gray-400 mb-1 uppercase tracking-wider">Lieu de la Vibe</label>
                      <div className="relative">
                        <input 
                          required 
                          name="lieu" 
                          type="text" 
                          value={lieuVal}
                          onChange={(e) => {
                            setSuggestionSelected(false);
                            setLieuVal(e.target.value);
                            setShowSuggestions(true);
                          }}
                          onFocus={(e) => {
                            setShowSuggestions(true);
                            handleInputFocus(e);
                          }}
                          onBlur={handleInputBlur}
                          className="step-2-input w-full bg-white/5 border-b border-white/20 py-2.5 px-3 text-white placeholder-gray-500 focus:outline-none focus:border-[#84CC16] transition-all text-xs rounded-lg" 
                          placeholder="Chercher un lieu..." 
                        />
                        {searching && (
                          <div className="absolute right-3 top-3 text-[10px] text-gray-500">...</div>
                        )}
                      </div>

                      {/* Nominatim Suggestions dropdown */}
                      {showSuggestions && suggestions.length > 0 && (
                        <div className="absolute top-full mt-1 w-full z-[100] bg-black border border-white/10 rounded-xl overflow-hidden shadow-2xl max-h-40 overflow-y-auto">
                          {suggestions.map((item, idx) => (
                            <div 
                              key={idx} 
                              onClick={() => {
                                setLieuValue(item.display_name);
                              }}
                              className="px-3 py-2 hover:bg-[#84CC16] hover:text-black cursor-pointer text-[10px] text-gray-300 border-b border-white/5 last:border-0 truncate font-medium"
                            >
                              {item.display_name}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Neighborhood suggestion badges */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {["Marcory", "Cocody", "Angré", "Zone 4", "Plateau"].map((neighborhood, idx) => {
                          const isSel = activeNeighborhood === neighborhood;
                          const rot = badgeRotations[`neighborhood-${idx}`] || 0;
                          return (
                            <button
                              key={neighborhood}
                              type="button"
                              onClick={() => handleBadgeSelect(neighborhood, 'neighborhood', idx)}
                              style={{
                                transform: isSel ? `scale(1.05) rotate(${rot}deg)` : 'scale(1) rotate(0deg)',
                                borderColor: isSel ? '#84CC16' : 'rgba(255,255,255,0.1)',
                                boxShadow: isSel ? '0 0 15px rgba(132, 204, 22, 0.4)' : 'none',
                                transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
                              }}
                              className="text-[10px] bg-white/5 border border-transparent px-2.5 py-1 rounded-full text-gray-300 font-medium"
                            >
                              {neighborhood}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="stagger-item">
                      <label className="block text-[10px] font-semibold text-gray-400 mb-1 uppercase tracking-wider">Complément d'adresse</label>
                      <input 
                        name="complement_adresse" 
                        type="text" 
                        onFocus={handleInputFocus}
                        onBlur={handleInputBlur}
                        className="w-full bg-white/5 border-b border-white/20 py-2.5 px-3 text-white placeholder-gray-500 focus:outline-none focus:border-[#84CC16] transition-all text-xs rounded-lg" 
                        placeholder="Ex: En face de la pharmacie..." 
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col sm:flex-row w-full gap-2 box-border stagger-item relative z-10">
                    <button 
                      type="button" 
                      onClick={handlePrev} 
                      className="w-full sm:w-1/3 bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center border-0 text-xs box-border"
                    >
                      Retour
                    </button>
                    <button 
                      type="button"
                      onClick={handleNext}
                      onMouseMove={handleButtonMouseMove}
                      onMouseLeave={handleButtonMouseLeave}
                      className="w-full sm:flex-1 bg-[#84CC16] hover:bg-[#a3e635] text-black font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group border-0 text-xs box-border"
                    >
                      On valide <Sparkles className="h-4 w-4 shrink-0" />
                    </button>
                  </div>
                </div>

                {/* Etape 3 : Le Prix & Le Flex */}
                <div 
                  ref={panel3Ref} 
                  className="col-start-1 row-start-1 w-full pt-12 px-3 sm:px-6 pb-6 flex flex-col justify-between h-auto will-change-transform box-border"
                  style={{ display: "none" }}
                >
                  {/* Stroke Text background */}
                  <div 
                    className="absolute bottom-6 right-6 text-[12rem] font-display font-black select-none pointer-events-none z-0 opacity-15"
                    style={{
                      WebkitTextStroke: "1px rgba(255, 255, 255, 0.1)",
                      color: "transparent",
                      lineHeight: 1
                    }}
                  >
                    03
                  </div>

                  <div className="space-y-6 flex-1 flex flex-col justify-center relative z-10">
                    <div className="mx-auto w-12 h-12 rounded-full bg-[#84CC16]/10 flex items-center justify-center mb-1 stagger-item">
                      <Tag className="h-6 w-6 text-[#84CC16]" />
                    </div>
                    <h2 className="text-xl font-display font-black text-[#84CC16] text-center uppercase tracking-tight stagger-item">Le Prix & Le Flex</h2>
                    
                    <div className="stagger-item space-y-4">
                      {categories.map((cat, idx) => (
                        <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10 relative">
                          <button 
                            type="button" 
                            onClick={() => removeCategory(idx)} 
                            className="absolute top-2 right-2 text-gray-500 hover:text-red-500"
                          >
                            X
                          </button>
                          <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Nom (ex: Standard, VIP)</label>
                          <input 
                            required 
                            value={cat.nom}
                            onChange={e => updateCategory(idx, 'nom', e.target.value)}
                            placeholder="STANDARD"
                            className="w-full bg-transparent border-b border-white/20 py-2 text-white mb-3 text-xs placeholder-white/30 uppercase"
                          />
                          <div className="flex gap-2">
                            <div className="flex-1">
                              <label className="block text-[10px] text-gray-400 uppercase">Prix (FCFA)</label>
                              <input required type="number" min="0" onKeyDown={blockInvalidNumberChars} onInput={sanitizeNumberInput} value={cat.prix} onChange={e => updateCategory(idx, 'prix', e.target.value)} className="w-full bg-transparent border-b border-white/20 py-1 text-white text-xs"/>
                            </div>
                            <div className="flex-1">
                              <label className="block text-[10px] text-gray-400 uppercase">Places Max</label>
                              <input required type="number" min="0" onKeyDown={blockInvalidNumberChars} onInput={sanitizeNumberInput} value={cat.quantite_max} onChange={e => updateCategory(idx, 'quantite_max', e.target.value)} className="w-full bg-transparent border-b border-white/20 py-1 text-white text-xs"/>
                            </div>
                          </div>
                        </div>
                      ))}
                      <button 
                        type="button" 
                        onClick={addCategory}
                        className="w-full border border-dashed border-[#84CC16]/50 text-[#84CC16] py-3 rounded-xl text-xs font-bold"
                      >
                        + Ajouter une catégorie
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col sm:flex-row w-full gap-2 box-border stagger-item relative z-10">
                    <button 
                      type="button" 
                      onClick={handlePrev} 
                      className="w-full sm:w-1/3 bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center border-0 text-xs box-border"
                    >
                      Retour
                    </button>
                    <button 
                      type="button"
                      onClick={handleNext}
                      onMouseMove={handleButtonMouseMove}
                      onMouseLeave={handleButtonMouseLeave}
                      className="w-full sm:flex-1 bg-[#84CC16] hover:bg-[#a3e635] text-black font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group border-0 text-xs box-border"
                    >
                      On valide <Sparkles className="h-4 w-4 shrink-0" />
                    </button>
                  </div>
                </div>

                {/* Etape 4 : L'Affiche & Organisateur */}
                <div 
                  ref={panel4Ref} 
                  className="col-start-1 row-start-1 w-full pt-12 px-3 sm:px-6 pb-6 flex flex-col justify-between h-auto will-change-transform box-border"
                  style={{ display: "none" }}
                >
                  {/* Stroke Text background */}
                  <div 
                    className="absolute bottom-6 right-6 text-[12rem] font-display font-black select-none pointer-events-none z-0 opacity-15"
                    style={{
                      WebkitTextStroke: "1px rgba(255, 255, 255, 0.1)",
                      color: "transparent",
                      lineHeight: 1
                    }}
                  >
                    04
                  </div>

                  <div className="space-y-4 flex-1 flex flex-col justify-center relative z-10">
                    <div className="mx-auto w-10 h-10 rounded-full bg-[#84CC16]/10 flex items-center justify-center stagger-item">
                      <Sparkles className="h-5 w-5 text-[#84CC16]" />
                    </div>
                    <h2 className="text-xl font-display font-black text-[#84CC16] text-center uppercase tracking-tight stagger-item">L'Affiche & Organisateur</h2>
                    
                    <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start w-full box-border stagger-item">
                      {/* Interactive 9:16 Portrait Upload box */}
                      <div className="flex flex-col items-center">
                        <label className="block text-[10px] font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Affiche (9:16)</label>
                        <input 
                          type="file" 
                          name="affiche" 
                          accept="image/png, image/jpeg, image/webp, image/jpg" 
                          className="hidden" 
                          ref={fileInputRef} 
                          onChange={handleFileChange}
                        />
                        
                        {previewUrl ? (
                          <div className="w-[60px] aspect-[9/16] rounded-xl relative overflow-hidden group border border-white/10">
                            <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button 
                                type="button" 
                                onClick={() => {
                                  setSelectedFile(null);
                                  setPreviewUrl(null);
                                  if (fileInputRef.current) fileInputRef.current.value = "";
                                }} 
                                className="text-[8px] bg-red-500 text-white px-1.5 py-0.5 rounded hover:bg-red-600 transition-colors border-0 font-bold"
                              >
                                Retirer
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div 
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={`w-[60px] aspect-[9/16] border border-dashed rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer bg-white/5 relative overflow-hidden ${
                              isDragOver ? 'border-[#84CC16] bg-[#84CC16]/5' : 'border-white/20 hover:border-[#84CC16]'
                            }`}
                          >
                            <Upload className="h-4 w-4 text-gray-400" />
                            <span className="text-[7px] text-gray-500 mt-1">Upload</span>
                          </div>
                        )}
                      </div>

                      {/* Description / Mood */}
                      <div className="w-full flex-1 min-w-0 box-border">
                        <label className="block text-[10px] font-semibold text-gray-400 mb-1 uppercase tracking-wider flex items-center gap-1 justify-center w-full">
                          <Flame className="h-3 w-3 text-[#84CC16]" /> Le mood de la soirée ?
                        </label>
                        <textarea 
                          name="description_ambiance" 
                          rows={2} 
                          onFocus={handleInputFocus}
                          onBlur={handleInputBlur}
                          className="w-[85%] max-w-[280px] mx-auto block text-center text-[10px] bg-white/5 border border-white/10 rounded-xl py-1.5 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#84CC16] focus:border-transparent transition-all resize-none" 
                          placeholder="Ex: Ambiance Afro-Amapiano, Dresscode Blanc..."
                        />
                      </div>
                    </div>

                    {/* Dresscode & Info Toggle button */}
                    <div className="stagger-item">
                      <button
                        type="button"
                        onClick={toggleDresscodeReveal}
                        className="w-full justify-center text-center text-[10px] text-gray-400 hover:text-[#84CC16] font-semibold flex items-center gap-1 transition-colors border-0 bg-transparent py-1"
                      >
                        <Info className="h-3 w-3 text-[#84CC16]" />
                        {showDresscode ? "Masquer le Dresscode" : "Ajouter un dresscode ou des infos ?"}
                      </button>

                      {/* Revealable Dresscode panel via GSAP */}
                      {showDresscode && (
                        <div 
                          ref={dresscodeRef} 
                          className="mt-2 origin-top overflow-hidden"
                        >
                          <label className="block text-[10px] font-semibold text-gray-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
                            <Shirt className="h-3 w-3 text-[#84CC16]" /> Le Dresscode ?
                          </label>
                          <input 
                            name="dresscode" 
                            type="text" 
                            onFocus={handleInputFocus}
                            onBlur={handleInputBlur}
                            className="w-[85%] max-w-[280px] mx-auto block text-center text-[10px] bg-white/5 border-b border-white/20 py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:border-[#84CC16] transition-all rounded-lg" 
                            placeholder="Ex: Chic & Glamour, Tout en blanc, etc." 
                          />
                        </div>
                      )}
                    </div>

                    <div className="stagger-item">
                      <label className="block w-full text-center text-[10px] font-semibold text-gray-400 mb-2 uppercase tracking-wider">Numéro Wave de réception</label>
                      
                      {/* Fixed prefix visual field */}
                      <div className="relative flex items-center bg-white/5 border-b border-white/20 rounded-lg pr-2 w-[85%] max-w-[280px] mx-auto box-border overflow-hidden">
                        <div className="pl-3 pr-2 flex items-center pointer-events-none gap-1 border-r border-white/10 mr-2 py-3">
                          <Phone className="h-4 w-4 text-gray-400" />
                          <span className="text-xs font-bold text-[#84CC16]">+225</span>
                        </div>
                        <input 
                          required 
                          name="numero_wave" 
                          type="tel" 
                          value={phoneVal}
                          onChange={handlePhoneChange}
                          onFocus={handleInputFocus}
                          onBlur={handleInputBlur}
                          onKeyDown={blockInvalidNumberChars}
                          onInput={sanitizeNumberInput}
                          className="flex-1 text-center bg-transparent py-3 text-white placeholder-gray-500 focus:outline-none text-xs font-mono min-w-0" 
                          placeholder="07 00 00 00 00" 
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col w-[85%] max-w-[280px] mx-auto gap-3 box-border stagger-item relative z-10">
                    <button 
                      type="button" 
                      onClick={handlePrev} 
                      className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center border-0 text-xs box-border"
                    >
                      Retour
                    </button>
                    <button 
                      type="button"
                      onClick={handleNext}
                      onMouseMove={handleButtonMouseMove}
                      onMouseLeave={handleButtonMouseLeave}
                      className="w-full bg-[#84CC16] hover:bg-[#a3e635] text-black font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group border-0 text-xs box-border"
                    >
                      On valide <Sparkles className="h-4 w-4 shrink-0" />
                    </button>
                  </div>
                </div>

                {/* Etape 5 : Récapitulatif (Ticket Preview) */}
                <div 
                  ref={panel5Ref} 
                  className="col-start-1 row-start-1 w-full pt-12 px-3 sm:px-6 pb-6 flex flex-col justify-between h-auto will-change-transform box-border"
                  style={{ display: "none" }}
                >
                  {/* Stroke Text background */}
                  <div 
                    className="absolute bottom-6 right-6 text-[12rem] font-display font-black select-none pointer-events-none z-0 opacity-15"
                    style={{
                      WebkitTextStroke: "1px rgba(255, 255, 255, 0.1)",
                      color: "transparent",
                      lineHeight: 1
                    }}
                  >
                    05
                  </div>

                  <div className="space-y-4 flex-1 flex flex-col justify-center relative z-10">
                    <h2 className="text-xl font-display font-black text-[#84CC16] text-center uppercase tracking-tight stagger-item">Récapitulatif de la Vibe</h2>
                    
                    {/* The Ticket card */}
                    <div className="stagger-item relative border border-white/10 rounded-2xl bg-black/40 overflow-hidden flex flex-col shadow-2xl">
                      {/* Glow indicator at side */}
                      <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-[#84CC16]" />

                      <div className="p-4 space-y-3">
                        {/* Vibe Name & image preview */}
                        <div className="border-b border-white/5 pb-2 flex items-center justify-between gap-4">
                          <div>
                            <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold">L'Événement</span>
                            <h3 className="text-lg font-display font-extrabold text-white tracking-tight uppercase break-words">{recapData?.nom}</h3>
                          </div>
                          {recapData?.previewUrl && (
                            <img src={recapData.previewUrl} alt="Affiche" className="w-10 aspect-[9/16] rounded-md object-cover border border-white/10 shrink-0" />
                          )}
                        </div>

                        {/* Sessions */}
                        <div className="space-y-2 text-xs">
                          {sessions.map((session, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-3 w-3 text-[#84CC16]" />
                                <span className="text-white font-medium">
                                  {session.date_session ? new Date(session.date_session).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) : ""}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-3 w-3 text-[#06B6D4]" />
                                <span className="text-white font-medium">
                                  {session.heure_debut} - {session.heure_fin}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Lieu */}
                        <div className="text-xs">
                          <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold flex items-center gap-0.5"><MapPin className="h-2.5 w-2.5 text-[#84CC16]" /> Lieu</span>
                          <p className="text-white font-medium truncate">{recapData?.lieu}</p>
                          {recapData?.complement && (
                            <p className="text-gray-400 italic text-[10px] mt-0.5">{recapData.complement}</p>
                          )}
                        </div>

                        {/* Price & Max seats */}
                        <div className="text-xs border-t border-white/5 pt-2">
                          <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold flex items-center gap-0.5 mb-1"><Tag className="h-2.5 w-2.5 text-[#84CC16]" /> Catégories</span>
                          <div className="space-y-1">
                            {recapData?.categories?.map((c: any, i: number) => (
                              <div key={i} className="flex justify-between text-[10px]">
                                <span className="text-white">{c.nom}</span>
                                <span className="text-[#84CC16] font-bold">{c.prix === "0" ? "Gratuit" : `${c.prix} FCFA`} <span className="text-gray-500 font-normal">({c.quantite_max} pl.)</span></span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Dresscode inside Recap */}
                        {recapData?.dresscode && (
                          <div className="text-xs border-t border-white/5 pt-2 flex items-center gap-1.5">
                            <Shirt className="h-3.5 w-3.5 text-[#84CC16] shrink-0" />
                            <p className="text-gray-300 truncate">
                              <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Dresscode:</span> {recapData.dresscode}
                            </p>
                          </div>
                        )}
                        
                        {/* Wave Number */}
                        <div className="text-xs">
                          <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold flex items-center gap-0.5"><Phone className="h-2.5 w-2.5 text-[#84CC16]" /> Wave de Réception</span>
                          <p className="text-gray-300 font-mono font-medium">{recapData?.wave}</p>
                        </div>
                      </div>

                      {/* Ticket Tear-off dashed divider */}
                      <div className="relative border-t border-dashed border-white/20 my-1 mx-2 flex justify-between items-center">
                        <div className="absolute -left-4 w-4 h-4 bg-[#080711] border border-white/5 rounded-full z-10" />
                        <div className="absolute -right-4 w-4 h-4 bg-[#080711] border border-white/5 rounded-full z-10" />
                      </div>

                      {/* Tear-off section */}
                      <div className="p-3 bg-white/5 text-center text-[10px] text-gray-400 flex flex-col justify-center items-center">
                        <span className="uppercase tracking-widest font-bold text-gray-500 mb-1 flex items-center gap-0.5"><Flame className="h-2.5 w-2.5 text-[#84CC16]" /> Le Mood</span>
                        <p className="italic text-gray-300 text-center max-w-[200px] truncate">
                          {recapData?.desc || "Zéro friction. Que de la vibe."}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col sm:flex-row w-full gap-2 box-border stagger-item relative z-10">
                    <button 
                      type="button" 
                      onClick={handlePrev} 
                      className="w-full sm:w-1/3 bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center border-0 text-xs box-border"
                    >
                      Retour
                    </button>
                    <button 
                      disabled={loading} 
                      type="submit" 
                      onMouseMove={handleButtonMouseMove}
                      onMouseLeave={handleButtonMouseLeave}
                      className="w-full sm:flex-1 bg-[#84CC16] hover:bg-[#a3e635] text-black font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group border-0 text-xs box-border disabled:opacity-50"
                    >
                      {loading ? "Lancement..." : "Envoie la Vibe"} <Zap className="h-4 w-4 text-black shrink-0" />
                    </button>
                  </div>
                </div>

              </div>
            </form>
          ) : (
            <div className="glass rounded-3xl p-8 space-y-8 text-center border-l-4 border-l-[#84CC16] success-animate flex-1 flex flex-col justify-center">
              <div className="w-20 h-20 bg-[#84CC16]/10 rounded-full flex items-center justify-center mx-auto mb-6 success-animate shadow-[0_0_20px_rgba(132,204,22,0.2)]">
                <CheckCircle2 className="h-10 w-10 text-[#84CC16]" />
              </div>
              <h2 className="text-3xl font-display font-black uppercase text-white tracking-tight success-animate">Vibe Lancée !</h2>
              <p className="text-gray-400 text-sm success-animate">Conserve ces liens uniques pour gérer ton événement sans création de compte classique.</p>
              
              <div className="space-y-4 text-left success-animate">
                {[
                  { label: "Lien Public (Billetterie)", value: links?.public, type: "public", color: "text-[#84CC16]" },
                  { label: "Lien Admin (Dashboard)", value: links?.admin, type: "admin", color: "text-white" },
                  { label: "Lien Portier (Scanner)", value: links?.portier, type: "portier", color: "text-[#F43F5E]" }
                ].map((link, i) => (
                  <div key={i} className="bg-black/60 p-4 rounded-xl border border-white/5 flex items-center justify-between group hover:border-[#84CC16]/30 transition-colors">
                    <div className="overflow-hidden pr-4">
                      <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${link.color}`}>{link.label}</p>
                      <p className="text-gray-300 font-mono text-sm truncate">{link.value}</p>
                    </div>
                    <button 
                      onClick={() => copyToClipboard(link.value || "", link.type)}
                      className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors shrink-0 border-0"
                      title="Copier le lien"
                    >
                      {copied === link.type ? <CheckCircle2 className="h-5 w-5 text-[#84CC16]" /> : <Copy className="h-5 w-5 text-white" />}
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-6 success-animate space-y-3">
                <button 
                  type="button"
                  onClick={() => setShowShareModal(true)}
                  className="w-full bg-[#84CC16] text-black hover:bg-[#a3e635] font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 border-0 text-sm shadow-[0_0_15px_rgba(132,204,22,0.3)]"
                >
                  <Sparkles className="h-5 w-5" /> Partager l'événement
                </button>
                <button 
                  onClick={() => router.push(new URL(links?.admin || "").pathname)}
                  className="w-full bg-white text-black hover:bg-gray-200 font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 border-0 text-sm"
                >
                  Aller au Dashboard
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Error Modal */}
      {errorMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={() => setErrorMsg(null)} />
          <div className="relative w-full max-w-sm rounded-[30px] p-6 space-y-4 shadow-2xl z-10 border border-white/20 text-center" style={{ background: "rgba(0, 0, 0, 0.8)", backdropFilter: "blur(20px)" }}>
            <AlertCircle className="h-10 w-10 text-[#F43F5E] mx-auto" />
            <h3 className="text-sm font-black uppercase tracking-widest text-white">
              Oups !
            </h3>
            <p className="text-xs text-gray-400">{errorMsg}</p>
            <button 
              onClick={() => setErrorMsg(null)}
              className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition-all border-0 mt-2"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={() => setShowShareModal(false)} />
          <div className="relative w-full max-w-sm rounded-[30px] p-6 space-y-6 shadow-2xl z-10 border border-white/20" style={{ background: "rgba(255, 255, 255, 0.05)", backdropFilter: "blur(20px)" }}>
            <h3 className="text-sm font-black uppercase tracking-widest text-white border-b border-white/10 pb-3 flex items-center justify-center gap-2">
              <Share2 className="h-5 w-5 text-[#84CC16]" /> Partager l'événement
            </h3>
            
            <div className="space-y-3">
              <a 
                href={`whatsapp://send?text=${encodeURIComponent(`Viens à ${recapData?.nom || 'mon événement'} ! Prends ton ticket ici: ${links?.public}`)}`}
                className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-xs"
              >
                <MessageCircle className="h-4 w-4" /> Envoyer sur WhatsApp
              </a>

              <a 
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(links?.public || "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-xs"
              >
                <Facebook className="h-4 w-4" /> Partager sur Facebook
              </a>
              
              <a 
                href={`instagram://`}
                className="w-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-500 hover:opacity-90 text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-xs"
              >
                Ouvrir Instagram
              </a>

              <a 
                href={`snapchat://`}
                className="w-full bg-[#FFFC00] hover:bg-[#e6e300] text-black font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-xs"
              >
                Ouvrir Snapchat
              </a>

              <button
                onClick={() => copyToClipboard(links?.public || "", "public")}
                className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-xs mt-2"
              >
                <Copy className="h-4 w-4" /> {copied === "public" ? "Copié !" : "Copier le lien"}
              </button>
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
    </>
  );
}
