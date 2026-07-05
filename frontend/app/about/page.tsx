import Link from "next/link";
import { ArrowLeft, Zap, Rocket, Smartphone, QrCode, CheckCircle, ShieldCheck, Activity } from "lucide-react";

export default function AboutPage() {
  const glassStyle = {
    background: "rgba(0, 0, 0, 0.45)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.1)"
  };

  return (
    <div className="max-w-md mx-auto min-h-[100dvh] relative bg-[#080711] text-white p-6 pb-24 overflow-x-hidden">
      <div className="fixed top-[-10%] left-[-10%] w-[45%] h-[45%] bg-[#84CC16]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-[#F43F5E]/10 rounded-full blur-[120px] pointer-events-none" />

      <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 text-sm font-medium relative z-10">
        <ArrowLeft className="h-4 w-4" /> Retour à l'accueil
      </Link>

      <div className="text-center mb-10 relative z-10">
        <h1 className="text-4xl font-display font-black uppercase tracking-tight leading-tight">
          La Fin de la <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-[#84CC16] to-[#F43F5E]">Friction.</span>
        </h1>
        <p className="text-[#84CC16] text-xs mt-3 uppercase tracking-widest font-bold">L'ingénierie au service de l'événementiel</p>
      </div>

      <div style={glassStyle} className="rounded-3xl p-6 mb-8 relative z-10">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4">
          <Rocket className="h-5 w-5 text-[#F43F5E]" />
          <h2 className="text-lg font-display font-bold uppercase">Le Constat</h2>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed mb-4">
          L'industrie de la billetterie est malade. Le parcours d'achat classique exige de télécharger des applications lourdes, de créer des comptes inutiles, de mémoriser des mots de passe complexes et d'attendre des emails de confirmation qui finissent souvent dans les spams. <strong className="text-white">Chaque étape supplémentaire est une vente perdue.</strong>
        </p>
        <p className="text-sm text-gray-300 leading-relaxed">
          ChapEvent a été forgé de toutes pièces à Abidjan par un développeur indépendant avec une conviction radicale : la technologie doit s'effacer au profit de l'expérience. Nous avons supprimé 100% des frictions habituelles pour créer un micro-SaaS d'une fluidité absolue.
        </p>
      </div>

      <h2 className="text-2xl font-display font-black uppercase text-center my-10 text-white relative z-10">L'Écosystème Parfait</h2>

      <div style={glassStyle} className="rounded-3xl p-6 mb-6 relative z-10 border-l-4 border-l-[#84CC16]">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#84CC16]/10 rounded-xl"><Activity className="h-5 w-5 text-[#84CC16]" /></div>
          <h3 className="text-md font-bold uppercase text-white">1. Le Contrôle : Organisateur</h3>
        </div>
        <p className="text-xs text-gray-400 mb-4 leading-relaxed">
          Oubliez les processus de validation qui durent des jours. Vous avez une idée de soirée ? Elle peut être en ligne dans 60 secondes.
        </p>
        <ul className="space-y-4 text-xs text-gray-300">
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#84CC16] shrink-0 mt-0.5"/> <span><strong>Architecture Sans Compte :</strong> Créez votre événement via un formulaire ultra-optimisé. Le système génère instantanément trois liens d'accès cryptés uniques (Public, Admin, Portier). Vous êtes le seul maître à bord.</span></li>
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#84CC16] shrink-0 mt-0.5"/> <span><strong>Monitoring en Temps Réel :</strong> Le lien Admin vous donne accès à un Dashboard en direct. Suivez vos revenus, consultez la jauge de remplissage par catégorie de billet, et exportez la liste de vos invités sans aucun délai.</span></li>
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#84CC16] shrink-0 mt-0.5"/> <span><strong>Encaissement Automatisé :</strong> Les fonds transitent via les agrégateurs locaux les plus sécurisés, garantissant une traçabilité totale de chaque transaction.</span></li>
        </ul>
      </div>

      <div style={glassStyle} className="rounded-3xl p-6 mb-6 relative z-10 border-l-4 border-l-[#06B6D4]">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#06B6D4]/10 rounded-xl"><Smartphone className="h-5 w-5 text-[#06B6D4]" /></div>
          <h3 className="text-md font-bold uppercase text-white">2. La Vitesse : L'Invité</h3>
        </div>
        <p className="text-xs text-gray-400 mb-4 leading-relaxed">
          Nous avons réduit le tunnel de conversion à son strict minimum. Un client intéressé est un client converti en moins d'une minute.
        </p>
        <ul className="space-y-4 text-xs text-gray-300">
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#06B6D4] shrink-0 mt-0.5"/> <span><strong>Achat Éclair :</strong> L'utilisateur clique sur le lien, sélectionne sa catégorie, tape son numéro et paie via Mobile Money. C'est tout. Aucun formulaire d'inscription intrusif.</span></li>
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#06B6D4] shrink-0 mt-0.5"/> <span><strong>Délivrance via WhatsApp :</strong> Fini les billets perdus. Dès le paiement validé, notre serveur autonome envoie instantanément le ticket et le QR Code haute définition directement sur le numéro WhatsApp de l'acheteur.</span></li>
        </ul>
      </div>

      <div style={glassStyle} className="rounded-3xl p-6 mb-10 relative z-10 border-l-4 border-l-[#F43F5E]">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#F43F5E]/10 rounded-xl"><ShieldCheck className="h-5 w-5 text-[#F43F5E]" /></div>
          <h3 className="text-md font-bold uppercase text-white">3. La Sécurité : Le Portier</h3>
        </div>
        <p className="text-xs text-gray-400 mb-4 leading-relaxed">
          Une file d'attente bloquée à l'entrée est le pire ennemi d'une soirée réussie. Nous avons conçu une interface de scan robuste et intraitable.
        </p>
        <ul className="space-y-4 text-xs text-gray-300">
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#F43F5E] shrink-0 mt-0.5"/> <span><strong>Zéro Installation :</strong> Le personnel de sécurité ouvre simplement le lien Portier sur n'importe quel smartphone avec appareil photo. La web-app se charge de tout.</span></li>
          <li className="flex items-start gap-3"><CheckCircle className="h-4 w-4 text-[#F43F5E] shrink-0 mt-0.5"/> <span><strong>Validation Inviolable :</strong> Chaque QR code est unique et lié cryptographiquement à la transaction. Le scan est immédiat et le système bloque à la seconde les tentatives de duplication ou les faux billets.</span></li>
        </ul>
      </div>

      {/* Footer tres discret avec la mention de la commission */}
      <div className="text-center mt-16 relative z-10 border-t border-white/5 pt-8">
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
