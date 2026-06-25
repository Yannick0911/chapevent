"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { Copy, CheckCircle2, ArrowRight, Calendar, MapPin, Clock, Users, Ticket, Phone, Sparkles, Upload } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [links, setLinks] = useState<{ public: string; admin: string; portier: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (containerRef.current) {
      const q = gsap.utils.selector(containerRef);
      gsap.fromTo(
        q(".animate-item"),
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power3.out" }
      );
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      nom: formData.get("nom"),
      date: formData.get("date"),
      heure: formData.get("heure") + ":00", // Append seconds for time format
      lieu: formData.get("lieu"),
      prix: parseInt(formData.get("prix") as string, 10),
      jauge_max: parseInt(formData.get("jauge_max") as string, 10),
      description_ambiance: formData.get("description_ambiance"),
      telephone_organisateur: formData.get("telephone_organisateur"),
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
    <main className="min-h-screen p-4 md:p-8 flex items-center justify-center relative overflow-hidden" ref={containerRef}>
      {/* Background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-[#A78BFA]/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-2xl mx-auto relative z-10">
        <div className="text-center mb-10 animate-item">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-4">
            Create the <span className="text-gradient">Vibe.</span>
          </h1>
          <p className="text-gray-400 text-lg">Lance ta billetterie flash en 30 secondes. Sans friction.</p>
        </div>

        {!success ? (
          <form ref={formRef} onSubmit={handleSubmit} className="glass rounded-3xl p-6 md:p-8 space-y-6">
            
            <div className="animate-item">
              <label className="block text-sm font-medium text-gray-300 mb-2">Nom de la Vibe</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Sparkles className="h-5 w-5 text-gray-500" />
                </div>
                <input required name="nom" type="text" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="Ex: Neon Nights, Afro Chill..." />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-item">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Date</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-5 w-5 text-gray-500" />
                  </div>
                  <input required name="date" type="date" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all [color-scheme:dark]" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Heure</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Clock className="h-5 w-5 text-gray-500" />
                  </div>
                  <input required name="heure" type="time" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all [color-scheme:dark]" />
                </div>
              </div>
            </div>

            <div className="animate-item">
              <label className="block text-sm font-medium text-gray-300 mb-2">Lieu</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-500" />
                </div>
                <input required name="lieu" type="text" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="Secret spot, Club X..." />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-item">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Prix du ticket (FCFA)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Ticket className="h-5 w-5 text-gray-500" />
                  </div>
                  <input required name="prix" type="number" min="0" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="5000" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Jauge maximale</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Users className="h-5 w-5 text-gray-500" />
                  </div>
                  <input required name="jauge_max" type="number" min="1" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="100" />
                </div>
              </div>
            </div>

            <div className="animate-item">
              <label className="block text-sm font-medium text-gray-300 mb-2">Numéro de réception des fonds (Mobile Money)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-500" />
                </div>
                <input required name="telephone_organisateur" type="tel" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="07 XX XX XX XX" />
              </div>
            </div>

            <div className="animate-item">
              <label className="block text-sm font-medium text-gray-300 mb-2">Ambiance (Optionnel)</label>
              <textarea name="description_ambiance" rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none" placeholder="Décris le mood..."></textarea>
            </div>

            <div className="animate-item">
              <label className="block text-sm font-medium text-gray-300 mb-2">Affiche de l'événement</label>
              <div className="w-full border-2 border-dashed border-white/20 rounded-xl p-6 text-center hover:border-primary/50 transition-colors cursor-pointer bg-white/5">
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-400">Clique ou glisse une image ici</p>
              </div>
            </div>

            <div className="pt-4 animate-item">
              <button disabled={loading} type="submit" className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group disabled:opacity-50">
                {loading ? "Création en cours..." : "Générer les accès"}
                {!loading && <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />}
              </button>
            </div>
            
          </form>
        ) : (
          <div className="glass rounded-3xl p-8 space-y-8 text-center border-primary/30 success-animate">
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 success-animate">
              <CheckCircle2 className="h-10 w-10 text-primary" />
            </div>
            <h2 className="text-3xl font-display font-bold success-animate">Vibe Créée !</h2>
            <p className="text-gray-400 success-animate">Conserve ces liens precieusement. Ils sont uniques et te donnent un accès direct sans mot de passe.</p>
            
            <div className="space-y-4 text-left success-animate">
              {[
                { label: "Lien Public (Billetterie)", value: links?.public, type: "public", color: "text-green-400" },
                { label: "Lien Admin (Dashboard)", value: links?.admin, type: "admin", color: "text-primary" },
                { label: "Lien Portier (Scanner)", value: links?.portier, type: "portier", color: "text-blue-400" }
              ].map((link, i) => (
                <div key={i} className="bg-black/40 p-4 rounded-xl border border-white/5 flex items-center justify-between group hover:border-white/20 transition-colors">
                  <div className="overflow-hidden pr-4">
                    <p className={`text-sm font-semibold mb-1 ${link.color}`}>{link.label}</p>
                    <p className="text-gray-300 font-mono text-sm truncate">{link.value}</p>
                  </div>
                  <button 
                    onClick={() => copyToClipboard(link.value || "", link.type)}
                    className="p-3 bg-white/10 rounded-lg hover:bg-white/20 transition-colors shrink-0"
                    title="Copier le lien"
                  >
                    {copied === link.type ? <CheckCircle2 className="h-5 w-5 text-green-400" /> : <Copy className="h-5 w-5 text-white" />}
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-6 success-animate">
              <button 
                onClick={() => router.push(new URL(links?.admin || "").pathname)}
                className="w-full bg-white text-black hover:bg-gray-200 font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                Aller au Dashboard
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
