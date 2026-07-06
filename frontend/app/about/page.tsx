"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, PlayCircle, Zap, Rocket, Smartphone, QrCode, CheckCircle, ShieldCheck, Activity, MessageSquare, Instagram, Twitter, Facebook, HelpCircle } from "lucide-react";

const AnimatedCounter = ({ end, duration = 2000, suffix = "" }: { end: number, duration?: number, suffix?: string }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setIsVisible(true);
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    let start = 0;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.ceil(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [end, duration, isVisible]);

  return <span ref={ref}>{count}{suffix}</span>;
};

export default function AboutPage() {
  const bg1Ref = useRef<HTMLDivElement>(null);
  const bg2Ref = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      if (bg1Ref.current) bg1Ref.current.style.transform = `translateY(${scrolled * 0.4}px)`;
      if (bg2Ref.current) bg2Ref.current.style.transform = `translateY(-${scrolled * 0.3}px)`;
      if (heroRef.current) {
        heroRef.current.style.transform = `translateY(${scrolled * 0.25}px)`;
        heroRef.current.style.opacity = Math.max(1 - scrolled / 350, 0).toString();
      }
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const glassStyle = {
    background: "rgba(0, 0, 0, 0.45)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.1)"
  };

  return (
    <div className="max-w-md mx-auto min-h-[100dvh] relative bg-[#080711] text-white p-6 pb-24 overflow-x-hidden">
      {/* Backgrounds avec Refs pour le parallaxe */}
      <div ref={bg1Ref} className="fixed top-[-10%] left-[-10%] w-[45%] h-[45%] bg-[#84CC16]/10 rounded-full blur-[140px] pointer-events-none will-change-transform" />
      <div ref={bg2Ref} className="fixed bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-[#F43F5E]/10 rounded-full blur-[120px] pointer-events-none will-change-transform" />

      <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 text-sm font-medium relative z-10">
        <ArrowLeft className="h-4 w-4" /> Retour à l'accueil
      </Link>

      {/* Hero avec Ref pour le parallaxe et le fade out */}
      <div ref={heroRef} className="text-center mb-10 relative z-10 will-change-transform">
        <h1 className="text-4xl font-display font-black uppercase tracking-tight leading-tight">
          L'Événementiel <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-[#84CC16] to-[#F43F5E]">Sans Friction</span>
        </h1>
        <p className="text-[#84CC16] text-xs mt-3 uppercase tracking-widest font-bold">Pensé et développé à Abidjan</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-10 relative z-10">
        <div style={glassStyle} className="rounded-2xl p-4 text-center">
          <div className="text-2xl font-black text-[#84CC16] mb-1">
            <AnimatedCounter end={60} suffix="s" />
          </div>
          <div className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Création</div>
        </div>
        <div style={glassStyle} className="rounded-2xl p-4 text-center">
          <div className="text-2xl font-black text-[#06B6D4] mb-1">
            <AnimatedCounter end={100} suffix="%" />
          </div>
          <div className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Digital</div>
        </div>
        <div style={glassStyle} className="rounded-2xl p-4 text-center">
          <div className="text-2xl font-black text-[#F43F5E] mb-1">
            <AnimatedCounter end={0} />
          </div>
          <div className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Friction</div>
        </div>
      </div>

      <div style={glassStyle} className="rounded-3xl p-8 mb-12 relative z-10 flex flex-col items-center justify-center text-center border-dashed border-[#84CC16]/50 aspect-[9/16] w-[75%] max-w-[280px] mx-auto shadow-[0_0_30px_rgba(132,204,22,0.15)]">
        <PlayCircle className="h-12 w-12 text-[#84CC16] mb-3 opacity-80" />
        <h2 className="text-lg font-display font-bold uppercase text-white mb-1">Découvrir ChapEvent</h2>
        <p className="text-xs text-gray-400">Vidéo de présentation en cours de montage</p>
      </div>

      <div style={glassStyle} className="rounded-3xl p-6 mb-10 relative z-10 sticky top-4 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4">
          <Rocket className="h-5 w-5 text-[#F43F5E]" />
          <h2 className="text-lg font-display font-bold uppercase">Notre Vision</h2>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed mb-4">
          La réalité locale exige des solutions locales. Fini les applications lourdes à télécharger, les inscriptions obligatoires et les mots de passe oubliés. ChapEvent est une billetterie flash qui s'intègre naturellement dans vos habitudes.
        </p>
      </div>

      <h2 className="text-2xl font-display font-black uppercase text-center my-10 text-white relative z-10">Tutoriel Détaillé</h2>

      <div className="relative z-10 space-y-10">
        <div style={glassStyle} className="rounded-3xl p-6 border-l-4 border-l-[#84CC16] sticky top-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
            <div className="p-2 bg-[#84CC16]/10 rounded-xl"><Activity className="h-5 w-5 text-[#84CC16]" /></div>
            <h3 className="text-md font-bold uppercase text-white">L'Organisateur</h3>
          </div>
          <div className="space-y-6">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2"><span className="text-[#84CC16]">01.</span> Création Flash</h4>
              <p className="text-xs text-gray-400 leading-relaxed">Remplissez les informations de base, définissez vos catégories de billets avec leurs tarifs, et uploadez votre affiche. La validation prend moins d'une minute.</p>
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2"><span className="text-[#84CC16]">02.</span> Les Liens Magiques</h4>
              <p className="text-xs text-gray-400 leading-relaxed">Dès la validation, le système génère trois liens cryptés. Le lien Public, le lien Admin pour votre suivi, et le lien Portier pour la sécurité.</p>
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2"><span className="text-[#84CC16]">03.</span> Monitoring Live</h4>
              <p className="text-xs text-gray-400 leading-relaxed">Suivez les ventes en temps réel, consultez la jauge restante et analysez les revenus. Exportez la liste des invités à tout moment.</p>
            </div>
          </div>
        </div>

        <div style={glassStyle} className="rounded-3xl p-6 border-l-4 border-l-[#06B6D4] sticky top-12 shadow-2xl">
          <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
            <div className="p-2 bg-[#06B6D4]/10 rounded-xl"><Smartphone className="h-5 w-5 text-[#06B6D4]" /></div>
            <h3 className="text-md font-bold uppercase text-white">L'Invité</h3>
          </div>
          <div className="space-y-6">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2"><span className="text-[#06B6D4]">01.</span> Réservation Express</h4>
              <p className="text-xs text-gray-400 leading-relaxed">Cliquez sur le lien public. Choisissez votre type de billet et indiquez votre nom et numéro.</p>
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2"><span className="text-[#06B6D4]">02.</span> Paiement Local</h4>
              <p className="text-xs text-gray-400 leading-relaxed">Réglez de manière fluide et sécurisée via les solutions Mobile Money locales.</p>
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2"><span className="text-[#06B6D4]">03.</span> Réception WhatsApp</h4>
              <p className="text-xs text-gray-400 leading-relaxed">Votre billet et son QR Code unique arrivent instantanément sur votre WhatsApp.</p>
            </div>
          </div>
        </div>

        <div style={glassStyle} className="rounded-3xl p-6 border-l-4 border-l-[#F43F5E] sticky top-16 shadow-2xl mb-10">
          <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
            <div className="p-2 bg-[#F43F5E]/10 rounded-xl"><ShieldCheck className="h-5 w-5 text-[#F43F5E]" /></div>
            <h3 className="text-md font-bold uppercase text-white">Le Portier</h3>
          </div>
          <div className="space-y-6">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2"><span className="text-[#F43F5E]">01.</span> Accès Sans Appli</h4>
              <p className="text-xs text-gray-400 leading-relaxed">Ouvrez le lien Portier sur le navigateur de votre smartphone. Le système utilise directement votre appareil photo.</p>
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2"><span className="text-[#F43F5E]">02.</span> Scan & Validation</h4>
              <p className="text-xs text-gray-400 leading-relaxed">Le scan indique immédiatement si le billet est valide ou déjà consommé.</p>
            </div>
          </div>
        </div>
      </div>

      <div style={glassStyle} className="rounded-3xl p-6 mb-10 relative z-10 sticky top-4 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-6">
          <HelpCircle className="h-5 w-5 text-white" />
          <h2 className="text-lg font-display font-bold uppercase">Questions Fréquentes</h2>
        </div>
        <div className="space-y-5">
          <div>
            <h3 className="text-sm font-bold text-[#84CC16] mb-1">Faut-il créer un compte ?</h3>
            <p className="text-xs text-gray-400 leading-relaxed">Absolument pas. L'expérience est conçue pour être sans friction pour tout le monde.</p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#84CC16] mb-1">Comment retrouver mon billet ?</h3>
            <p className="text-xs text-gray-400 leading-relaxed">Votre billet vous est envoyé sur WhatsApp. Si vous perdez la discussion, utilisez l'outil de récupération sur la page d'accueil avec votre numéro.</p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#84CC16] mb-1">Les paiements sont-ils sécurisés ?</h3>
            <p className="text-xs text-gray-400 leading-relaxed">Oui, toutes les transactions sont traitées par des agrégateurs certifiés. ChapEvent ne stocke aucune donnée bancaire.</p>
          </div>
        </div>
      </div>

      <div style={glassStyle} className="rounded-3xl p-6 mb-10 relative z-10 sticky top-8 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-6">
          <MessageSquare className="h-5 w-5 text-white" />
          <h2 className="text-lg font-display font-bold uppercase">Livre d'Or</h2>
        </div>
        <div className="space-y-4">
          <div className="bg-white/5 p-4 rounded-xl">
            <p className="text-xs text-gray-300 italic mb-2">"La billetterie la plus rapide que j'ai utilisée. En 2 clics j'avais mon ticket sur WhatsApp."</p>
            <p className="text-[10px] text-[#84CC16] font-bold uppercase tracking-wider">— Marc, Participant</p>
          </div>
          <div className="bg-white/5 p-4 rounded-xl">
            <p className="text-xs text-gray-300 italic mb-2">"Créer un événement et suivre ses ventes sans se prendre la tête, un vrai soulagement pour nos soirées."</p>
            <p className="text-[10px] text-[#06B6D4] font-bold uppercase tracking-wider">— Sarah, Organisatrice</p>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-6 mb-10 relative z-10">
        <a href="#" className="p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors text-white"><Instagram className="h-5 w-5" /></a>
        <a href="#" className="p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors text-white"><Twitter className="h-5 w-5" /></a>
        <a href="#" className="p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors text-white"><Facebook className="h-5 w-5" /></a>
      </div>

      <div className="text-center mt-12 relative z-10 border-t border-white/5 pt-8">
        <p className="text-[10px] text-gray-600 mb-4 px-4 leading-relaxed text-justify">
          L'utilisation de la plateforme implique l'acceptation de nos conditions. Afin de maintenir l'infrastructure technique, de garantir la sécurité des transactions et de rémunérer le développement indépendant, une commission transparente est appliquée sur le volume des ventes ou intégrée aux frais de transaction.
        </p>
        <p className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">
          © {new Date().getFullYear()} ChapEvent Abidjan.
        </p>
      </div>
    </div>
  );
}
