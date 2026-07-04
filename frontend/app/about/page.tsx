import Link from "next/link";
import { ArrowLeft, Zap, Rocket, Smartphone, QrCode, CheckCircle } from "lucide-react";

export default function AboutPage() {
  const glassStyle = {
    background: "rgba(0, 0, 0, 0.45)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.1)"
  };

  return (
    <div className="max-w-md mx-auto min-h-[100dvh] relative bg-[#080711] text-white p-6 pb-20 overflow-x-hidden">
      <div className="fixed top-[-10%] left-[-10%] w-[45%] h-[45%] bg-[#84CC16]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-[#F43F5E]/10 rounded-full blur-[120px] pointer-events-none" />

      <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 text-sm font-medium relative z-10">
        <ArrowLeft className="h-4 w-4" /> Retour à l'accueil
      </Link>

      <div className="text-center mb-10 relative z-10">
        <h1 className="text-3xl font-display font-black uppercase tracking-tight leading-tight">
          La Genèse de <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-[#84CC16] to-[#F43F5E]">ChapEvent</span>
        </h1>
        <p className="text-[#84CC16] text-xs mt-3 uppercase tracking-widest font-bold">Créé par un indépendant, pour la culture.</p>
      </div>

      <div style={glassStyle} className="rounded-3xl p-6 mb-8 relative z-10">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4">
          <Rocket className="h-5 w-5 text-[#F43F5E]" />
          <h2 className="text-lg font-display font-bold uppercase">Le Problème & La Vision</h2>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed mb-4">
          L'organisation d'événements à Abidjan est souvent freinée par des outils lourds. Création de compte obligatoire, mots de passe oubliés, téléchargement d'applications tierces, files d'attente interminables... <strong className="text-white">La friction tue l'engouement.</strong>
        </p>
        <p className="text-sm text-gray-300 leading-relaxed">
          ChapEvent a été développé de A à Z par un développeur freelance local avec une seule obsession : <span className="text-[#84CC16] font-bold">Zéro Friction</span>. Une billetterie flash, ultra-rapide, qui vit directement là où sont les gens : sur WhatsApp.
        </p>
      </div>

      <h2 className="text-xl font-display font-black uppercase text-center my-8 text-white relative z-10">Comment ça marche ?</h2>

      <div style={glassStyle} className="rounded-3xl p-6 mb-6 relative z-10 border-l-4 border-l-[#84CC16]">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#84CC16]/10 rounded-xl"><Zap className="h-5 w-5 text-[#84CC16]" /></div>
          <h3 className="text-md font-bold uppercase text-white">1. L'Organisateur</h3>
        </div>
        <ul className="space-y-4 text-xs text-gray-300">
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#84CC16] shrink-0 mt-0.5"/> <span><strong>Création en 2 min :</strong> Remplis le formulaire, définis tes tarifs et ton affiche.</span></li>
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#84CC16] shrink-0 mt-0.5"/> <span><strong>Les Liens Magiques :</strong> Tu reçois 3 liens uniques (Public, Admin, Portier). Aucun compte à créer.</span></li>
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#84CC16] shrink-0 mt-0.5"/> <span><strong>Dashboard Live :</strong> Suis tes ventes et gère ton événement en temps réel.</span></li>
        </ul>
      </div>

      <div style={glassStyle} className="rounded-3xl p-6 mb-6 relative z-10 border-l-4 border-l-[#06B6D4]">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#06B6D4]/10 rounded-xl"><Smartphone className="h-5 w-5 text-[#06B6D4]" /></div>
          <h3 className="text-md font-bold uppercase text-white">2. L'Invité</h3>
        </div>
        <ul className="space-y-4 text-xs text-gray-300">
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#06B6D4] shrink-0 mt-0.5"/> <span><strong>Achat Flash :</strong> Clique sur le lien public, choisis ton billet, tape ton numéro.</span></li>
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#06B6D4] shrink-0 mt-0.5"/> <span><strong>Paiement Mobile :</strong> Paie instantanément et en toute sécurité via Mobile Money.</span></li>
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#06B6D4] shrink-0 mt-0.5"/> <span><strong>Livraison WhatsApp :</strong> Ton QR Code atterrit directement dans ton WhatsApp. Impossible de le perdre.</span></li>
        </ul>
      </div>

      <div style={glassStyle} className="rounded-3xl p-6 mb-6 relative z-10 border-l-4 border-l-[#F43F5E]">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#F43F5E]/10 rounded-xl"><QrCode className="h-5 w-5 text-[#F43F5E]" /></div>
          <h3 className="text-md font-bold uppercase text-white">3. Le Portier (Sécurité)</h3>
        </div>
        <ul className="space-y-4 text-xs text-gray-300">
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#F43F5E] shrink-0 mt-0.5"/> <span><strong>Scanner Web :</strong> Ouvre le lien Portier sur n'importe quel téléphone. Pas d'application à installer.</span></li>
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#F43F5E] shrink-0 mt-0.5"/> <span><strong>Anti-Fraude :</strong> Le scan est instantané et bloque automatiquement les faux billets ou les doublons.</span></li>
        </ul>
      </div>

      <div className="text-center mt-12 relative z-10">
        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">© {new Date().getFullYear()} ChapEvent.</p>
        <p className="text-[10px] text-gray-600 mt-1">Conçu avec passion à Abidjan.</p>
      </div>
    </div>
  );
}
