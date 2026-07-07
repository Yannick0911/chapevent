"use client";

import React, { useState } from "react";
import { Lock, Activity, Users, DollarSign, Database, ChevronDown, ChevronUp, Search, ShieldCheck, ShieldAlert, Loader2, Smartphone, Hash, FileDown, MousePointerClick, Radio, Image as ImageIcon } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function GodModeDashboard() {
  const [token, setToken] = useState("");
  const [isLocked, setIsLocked] = useState(true);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [expandedEvent, setExpandedEvent] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const unlockDashboard = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await fetch("http://localhost:8000/api/superadmin/metrics", {
        headers: { "x-superadmin-token": token }
      });
      if (!res.ok) throw new Error("Accès refusé. Clé incorrecte.");
      setData(await res.json());
      setIsLocked(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      doc.setFillColor(8, 7, 17);
      doc.rect(0, 0, 210, 297, 'F');
      doc.setTextColor(132, 204, 22);
      doc.setFontSize(22);
      doc.text("RAPPORT D'AUDIT FINANCIER", 14, 22);
      
      doc.setTextColor(200, 200, 200);
      doc.setFontSize(10);
      doc.text(`Date d'export : ${new Date().toLocaleString()}`, 14, 30);
      doc.text(`Chiffre d'Affaires Global : ${data.kpis.total_revenue.toLocaleString()} FCFA`, 14, 36);
      doc.text(`Commissions SaaS Nettes : ${data.kpis.total_commission.toLocaleString()} FCFA`, 14, 42);

      const tableColumn = ["Événement", "Organisateur", "CA Brut", "Commission SaaS", "Net à Reverser"];
      const tableRows = data.events.map((ev: any) => [
        ev.nom,
        ev.organisateur,
        `${ev.revenue_total.toLocaleString()} F`,
        `${ev.commission_generee.toLocaleString()} F`,
        `${ev.solde_virtuel.toLocaleString()} F`
      ]);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 50,
        theme: 'plain',
        styles: { fillColor: [20, 20, 20], textColor: [255, 255, 255] },
        headStyles: { fillColor: [132, 204, 22], textColor: [0, 0, 0], fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [30, 30, 30] }
      });

      doc.save(`audit_saas_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error("Erreur lors de la génération du PDF", err);
      alert("Erreur de génération PDF. Vérifiez la console.");
    }
  };

  const glassStyle = { background: "rgba(255, 255, 255, 0.03)", backdropFilter: "blur(12px)", border: "1px solid rgba(255, 255, 255, 0.05)" };

  if (isLocked) {
    return (
      <div className="min-h-screen bg-[#080711] flex items-center justify-center p-6 relative overflow-hidden">
        <form onSubmit={unlockDashboard} style={glassStyle} className="p-8 rounded-2xl w-full max-w-sm relative z-10 text-center animate-in fade-in zoom-in-95">
          <div className="mx-auto w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10"><Lock className="w-5 h-5 text-gray-300" /></div>
          <h1 className="text-2xl font-black text-white uppercase tracking-widest mb-6">Master Control</h1>
          <input type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Clé d'accès requise" className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#84CC16]/50 transition-colors mb-4 text-center tracking-widest" />
          {error && <p className="text-[#F43F5E] text-xs font-bold uppercase tracking-wider mb-4">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-[#84CC16] to-[#06B6D4] text-black font-black uppercase tracking-widest py-3 rounded-xl hover:opacity-90 flex justify-center items-center">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Initialiser"}
          </button>
        </form>
      </div>
    );
  }

  const { kpis, chart_data, events } = data;
  const filteredEvents = events.filter((ev: any) => ev.nom.toLowerCase().includes(searchTerm.toLowerCase()) || ev.organisateur.includes(searchTerm));

  return (
    <div className="min-h-[100dvh] bg-[#080711] text-white p-4 md:p-8 font-sans">
      <div className="max-w-[1400px] mx-auto space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter flex items-center gap-3"><Database className="w-8 h-8 text-[#84CC16]" /> DATA CENTER</h1>
            <p className="text-gray-400 text-sm tracking-widest uppercase mt-1">Audit Global & Acquisition SaaS</p>
          </div>
          <div className="flex gap-3">
            <button onClick={exportToPDF} className="px-6 py-2 bg-[#84CC16]/10 text-[#84CC16] hover:bg-[#84CC16]/20 rounded-lg text-xs font-bold uppercase tracking-wider border border-[#84CC16]/20 transition-colors flex items-center gap-2"><FileDown className="w-4 h-4" /> Exporter PDF</button>
            <button onClick={() => setIsLocked(true)} className="px-6 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg text-xs font-bold uppercase tracking-wider border border-red-500/20 transition-colors">Déconnexion</button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Volume Financier Brut", value: `${kpis.total_revenue.toLocaleString()} FCFA`, icon: Activity, color: "text-[#06B6D4]" },
            { label: "Commissions SaaS Nettes", value: `${kpis.total_commission.toLocaleString()} FCFA`, icon: DollarSign, color: "text-[#84CC16]" },
            { label: "Base de Données", value: `${kpis.total_events} Événements`, icon: Users, color: "text-orange-400" },
            { label: "Clics Prospection (SaaS)", value: kpis.total_clics_prospect, sub: "Trafic brut global", icon: MousePointerClick, color: "text-blue-400" }
          ].map((stat, i) => (
            <div key={i} style={glassStyle} className="p-6 rounded-2xl flex flex-col gap-2 relative overflow-hidden">
              <div className="flex items-center justify-between relative z-10">
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{stat.label}</p>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <p className="text-2xl md:text-3xl font-black tracking-tight relative z-10">{stat.value}</p>
              {stat.sub && <p className="text-xs text-gray-400 font-medium relative z-10">{stat.sub}</p>}
            </div>
          ))}
        </div>

        <div style={glassStyle} className="p-6 rounded-2xl h-[400px] w-full flex flex-col">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">Croissance Financière</h2>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart_data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3}/><stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/></linearGradient>
                  <linearGradient id="colorCommission" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#84CC16" stopOpacity={0.3}/><stop offset="95%" stopColor="#84CC16" stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="nom" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip contentStyle={{ backgroundColor: '#080711', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="revenu" stroke="#06B6D4" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                <Area type="monotone" dataKey="commission" stroke="#84CC16" strokeWidth={2} fillOpacity={1} fill="url(#colorCommission)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={glassStyle} className="rounded-2xl overflow-hidden flex flex-col">
          <div className="p-6 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-black/20">
            <h2 className="text-lg font-black uppercase tracking-widest flex items-center gap-2"><Search className="w-5 h-5 text-[#84CC16]" /> Inspection des Événements</h2>
            <input type="text" placeholder="Chercher un événement..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-[#84CC16]/50 w-full md:w-72" />
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[10px] text-gray-500 uppercase tracking-widest bg-white/5">
                <tr>
                  <th className="px-6 py-4">Status & Événement</th>
                  <th className="px-6 py-4">Trafic & Acquisition</th>
                  <th className="px-6 py-4">Audit Financier</th>
                  <th className="px-6 py-4 text-right">Contrôle Billetterie</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredEvents.map((ev: any) => (
                  <React.Fragment key={ev.id}>
                    <tr className={`hover:bg-white/5 transition-colors cursor-pointer ${expandedEvent === ev.id ? 'bg-white/5' : ''}`} onClick={() => setExpandedEvent(expandedEvent === ev.id ? null : ev.id)}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 mb-1">
                          {ev.scans_started ? (
                            <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-[#F43F5E] bg-[#F43F5E]/10 px-2 py-0.5 rounded animate-pulse"><Radio className="w-3 h-3"/> LIVE (Scans en cours)</span>
                          ) : (
                            <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-gray-400 bg-white/5 px-2 py-0.5 rounded">En attente</span>
                          )}
                        </div>
                        <p className="font-black text-white text-base">{ev.nom}</p>
                        <p className="text-xs text-gray-400 flex items-center gap-1"><Smartphone className="w-3 h-3"/> {ev.organisateur}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-xs text-gray-400">Clics lien public : <span className="text-white font-mono font-bold">{ev.clics_public}</span></p>
                        <p className="text-xs text-gray-400 mt-1">Taux d'achat : <span className="text-[#06B6D4] font-mono">{ev.clics_public > 0 ? Math.round((ev.tickets.length / ev.clics_public) * 100) : 0}%</span></p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-xs text-gray-400">Généré: <span className="text-white font-bold">{ev.revenue_total.toLocaleString()} F</span></p>
                        <p className="text-xs text-[#84CC16] font-bold mt-1">SaaS: +{ev.commission_generee.toLocaleString()} F</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-xs text-gray-400 mb-2">{ev.scans_count} / {ev.tickets.length} scannés</p>
                        <button className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-xs font-bold uppercase inline-flex items-center gap-2">
                          {expandedEvent === ev.id ? <><ChevronUp className="w-4 h-4"/> Fermer</> : <><ChevronDown className="w-4 h-4"/> Voir le Dossier</>}
                        </button>
                      </td>
                    </tr>
                    
                    {expandedEvent === ev.id && (
                      <tr className="bg-black/40">
                        <td colSpan={4} className="px-6 py-6 border-b border-white/5">
                          
                          {/* Section Fichiers Uploadés */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex flex-col items-center justify-center">
                              <h5 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 w-full text-center">Affiche de l'événement</h5>
                              {ev.url_affiche ? (
                                <a href={`http://localhost:8000${ev.url_affiche}`} target="_blank" rel="noreferrer"><img src={`http://localhost:8000${ev.url_affiche}`} alt="Affiche" className="h-32 object-contain rounded hover:opacity-80 transition-opacity" /></a>
                              ) : <div className="h-32 flex flex-col items-center justify-center text-gray-500"><ImageIcon className="w-8 h-8 mb-2 opacity-20"/> <span className="text-xs">Aucune affiche</span></div>}
                            </div>
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex flex-col items-center justify-center">
                              <h5 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 w-full text-center flex items-center justify-center gap-2">Document KYC {ev.kyc ? <ShieldCheck className="w-4 h-4 text-[#84CC16]" /> : <ShieldAlert className="w-4 h-4 text-[#F43F5E]" />}</h5>
                              {ev.kyc_url ? (
                                <a href={`http://localhost:8000${ev.kyc_url}`} target="_blank" rel="noreferrer"><img src={`http://localhost:8000${ev.kyc_url}`} alt="KYC" className="h-32 object-contain rounded hover:opacity-80 transition-opacity border border-white/10" /></a>
                              ) : <div className="h-32 flex flex-col items-center justify-center text-[#F43F5E]/70"><ShieldAlert className="w-8 h-8 mb-2 opacity-50"/> <span className="text-xs">KYC Manquant</span></div>}
                            </div>
                          </div>

                          <h4 className="text-xs font-black uppercase tracking-widest text-[#06B6D4] mb-4">Base de données détaillée ({ev.nom})</h4>
                          <div className="max-h-96 overflow-y-auto rounded-xl border border-white/10 bg-[#080711]">
                            <table className="w-full text-xs text-left">
                              <thead className="text-[9px] uppercase text-gray-500 bg-white/5 sticky top-0 shadow-md">
                                <tr>
                                  <th className="px-4 py-3">Réf Achat</th><th className="px-4 py-3">Client</th><th className="px-4 py-3">Réseau Social</th><th className="px-4 py-3">Ticket</th><th className="px-4 py-3">Statut Entrée</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5">
                                {ev.tickets.map((t: any) => (
                                  <tr key={t.id} className="hover:bg-white/5">
                                    <td className="px-4 py-3 font-mono text-gray-400">{t.reference}</td>
                                    <td className="px-4 py-3"><p className="font-bold text-white">{t.acheteur}</p><p className="font-mono text-gray-500 text-[10px]">{t.telephone}</p></td>
                                    <td className="px-4 py-3 text-gray-400">{t.reseau}</td>
                                    <td className="px-4 py-3"><p>{t.categorie}</p><p className="font-bold text-[#84CC16]">{t.prix} F</p></td>
                                    <td className="px-4 py-3">
                                      <span className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest ${t.statut === 'scanned' ? 'bg-[#F43F5E]/20 text-[#F43F5E] border border-[#F43F5E]/30' : t.statut === 'paid' ? 'bg-[#84CC16]/20 text-[#84CC16] border border-[#84CC16]/30' : 'bg-gray-500/20 text-gray-400'}`}>
                                        {t.statut === 'scanned' ? "À L'INTÉRIEUR" : t.statut === 'paid' ? 'VALIDE' : t.statut}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                                {ev.tickets.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500 font-medium">Aucune vente pour le moment.</td></tr>}
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
