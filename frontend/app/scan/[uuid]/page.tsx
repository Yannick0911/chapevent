"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Html5QrcodeScanner } from "html5-qrcode";
import { ShieldCheck, AlertCircle, ScanLine } from "lucide-react";

/**
 * Composant `ScanPage` : Interface pour le portier/contrôleur.
 * Accessible via un token spécifique (uuid).
 * Utilise la librairie `html5-qrcode` pour lire les QR Codes depuis la caméra de l'appareil.
 * Interroge l'API pour valider ou rejeter l'accès.
 */
export default function ScanPage() {
  const params = useParams();
  const uuid = params.uuid as string;
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  /**
   * Initialisation du scanner au montage du composant.
   * Gère la capture vidéo, le décodage du QR code et l'envoi de la requête POST
   * pour consommer le ticket sur le backend.
   */
  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );

    scanner.render((decodedText) => {
      scanner.clear();
      fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/events/scan/${decodedText}`, {
        method: "POST",
        headers: {
          "authorization": uuid
        }
      })
      .then(res => res.json().then(data => ({status: res.status, body: data})))
      .then(({status, body}) => {
        if (status === 200) {
          setMessage({type: 'success', text: `Valide: ${body.ticket.prenom} ${body.ticket.nom}`});
        } else {
          setMessage({type: 'error', text: `Erreur: ${body.detail || "Ticket invalide"}`});
        }
      })
      .catch(() => setMessage({type: 'error', text: "Erreur réseau"}));
    }, () => {});

    return () => {
      scanner.clear().catch(console.error);
    };
  }, [uuid]);

  return (
    <div className="min-h-screen bg-[#080711] text-white flex flex-col items-center p-6 justify-center">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <ScanLine className="h-12 w-12 text-[#84CC16] mx-auto mb-2" />
          <h1 className="text-2xl font-black uppercase tracking-widest text-white">Scanner VIP</h1>
        </div>
        
        {!message ? (
          <div className="bg-white p-2 rounded-2xl overflow-hidden shadow-[0_0_20px_rgba(132,204,22,0.2)]">
             <div id="reader" className="w-full text-black"></div>
          </div>
        ) : (
          <div className={`p-6 rounded-2xl border ${message.type === 'success' ? 'border-[#84CC16] bg-[#84CC16]/10' : 'border-[#F43F5E] bg-[#F43F5E]/10'} text-center`}>
            {message.type === 'success' ? (
              <ShieldCheck className="h-16 w-16 text-[#84CC16] mx-auto mb-4" />
            ) : (
              <AlertCircle className="h-16 w-16 text-[#F43F5E] mx-auto mb-4" />
            )}
            <p className="text-xl font-bold mb-6">{message.text}</p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full bg-white text-black font-bold py-3 rounded-xl uppercase tracking-wider"
            >
              Scanner un autre
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
