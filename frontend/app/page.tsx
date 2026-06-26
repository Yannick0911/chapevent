"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { Copy, CheckCircle2, ArrowRight, Phone, Upload } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const splashRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);

  // References to the 4 panels
  const panel1Ref = useRef<HTMLDivElement>(null);
  const panel2Ref = useRef<HTMLDivElement>(null);
  const panel3Ref = useRef<HTMLDivElement>(null);
  const panel4Ref = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [links, setLinks] = useState<{ public: string; admin: string; portier: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  
  const [step, setStep] = useState(1);
  const [showSplash, setShowSplash] = useState(true);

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

  const getPanels = () => [panel1Ref.current, panel2Ref.current, panel3Ref.current, panel4Ref.current];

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
      duration: 0.5,
      ease: "power2.inOut",
      onComplete: () => {
        gsap.set(currentPanel, { display: "none" });
      }
    });

    // Slide in target panel
    gsap.to(targetPanel, {
      xPercent: 0,
      duration: 0.5,
      ease: "power2.inOut"
    });
  };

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
    return isValid;
  };

  const validateStep3 = () => {
    const inputs = formRef.current?.querySelectorAll(".step-3-input");
    let isValid = true;
    inputs?.forEach((input) => {
      if (input instanceof HTMLInputElement) {
        if (!input.checkValidity()) {
          input.reportValidity();
          isValid = false;
        }
      }
    });
    return isValid;
  };

  const handleNext = () => {
    let isValid = false;
    if (step === 1) isValid = validateStep1();
    else if (step === 2) isValid = validateStep2();
    else if (step === 3) isValid = validateStep3();
    else if (step === 4) isValid = true; // Submit handles step 4 validation

    if (isValid && step < 4) {
      const nextStep = step + 1;
      animateTransition(step, nextStep);
      setStep(nextStep);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      const prevStep = step - 1;
      animateTransition(step, prevStep);
      setStep(prevStep);
    }
  };

  const setLieuValue = (val: string) => {
    const input = formRef.current?.querySelector('input[name="lieu"]') as HTMLInputElement;
    if (input) {
      input.value = val;
    }
  };

  const setPriceValue = (val: number) => {
    const input = formRef.current?.querySelector('input[name="prix"]') as HTMLInputElement;
    if (input) {
      input.value = val.toString();
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 4) {
      handleNext();
      return;
    }

    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const waveNum = formData.get("numero_wave") as string;
    const data = {
      nom: formData.get("nom"),
      date: formData.get("date"),
      heure: formData.get("heure") + ":00", // Append seconds for time format
      lieu: formData.get("lieu"),
      prix: parseInt(formData.get("prix") as string, 10),
      jauge_max: parseInt(formData.get("jauge_max") as string, 10),
      description_ambiance: formData.get("description_ambiance"),
      telephone_organisateur: waveNum,
      numero_wave: waveNum,
    };

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${API_URL}/events/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Erreur lors de la création de l'événement");

      const result = await res.json();
      
      const baseUrl = window.location.origin;
      setLinks({
        public: `${baseUrl}/e/${result.token_public}`,
        admin: `${baseUrl}/admin/${result.token_admin}`,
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
      alert("Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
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

      <main className="min-h-screen p-4 md:p-8 flex items-center justify-center relative overflow-hidden bg-[#080711]" ref={containerRef}>
        {/* Glow backgrounds */}
        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-[#84CC16]/5 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-[#F43F5E]/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="w-full max-w-lg mx-auto relative z-10">
          <div className="text-center mb-8 animate-item">
            <h1 className="text-4xl md:text-5xl font-display font-black tracking-tight mb-2 uppercase text-white">
              Chap<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#84CC16] to-[#F43F5E]">Event</span>
            </h1>
            <p className="text-gray-400 text-sm tracking-wide">La billetterie flash sans friction d'Abidjan.</p>
          </div>

          {!success ? (
            <form ref={formRef} onSubmit={handleSubmit} className="glass rounded-3xl overflow-hidden relative min-h-[640px] flex flex-col border border-white/5 animate-item">
              
              {/* Instagram-style story indicator at the top */}
              <div className="absolute top-6 left-6 right-6 z-20 flex gap-2">
                {[1, 2, 3, 4].map((s) => (
                  <div key={s} className="h-1 flex-1 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className={`h-full bg-gradient-to-r from-[#84CC16] to-[#a3e635] transition-all duration-300 ${
                        s <= step ? 'w-full' : 'w-0'
                      }`}
                    />
                  </div>
                ))}
              </div>

              {/* Steps panels container */}
              <div className="relative flex-1 min-h-[580px]">
                
                {/* Etape 1 : Le Hook */}
                <div 
                  ref={panel1Ref} 
                  className="absolute inset-0 pt-16 px-6 pb-6 flex flex-col justify-between"
                  style={{ display: "flex" }}
                >
                  <div className="flex flex-col items-center justify-center flex-1 py-10">
                    <h2 className="text-2xl md:text-3xl font-display font-black text-[#84CC16] mb-6 text-center uppercase tracking-tight">C'est quoi le nom de la Vibe ?</h2>
                    <input 
                      required 
                      name="nom" 
                      type="text" 
                      autoFocus
                      className="w-full bg-transparent border-b-2 border-white/20 text-3xl md:text-4xl font-display font-bold py-4 text-center focus:outline-none focus:border-[#84CC16] text-white placeholder-white/5 uppercase transition-all tracking-tighter" 
                      placeholder="EX: NEON NIGHTS" 
                    />
                  </div>

                  <div className="pt-4">
                    <button 
                      type="button"
                      onClick={handleNext}
                      className="w-full bg-[#84CC16] hover:bg-[#a3e635] text-black font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group shadow-[0_0_20px_rgba(132,204,22,0.3)] hover:shadow-[0_0_25px_rgba(132,204,22,0.5)] border-0"
                    >
                      On valide 🚀
                    </button>
                  </div>
                </div>

                {/* Etape 2 : Le Spot & Timing */}
                <div 
                  ref={panel2Ref} 
                  className="absolute inset-0 pt-16 px-6 pb-6 flex flex-col justify-between"
                  style={{ display: "none" }}
                >
                  <div className="space-y-6 flex-1 flex flex-col justify-center">
                    <h2 className="text-2xl md:text-3xl font-display font-black text-[#84CC16] text-center uppercase tracking-tight">Le Spot & Timing</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Date</label>
                        <input required name="date" type="date" className="step-2-input w-full bg-white/5 border-b border-white/20 py-3 px-4 text-white focus:outline-none focus:border-[#84CC16] transition-all [color-scheme:dark] text-sm rounded-lg" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Heure</label>
                        <input required name="heure" type="time" className="step-2-input w-full bg-white/5 border-b border-white/20 py-3 px-4 text-white focus:outline-none focus:border-[#84CC16] transition-all [color-scheme:dark] text-sm rounded-lg" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Lieu de la Vibe</label>
                      <input required name="lieu" type="text" className="step-2-input w-full bg-white/5 border-b border-white/20 py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#84CC16] transition-all text-sm rounded-lg" placeholder="Ex: L'Acoustic, Zone 4..." />
                      
                      {/* Neighborhood suggestion badges */}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {["Marcory", "Cocody", "Angré", "Zone 4", "Plateau"].map((neighborhood) => (
                          <button
                            key={neighborhood}
                            type="button"
                            onClick={() => setLieuValue(neighborhood)}
                            className="text-xs bg-white/5 hover:bg-[#84CC16] hover:text-black transition-all px-3 py-1.5 rounded-full text-gray-300 font-medium"
                          >
                            {neighborhood}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button 
                      type="button" 
                      onClick={handlePrev} 
                      className="w-1/3 bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center border-0"
                    >
                      Retour
                    </button>
                    <button 
                      type="button"
                      onClick={handleNext}
                      className="flex-1 bg-[#84CC16] hover:bg-[#a3e635] text-black font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group shadow-[0_0_20px_rgba(132,204,22,0.3)] hover:shadow-[0_0_25px_rgba(132,204,22,0.5)] border-0"
                    >
                      On valide 🚀
                    </button>
                  </div>
                </div>

                {/* Etape 3 : Le Prix & Le Flex */}
                <div 
                  ref={panel3Ref} 
                  className="absolute inset-0 pt-16 px-6 pb-6 flex flex-col justify-between"
                  style={{ display: "none" }}
                >
                  <div className="space-y-6 flex-1 flex flex-col justify-center">
                    <h2 className="text-2xl md:text-3xl font-display font-black text-[#84CC16] text-center uppercase tracking-tight">Le Prix & Le Flex</h2>
                    
                    <div>
                      <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Prix du ticket (FCFA)</label>
                      <input required name="prix" type="number" min="0" className="step-3-input w-full bg-white/5 border-b border-white/20 py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#84CC16] transition-all text-sm rounded-lg" placeholder="Saisir le prix ou choisir..." />
                      
                      {/* Price suggestions */}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {[
                          { label: "Gratuit", value: 0 },
                          { label: "2 000 FCFA", value: 2000 },
                          { label: "5 000 FCFA", value: 5000 },
                          { label: "10 000 FCFA", value: 10000 }
                        ].map((price) => (
                          <button
                            key={price.label}
                            type="button"
                            onClick={() => setPriceValue(price.value)}
                            className="text-xs bg-white/5 hover:bg-[#84CC16] hover:text-black transition-all px-3 py-1.5 rounded-full text-gray-300 font-medium"
                          >
                            {price.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Jauge Maximale (Nombre de places)</label>
                      <input required name="jauge_max" type="number" min="1" className="step-3-input w-full bg-white/5 border-b border-white/20 py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#84CC16] transition-all text-sm rounded-lg" placeholder="Ex: 100, 250..." />
                    </div>
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button 
                      type="button" 
                      onClick={handlePrev} 
                      className="w-1/3 bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center border-0"
                    >
                      Retour
                    </button>
                    <button 
                      type="button"
                      onClick={handleNext}
                      className="flex-1 bg-[#84CC16] hover:bg-[#a3e635] text-black font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group shadow-[0_0_20px_rgba(132,204,22,0.3)] hover:shadow-[0_0_25px_rgba(132,204,22,0.5)] border-0"
                    >
                      On valide 🚀
                    </button>
                  </div>
                </div>

                {/* Etape 4 : L'Affiche & Organisateur */}
                <div 
                  ref={panel4Ref} 
                  className="absolute inset-0 pt-16 px-6 pb-6 flex flex-col justify-between"
                  style={{ display: "none" }}
                >
                  <div className="space-y-6 flex-1 flex flex-col justify-center">
                    <h2 className="text-2xl md:text-3xl font-display font-black text-[#84CC16] text-center uppercase tracking-tight">L'Affiche & Organisateur</h2>
                    
                    <div className="flex gap-4 items-center">
                      {/* Compact 9:16 portrait upload card */}
                      <div className="flex flex-col items-center">
                        <label className="block text-[10px] font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Affiche (9:16)</label>
                        <div className="w-[70px] aspect-[9/16] border border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center hover:border-[#84CC16] transition-colors cursor-pointer bg-white/5 relative overflow-hidden">
                          <Upload className="h-4 w-4 text-gray-400" />
                          <span className="text-[7px] text-gray-500 mt-1">Upload</span>
                        </div>
                      </div>

                      {/* Description / Mood */}
                      <div className="flex-1">
                        <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Le mood de la soirée ? 🔥</label>
                        <textarea name="description_ambiance" rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#84CC16] focus:border-transparent transition-all resize-none text-xs" placeholder="Ex: Ambiance Afro-Amapiano, Dresscode Blanc..."></textarea>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Numéro Wave de réception</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Phone className="h-4 w-4 text-gray-400" />
                        </div>
                        <input required name="numero_wave" type="tel" className="w-full bg-white/5 border-b border-white/20 py-3 pl-9 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#84CC16] transition-all text-sm rounded-lg" placeholder="07 XX XX XX XX" />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button 
                      type="button" 
                      onClick={handlePrev} 
                      className="w-1/3 bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center border-0"
                    >
                      Retour
                    </button>
                    <button 
                      disabled={loading} 
                      type="submit" 
                      className="flex-1 bg-[#84CC16] hover:bg-[#a3e635] text-black font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group shadow-[0_0_20px_rgba(132,204,22,0.3)] hover:shadow-[0_0_25px_rgba(132,204,22,0.5)] border-0 disabled:opacity-50"
                    >
                      {loading ? "Lancement..." : "Envoie la Vibe ⚡"}
                    </button>
                  </div>
                </div>

              </div>
            </form>
          ) : (
            <div className="glass rounded-3xl p-8 space-y-8 text-center border-l-4 border-l-[#84CC16] success-animate">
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

              <div className="pt-6 success-animate">
                <button 
                  onClick={() => router.push(new URL(links?.admin || "").pathname)}
                  className="w-full bg-white text-black hover:bg-gray-200 font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 border-0"
                >
                  Aller au Dashboard
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

