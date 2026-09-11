"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Users, Ticket, DollarSign, Check, X, Music, UserCheck, Search, Bell } from "lucide-react";

/**
 * Composant `AdminDashboard` : Ancienne version (Mock) du Dashboard.
 * À titre indicatif ou pour des tests UI déconnectés du backend.
 * (La vraie version se trouve dans /dashboard/[token]/page.tsx).
 */
export default function AdminDashboard({ params }: { params: { token: string } }) {
  const { token } = params;
  const gaugeRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Mock data for UI representation
  const [stats] = useState({
    ticketsSold: 142,
    revenue: 710000,
    jaugeMax: 200,
  });

  const [guests] = useState([
    { id: 1, name: "Kouassi Yann", ticketId: "TK-9821", status: "scanned", time: "22:14" },
    { id: 2, name: "Awa Sylla", ticketId: "TK-4412", status: "pending", time: "-" },
    { id: 3, name: "Marc Bédié", ticketId: "TK-1002", status: "scanned", time: "21:45" },
  ]);

  const [vipRequests, setVipRequests] = useState([
    { id: 101, name: "Sarah K.", ig: "@sarah.k", status: "pending" },
    { id: 102, name: "Ismael T.", ig: "@ismt", status: "pending" },
  ]);

  const [songs] = useState([
    { id: 1, title: "Water", artist: "Tyla", votes: 24 },
    { id: 2, title: "Mnike", artist: "Tyler ICU", votes: 18 },
    { id: 3, title: "Coup du Marteau", artist: "Tam Sir", votes: 15 },
  ]);

  useEffect(() => {
    // Container animation
    if (containerRef.current) {
      const q = gsap.utils.selector(containerRef);
      gsap.fromTo(
        q(".dashboard-item"),
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: "power2.out" }
      );
    }

    // Gauge animation
    if (gaugeRef.current) {
      const percentage = (stats.ticketsSold / stats.jaugeMax) * 100;
      gsap.fromTo(
        gaugeRef.current,
        { width: "0%" },
        { width: `${percentage}%`, duration: 1.5, ease: "power3.out", delay: 0.5 }
      );
    }
  }, [stats]);

  const handleVipRequest = (id: number, action: 'accept' | 'reject') => {
    setVipRequests(prev => prev.filter(req => req.id !== id));
    // Here you would call the backend to update status
  };

  const fillPercentage = Math.round((stats.ticketsSold / stats.jaugeMax) * 100);

  return (
    <div className="min-h-screen p-4 md:p-8" ref={containerRef}>
      {/* Header */}
      <header className="flex justify-between items-center mb-8 dashboard-item">
        <div>
          <h1 className="text-3xl font-display font-bold">Dashboard</h1>
          <p className="text-gray-400 text-sm">Gestion de l'événement</p>
        </div>
        <div className="flex gap-4">
          <button className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors">
            <Bell className="h-5 w-5 text-white" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Stats & Gauge */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 dashboard-item">
            <div className="glass p-5 rounded-2xl border border-primary/40">
              <div className="flex justify-between items-start mb-2">
                <p className="text-gray-400 text-sm">Tickets Vendus</p>
                <Ticket className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-3xl font-bold">{stats.ticketsSold} <span className="text-sm text-gray-500 font-normal">/ {stats.jaugeMax}</span></h3>
            </div>
            
            <div className="glass p-5 rounded-2xl border border-green-400/40">
              <div className="flex justify-between items-start mb-2">
                <p className="text-gray-400 text-sm">Revenus (FCFA)</p>
                <DollarSign className="h-5 w-5 text-green-400" />
              </div>
              <h3 className="text-3xl font-bold">{stats.revenue.toLocaleString('fr-FR')}</h3>
            </div>

            <div className="glass p-5 rounded-2xl border border-blue-400/40">
              <div className="flex justify-between items-start mb-2">
                <p className="text-gray-400 text-sm">Scannés</p>
                <UserCheck className="h-5 w-5 text-blue-400" />
              </div>
              <h3 className="text-3xl font-bold">89 <span className="text-sm text-gray-500 font-normal">présents</span></h3>
            </div>
          </div>

          {/* Jauge de remplissage */}
          <div className="glass p-6 rounded-2xl dashboard-item">
            <div className="flex justify-between items-end mb-4">
              <h3 className="text-xl font-display font-semibold">Taux de remplissage</h3>
              <span className="text-2xl font-bold text-primary">{fillPercentage}%</span>
            </div>
            <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden">
              <div 
                ref={gaugeRef} 
                className="h-full bg-gradient-to-r from-primary to-[#A78BFA] rounded-full shadow-[0_0_15px_rgba(124,58,237,0.5)]"
                style={{ width: "0%" }}
              />
            </div>
          </div>

          {/* Guest List */}
          <div className="glass p-6 rounded-2xl dashboard-item">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-display font-semibold flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Liste des invités
              </h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input type="text" placeholder="Rechercher..." className="bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm focus:outline-none focus:border-primary" />
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-gray-400 text-sm border-b border-white/10">
                    <th className="pb-3 font-medium">Nom</th>
                    <th className="pb-3 font-medium">Ticket ID</th>
                    <th className="pb-3 font-medium">Statut</th>
                    <th className="pb-3 font-medium text-right">Heure</th>
                  </tr>
                </thead>
                <tbody>
                  {guests.map(guest => (
                    <tr key={guest.id} className="border-b border-white/5 last:border-0">
                      <td className="py-4 font-medium">{guest.name}</td>
                      <td className="py-4 text-gray-400 text-sm">{guest.ticketId}</td>
                      <td className="py-4">
                        {guest.status === 'scanned' ? (
                          <span className="px-2 py-1 rounded-md text-xs font-medium bg-green-400/10 text-green-400">Présent</span>
                        ) : (
                          <span className="px-2 py-1 rounded-md text-xs font-medium bg-white/10 text-gray-300">En attente</span>
                        )}
                      </td>
                      <td className="py-4 text-right text-sm text-gray-400">{guest.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: VIP & Music */}
        <div className="space-y-6">
          
          {/* VIP Waitlist */}
          <div className="glass p-6 rounded-2xl dashboard-item">
            <h3 className="text-xl font-display font-semibold mb-4 flex items-center gap-2">
              <span className="bg-primary/20 text-primary px-2 py-0.5 rounded text-sm">VIP</span>
              Demandes Pass
            </h3>
            
            {vipRequests.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">Aucune demande en attente</p>
            ) : (
              <div className="space-y-3">
                {vipRequests.map(req => (
                  <div key={req.id} className="bg-white/5 p-3 rounded-xl border border-white/5 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{req.name}</p>
                      <p className="text-xs text-primary">{req.ig}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleVipRequest(req.id, 'reject')} className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors">
                        <X className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleVipRequest(req.id, 'accept')} className="p-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-500 rounded-lg transition-colors">
                        <Check className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Song Suggestions */}
          <div className="glass p-6 rounded-2xl dashboard-item">
            <h3 className="text-xl font-display font-semibold mb-4 flex items-center gap-2">
              <Music className="h-5 w-5 text-[#A78BFA]" />
              Sons suggérés
            </h3>
            
            <div className="space-y-3">
              {songs.map((song, idx) => (
                <div key={song.id} className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                  <div className="text-gray-500 font-display font-bold w-4">{idx + 1}</div>
                  <div className="flex-1 overflow-hidden">
                    <p className="font-medium text-sm truncate">{song.title}</p>
                    <p className="text-xs text-gray-400 truncate">{song.artist}</p>
                  </div>
                  <div className="text-xs font-medium bg-white/10 px-2 py-1 rounded flex items-center gap-1">
                    <span className="text-primary">↑</span> {song.votes}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
