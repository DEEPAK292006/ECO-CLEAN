/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { WasteTruck } from "../types";
import { 
  Navigation, 
  MapPin, 
  Phone, 
  BellRing, 
  Sliders, 
  CheckCircle, 
  AlertTriangle, 
  Truck, 
  User,
  Clock
} from "lucide-react";

export default function TrackingTab() {
  const [trucks, setTrucks] = useState<WasteTruck[]>([]);
  const [selectedTruck, setSelectedTruck] = useState<WasteTruck | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPinged, setIsPinged] = useState<Record<string, boolean>>({});
  const [showRoutes, setShowRoutes] = useState(true);

  // Poll trucks coordinates every 4 seconds from backend
  useEffect(() => {
    const fetchTrucks = () => {
      fetch("/api/trucks")
        .then(res => res.json())
        .then(data => {
          if (data.trucks) {
            setTrucks(data.trucks);
            // If nothing is selected, select the first en route truck
            if (!selectedTruck) {
              const active = data.trucks.find((t: WasteTruck) => t.status !== "Completed") || data.trucks[0];
              setSelectedTruck(active);
            } else {
              // Update selected truck with fresh coordinates
              const updated = data.trucks.find((t: WasteTruck) => t.id === selectedTruck.id);
              if (updated) setSelectedTruck(updated);
            }
          }
        })
        .catch(err => console.error("Error loading truck tracking coordinates:", err))
        .finally(() => setLoading(false));
    };

    fetchTrucks();
    const interval = setInterval(fetchTrucks, 4000);
    return () => clearInterval(interval);
  }, [selectedTruck]);

  const handlePingDriver = (truck: WasteTruck) => {
    setIsPinged(prev => ({ ...prev, [truck.id]: true }));
    setTimeout(() => {
      setIsPinged(prev => ({ ...prev, [truck.id]: false }));
    }, 3000);
    alert(`Ping Dispatched! Sent a high-priority GPS terminal beep to Driver ${truck.driverName} (${truck.code}).`);
  };

  return (
    <div className="space-y-6">
      {/* Tracker Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-extrabold text-slate-900 tracking-tight">Smart Municipal Fleet Tracking</h2>
          <p className="text-slate-500 text-sm">Real-time GPS coordinates of active ward garbage trucks and neighborhood collection schedules.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowRoutes(!showRoutes)}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <Sliders className="w-4 h-4 text-slate-400" />
            <span>{showRoutes ? "Hide Route Lines" : "Show Core Lanes"}</span>
          </button>
          <span className="flex items-center gap-1.5 text-xs text-slate-500 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2 font-semibold">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
            <span>Mock Live GPS Active</span>
          </span>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-500 text-sm">Synchronizing fleet telemetry...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: List of Trucks */}
          <div className="space-y-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Active Vehicles</span>
            <div className="space-y-3">
              {trucks.map((truck) => {
                const isSelected = selectedTruck?.id === truck.id;
                return (
                  <div
                    key={truck.id}
                    onClick={() => setSelectedTruck(truck)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-50/50 shadow-md shadow-emerald-600/5"
                        : "border-slate-100 bg-white hover:border-slate-200 hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                        truck.status === "Completed"
                          ? "bg-slate-100 text-slate-400 border-slate-200"
                          : "bg-emerald-50 text-emerald-600 border-emerald-100"
                      }`}>
                        <Truck className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-display font-bold text-slate-900 text-sm">{truck.code}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {truck.currentZone}
                        </div>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        truck.status === "En Route"
                          ? "bg-emerald-100 text-emerald-800"
                          : truck.status === "Collecting"
                            ? "bg-indigo-100 text-indigo-800"
                            : truck.status === "Completed"
                              ? "bg-slate-100 text-slate-800"
                              : "bg-amber-100 text-amber-800"
                      }`}>
                        {truck.status}
                      </span>
                      <div className="text-xs text-slate-400 font-medium">
                        {truck.completedStops}/{truck.totalStops} stops
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center Column: Interactive GPS SVG Map */}
          <div className="bg-slate-900 rounded-3xl p-4 shadow-xl border border-slate-800 flex flex-col justify-between h-[450px] relative overflow-hidden lg:col-span-2">
            
            {/* Map Grid Lines Decor */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1E293B_1px,transparent_1px),linear-gradient(to_bottom,#1E293B_1px,transparent_1px)] bg-[size:30px_30px] opacity-40" />

            {/* Map Canvas */}
            <div className="relative w-full h-full min-h-[300px]">
              
              {/* Semi-transparent Municipal Sectors (Wards) */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                {/* Ward 1 North */}
                <polygon points="5,5 45,5 45,45 5,45" fill="rgba(5, 150, 105, 0.05)" stroke="rgba(5, 150, 105, 0.2)" strokeWidth="0.4" />
                <text x="12" y="10" fill="rgba(255,255,255,0.25)" className="text-[3px] font-bold font-display uppercase tracking-widest">Sector A &bull; Ward 1</text>

                {/* Ward 4 Central */}
                <polygon points="45,5 95,5 95,50 45,50" fill="rgba(99, 102, 241, 0.05)" stroke="rgba(99, 102, 241, 0.2)" strokeWidth="0.4" />
                <text x="55" y="10" fill="rgba(255,255,255,0.25)" className="text-[3px] font-bold font-display uppercase tracking-widest">Sector B &bull; Ward 4</text>

                {/* Ward 5 South */}
                <polygon points="5,45 95,45 95,95 5,95" fill="rgba(245, 158, 11, 0.04)" stroke="rgba(245, 158, 11, 0.15)" strokeWidth="0.4" />
                <text x="12" y="55" fill="rgba(255,255,255,0.25)" className="text-[3px] font-bold font-display uppercase tracking-widest">Sector C &bull; Ward 5</text>

                {/* Simulated Street routes (Transit curves) */}
                {showRoutes && (
                  <>
                    {/* Ring Highway */}
                    <rect x="15" y="15" width="70" height="70" rx="10" fill="none" stroke="#334155" strokeWidth="0.8" strokeDasharray="2,2" />
                    {/* Central Boulevard */}
                    <line x1="15" y1="50" x2="85" y2="50" stroke="#334155" strokeWidth="0.8" strokeDasharray="3,1" />
                    <line x1="50" y1="15" x2="50" y2="85" stroke="#334155" strokeWidth="0.8" strokeDasharray="3,1" />
                  </>
                )}

                {/* Static Stops / neighborhood collection points */}
                <circle cx="20" cy="30" r="1.5" fill="#475569" stroke="#1E293B" strokeWidth="0.3" />
                <circle cx="40" cy="25" r="1.5" fill="#475569" stroke="#1E293B" strokeWidth="0.3" />
                <circle cx="70" cy="20" r="1.5" fill="#475569" stroke="#1E293B" strokeWidth="0.3" />
                <circle cx="80" cy="65" r="1.5" fill="#475569" stroke="#1E293B" strokeWidth="0.3" />
                <circle cx="30" cy="75" r="1.5" fill="#475569" stroke="#1E293B" strokeWidth="0.3" />
              </svg>

              {/* Live Trucks Pulsing Coordinates */}
              {trucks.map((truck) => {
                const isSelected = selectedTruck?.id === truck.id;
                return (
                  <div
                    key={truck.id}
                    onClick={() => setSelectedTruck(truck)}
                    className="absolute cursor-pointer transition-all duration-1000 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group z-20"
                    style={{ left: `${truck.coordinates.x}%`, top: `${truck.coordinates.y}%` }}
                  >
                    {/* Pulsing signal background */}
                    {truck.status !== "Completed" && (
                      <div className="absolute w-8 h-8 bg-emerald-500/20 rounded-full signal-pulse" />
                    )}

                    {/* Truck Pin Wrapper */}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center border shadow-lg transition-transform ${
                      isSelected 
                        ? "bg-emerald-500 border-white text-white scale-110 ring-4 ring-emerald-500/30" 
                        : "bg-slate-800 border-slate-700 text-emerald-400 group-hover:scale-105"
                    }`}>
                      <Navigation className="w-4 h-4 rotate-45" />
                    </div>

                    {/* Minimal tag display */}
                    <div className={`mt-1 bg-slate-950/90 text-[9px] font-bold px-1.5 py-0.5 rounded border text-white transition-opacity ${
                      isSelected ? "opacity-100 border-emerald-500/50" : "opacity-0 group-hover:opacity-100 border-slate-800"
                    }`}>
                      {truck.code}
                    </div>
                  </div>
                );
              })}

            </div>

            {/* Inspector Overlay Footnote */}
            {selectedTruck && (
              <div className="relative z-10 bg-slate-950/80 backdrop-blur-md rounded-2xl p-4 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display font-extrabold text-white text-sm">{selectedTruck.code}</span>
                      <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 text-[9px] font-bold rounded uppercase">
                        {selectedTruck.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 flex items-center gap-1.5">
                      <span className="flex items-center gap-0.5"><Clock className="w-3.5 h-3.5" /> ETA: {selectedTruck.eta}</span>
                      <span className="text-slate-600">&bull;</span>
                      <span>Next Stop: {selectedTruck.nextZone}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 w-full md:w-auto">
                  <a
                    href={`tel:${selectedTruck.phone}`}
                    className="flex-1 md:flex-none py-2 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-semibold text-slate-300 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call Driver
                  </a>
                  <button
                    onClick={() => handlePingDriver(selectedTruck)}
                    disabled={selectedTruck.status === "Completed"}
                    className="flex-1 md:flex-none py-2 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-600/10 disabled:opacity-50"
                  >
                    <BellRing className="w-3.5 h-3.5" /> Ping Driver
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>
      )}
    </div>
  );
}
