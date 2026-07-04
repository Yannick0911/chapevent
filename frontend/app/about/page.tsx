import Link from "next/link";
import { ArrowLeft, Info, HelpCircle, Shield } from "lucide-react";

export default function AboutPage() {
  const glassStyle = {
    background: "rgba(0, 0, 0, 0.45)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.1)"
  };

  return (
    <div className="max-w-md mx-auto min-h-screen relative bg-[#080711] text-white p-6 pb-20 overflow-x-hidden">
      {/* Background glow effects */}
      <div className="fixed top-[-10%] left-[-10%] w-[45%] h-[45%] bg-[#84CC16]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-[#F43F5E]/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Navigation */}
      <Link 
        href="/"
        className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 text-sm font-medium relative z-10"
      >
        <ArrowLeft className="h-4 w-4" /> Retour à l'accueil
      </Link>

      {/* Header section */}
      <div style={glassStyle} className="rounded-3xl p-6 mb-6 space-y-4 relative overflow-hidden z-10">
        <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-[#84CC16] to-[#06B6D4]" />
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-white/5 border border-white/10">
            <Info className="h-6 w-6 text-[#84CC16]" />
          </div>
          <h1 className="text-2xl font-display font-black uppercase tracking-tight">Le Concept</h1>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed">
          <strong className="text-white">ChapEvent</strong> est un micro-SaaS conçu pour la jeunesse et la vie nocturne à Abidjan. Notre objectif est de proposer une billetterie flash avec <span className="text-[#84CC16] font-bold">zéro friction</span>. 
        </p>
        <p className="text-sm text-gray-300 leading-relaxed">
          Pas de compte à créer. Pas de mots de passe compliqués. Juste des liens magiques, un paiement ultra-rapide par Mobile Money, et un accès instantané à la vibe.
        </p>
      </div>

      {/* FAQ Section */}
      <div style={glassStyle} className="rounded-3xl p-6 mb-6 space-y-4 relative z-10">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
          <HelpCircle className="h-5 w-5 text-[#06B6D4]" />
          <h2 className="text-lg font-display font-bold uppercase">Questions Fréquentes</h2>
        </div>
        <div className="space-y-4 pt-2">
          {/* FAQ Item placeholder 1 */}
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white">Comment ça marche ?</h3>
            <p className="text-xs text-gray-400">Section en cours de rédaction...</p>
          </div>
          {/* FAQ Item placeholder 2 */}
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white">Quels sont les frais ?</h3>
            <p className="text-xs text-gray-400">Section en cours de rédaction...</p>
          </div>
        </div>
      </div>

      {/* Legal Mentions */}
      <div style={glassStyle} className="rounded-3xl p-6 space-y-4 relative z-10">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
          <Shield className="h-5 w-5 text-[#F43F5E]" />
          <h2 className="text-lg font-display font-bold uppercase">Mentions Légales</h2>
        </div>
        <div className="pt-2">
          <p className="text-xs text-gray-400 leading-relaxed">
            Conditions Générales d'Utilisation et Politique de Confidentialité à venir.
          </p>
          <p className="text-xs text-gray-500 mt-4">
            © {new Date().getFullYear()} ChapEvent. Tous droits réservés.
          </p>
        </div>
      </div>
    </div>
  );
}
