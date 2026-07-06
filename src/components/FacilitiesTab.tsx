/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Facility } from "../types";
import { 
  MapPin, 
  ChevronRight, 
  Compass, 
  Trash2, 
  ShieldAlert, 
  FileCheck2, 
  Clock, 
  Filter 
} from "lucide-react";

export default function FacilitiesTab() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [filterType, setFilterType] = useState<"All" | "Recycling" | "E-Waste" | "Compost">("All");
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/facilities")
      .then(res => res.json())
      .then(data => {
        if (data.facilities) {
          setFacilities(data.facilities);
          setSelectedFacility(data.facilities[0]);
        }
      })
      .catch(err => console.error("Error loading facilities:", err))
      .finally(() => setLoading(false));
  }, []);

  const filteredFacilities = filterType === "All"
    ? facilities
    : facilities.filter(f => f.type === filterType);

  const getMarkerColor = (type: "Recycling" | "E-Waste" | "Compost") => {
    if (type === "Recycling") return "bg-emerald-500 border-white text-white"; // Green
    if (type === "E-Waste") return "bg-blue-500 border-white text-white"; // Blue
    return "bg-amber-500 border-white text-white"; // Compost (Orange)
  };

  const getMarkerSvgColor = (type: "Recycling" | "E-Waste" | "Compost") => {
    if (type === "Recycling") return "#10B981"; // Emerald
    if (type === "E-Waste") return "#3B82F6"; // Blue
    return "#F59E0B"; // Amber (Orange)
  };

  const showDirections = (fac: Facility) => {
    alert(`Directions Protocol: To navigate to ${fac.name}, route yourself through: ${fac.address}. Estimated transit time: 12 minutes.`);
  };

  return (
    <div className="space-y-6">
      {/* Facilities Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-extrabold text-slate-900 tracking-tight">Recycling Facility Locator</h2>
          <p className="text-slate-500 text-sm">Drop off materials directly at verified regional hubs to earn bonus points.</p>
        </div>
        
        {/* Filter categories */}
        <div className="flex flex-wrap items-center gap-2">
          {(["All", "Recycling", "E-Waste", "Compost"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`py-1.5 px-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filterType === type
                  ? "bg-[#059669] text-white shadow-md shadow-emerald-600/10"
                  : "bg-white border border-[#E2E8F0] text-slate-600 hover:bg-slate-50"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 border-4 border-[#059669] border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-500 text-sm font-semibold">Mapping neighborhood collection stations...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left: Facilities list */}
          <div className="space-y-3 lg:max-h-[500px] lg:overflow-y-auto pr-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Nearby Dropping Stations</span>
            
            {filteredFacilities.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-sm">No stations of this type nearby.</div>
            ) : (
              filteredFacilities.map((fac) => {
                const isSelected = selectedFacility?.id === fac.id;
                return (
                  <div
                    key={fac.id}
                    onClick={() => setSelectedFacility(fac)}
                    className={`p-4 rounded-[20px] border transition-all cursor-pointer text-left space-y-3 ${
                      isSelected
                        ? "border-[#059669] bg-[#D1FAE5]/40 shadow-md shadow-emerald-600/5"
                        : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${
                            fac.type === "Recycling" ? "bg-[#059669]" : fac.type === "E-Waste" ? "bg-blue-500" : "bg-amber-500"
                          }`} />
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{fac.type} Dropoff</span>
                        </div>
                        <h3 className="font-display font-bold text-[#0F172A] text-sm mt-1">{fac.name}</h3>
                      </div>
                      <span className="text-xs font-bold text-[#059669] bg-[#D1FAE5] px-2 py-0.5 rounded shrink-0">
                        {fac.distance}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-medium">{fac.description}</p>
                    
                    <div className="flex items-center justify-between pt-1 border-t border-slate-100/50 text-[10px] font-bold text-slate-400">
                      <span className="flex items-center gap-1 text-[#059669] bg-[#D1FAE5] px-2 py-0.5 rounded">
                        <Clock className="w-3.5 h-3.5" /> {fac.status}
                      </span>
                      <span className="hover:underline flex items-center gap-0.5" onClick={(e) => { e.stopPropagation(); showDirections(fac); }}>
                        Get Directions &rarr;
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right: SVG Municipal Locator Directory Map */}
          <div className="bg-slate-900 rounded-3xl p-5 shadow-xl border border-slate-800 flex flex-col justify-between h-[500px] relative overflow-hidden lg:col-span-2">
            
            {/* Grid background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1E293B_1px,transparent_1px),linear-gradient(to_bottom,#1E293B_1px,transparent_1px)] bg-[size:40px_40px] opacity-30" />

            {/* Vector Layout */}
            <div className="relative w-full h-full min-h-[300px]">
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                {/* Decorative Roads / grid connections */}
                <path d="M 10 50 Q 50 10 90 50 T 10 90" fill="none" stroke="#334155" strokeWidth="0.5" strokeDasharray="2,2" />
                <path d="M 50 10 L 50 90" fill="none" stroke="#334155" strokeWidth="0.5" strokeDasharray="4,2" />
              </svg>

              {/* Facility Pins on Map */}
              {filteredFacilities.map((fac) => {
                const isSelected = selectedFacility?.id === fac.id;
                const colorHex = getMarkerSvgColor(fac.type);
                return (
                  <div
                    key={fac.id}
                    onClick={() => setSelectedFacility(fac)}
                    className="absolute cursor-pointer -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group z-20"
                    style={{ left: `${fac.coordinates.x}%`, top: `${fac.coordinates.y}%` }}
                  >
                    {/* Visual Pulse for selected pin */}
                    {isSelected && (
                      <div className="absolute w-8 h-8 rounded-full signal-pulse" style={{ backgroundColor: `${colorHex}30` }} />
                    )}

                    {/* Pin Marker */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border shadow-lg transition-transform ${
                      isSelected
                        ? "scale-110 ring-4 ring-white/10"
                        : "scale-100 opacity-80 hover:opacity-100 hover:scale-105"
                    }`} style={{ backgroundColor: colorHex, borderColor: "#FFFFFF" }}>
                      <MapPin className="w-4 h-4 text-white" />
                    </div>

                    <div className={`mt-1.5 bg-slate-950/90 text-[9px] font-bold px-1.5 py-0.5 rounded border text-white transition-opacity ${
                      isSelected ? "opacity-100 border-slate-700" : "opacity-0 group-hover:opacity-100 border-slate-800"
                    }`}>
                      {fac.name}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Detailed Selection Inspector Footer Overlay */}
            {selectedFacility && (
              <div className="relative z-10 bg-slate-950/90 backdrop-blur-md rounded-2xl p-4 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${getMarkerSvgColor(selectedFacility.type)}15`, color: getMarkerSvgColor(selectedFacility.type) }}>
                    <Compass className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-white text-sm">{selectedFacility.name}</h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-snug">{selectedFacility.address}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" /> Status: {selectedFacility.status}
                      </span>
                      <span className="text-slate-700">|</span>
                      <span className="text-[10px] text-slate-400">Distance: {selectedFacility.distance}</span>
                    </div>
                  </div>
                </div>

                <div className="w-full md:w-auto">
                  <button
                    onClick={() => showDirections(selectedFacility)}
                    className="w-full md:w-auto py-2 px-5 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Compass className="w-4 h-4" /> Get GPS Route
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
