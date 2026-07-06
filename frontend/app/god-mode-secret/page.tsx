"use client";

import { useState } from "react";
import { Lock, Activity, Users, DollarSign, Calendar, ShieldCheck, ShieldAlert, Loader2 } from "lucide-react";

export default function GodModeDashboard() {
  const [token, setToken] = useState("");
  const [isLocked, setIsLocked] = useState(true);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  const unlockDashboard = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:8000/api/superadmin/metrics", {
        headers: {
          "x-superadmin-token": token
        }
      });

      if (!res.ok) throw new Error("Accès refusé. Clé incorrecte.");
      
      const dashboardData = await res.json();
      setData(dashboardData);
      setIsLocked(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const glassStyle = {
    background: "rgba(255, 255, 255, 0.03)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.05)",
  };

  if (isLocked) {
    return (
      <div className="min-h-screen bg-[#080711] flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#84CC16]/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#06B6D4]/10 rounded-full blur-[100px]" />
        
        <form onSubmit={unlockDashboard} style={glassStyle} className="p-8 rounded-2xl w-full max-w-sm relative z-10 text-center animate-in fade-in zoom-in-95 duration-500">
          <div className="mx-auto w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
            <Lock className="w-5 h-5 text-gray-300" />
          </div>
          <h1 className="text-2xl font-black text-white uppercase tracking-widest mb-6">God Mode</h1>
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Master Key"
            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-[#84CC16]/50 transition-colors mb-4 text-center tracking-widest"
          />
          {error && <p className="text-[#F43F5E] text-xs font-bold uppercase tracking-wider mb-4">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-[#84CC16] to-[#06B6D4] text-black font-black uppercase tracking-widest py-3 rounded-xl hover:opacity-90 transition-opacity flex justify-center items-center">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Déverrouiller"}
          </button>
        </form>
      </div>
    );
  }

  const { global_metrics, recent_events } = data;

  return (
    <div className="min-h-screen bg-[#080711] text-white p-6 md:p-12 font-sans relative overflow-x-hidden">
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-[#84CC16]/10 to-transparent pointer-events-none" />
      
      <div className="max-w-6xl mx-auto relative z-10">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-tighter">Monitoring Global</h1>
            <p className="text-gray-400 text-sm mt-1">Super Admin Dashboard</p>
          </div>
          <button onClick={() => setIsLocked(true)} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold uppercase tracking-wider border border-white/10 transition-colors">
            Verrouiller
          </button>
        </header>

        {/* Global Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div style={glassStyle} className="p-6 rounded-2xl flex items-center gap-4 hover:border-[#84CC16]/30 transition-colors duration-500">
            <div className="p-4 bg-[#84CC16]/10 rounded-xl"><DollarSign className="w-6 h-6 text-[#84CC16]" /></div>
            <div>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Fonds Séquestrés</p>
              <p className="text-3xl font-black tracking-tight">{global_metrics.total_funds_pending.toLocaleString()} <span className="text-lg text-[#84CC16]">FCFA</span></p>
            </div>
          </div>
          <div style={glassStyle} className="p-6 rounded-2xl flex items-center gap-4 hover:border-[#06B6D4]/30 transition-colors duration-500">
            <div className="p-4 bg-[#06B6D4]/10 rounded-xl"><Users className="w-6 h-6 text-[#06B6D4]" /></div>
            <div>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Billets Vendus</p>
              <p className="text-3xl font-black tracking-tight">{global_metrics.total_tickets_sold}</p>
            </div>
          </div>
          <div style={glassStyle} className="p-6 rounded-2xl flex items-center gap-4 hover:border-purple-500/30 transition-colors duration-500">
            <div className="p-4 bg-purple-500/10 rounded-xl"><Calendar className="w-6 h-6 text-purple-400" /></div>
            <div>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Événements Actifs</p>
              <p className="text-3xl font-black tracking-tight">{global_metrics.total_events}</p>
            </div>
          </div>
        </div>

        {/* Recent Events Table */}
        <div style={glassStyle} className="rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center gap-2">
            <Activity className="w-5 h-5 text-gray-400" />
            <h2 className="text-lg font-bold">Activité Récente</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase tracking-wider bg-white/5">
                <tr>
                  <th className="px-6 py-4 font-bold">Événement</th>
                  <th className="px-6 py-4 font-bold">Solde Virtuel</th>
                  <th className="px-6 py-4 font-bold">Ta Commission</th>
                  <th className="px-6 py-4 font-bold text-center">KYC Wave</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recent_events.map((ev: any) => (
                  <tr key={ev.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-white">{ev.nom}</p>
                      <p className="text-xs text-gray-500">{ev.telephone}</p>
                    </td>
                    <td className="px-6 py-4 font-medium">{ev.solde_en_attente.toLocaleString()} FCFA</td>
                    <td className="px-6 py-4 font-bold text-[#84CC16]">+{ev.commission_plateforme.toLocaleString()} FCFA</td>
                    <td className="px-6 py-4 flex justify-center">
                      {ev.kyc_verified ? (
                        <ShieldCheck className="w-5 h-5 text-[#84CC16]" />
                      ) : (
                        <ShieldAlert className="w-5 h-5 text-[#F43F5E]" />
                      )}
                    </td>
                  </tr>
                ))}
                {recent_events.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500">Aucun événement pour le moment.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
