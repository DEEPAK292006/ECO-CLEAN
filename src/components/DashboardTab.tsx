/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, PointTransaction } from "../types";
import { 
  Award, 
  Trash2, 
  Clock, 
  TrendingUp, 
  Leaf, 
  MapPin, 
  ChevronRight, 
  Sparkles, 
  Calendar,
  AlertCircle,
  BookOpen
} from "lucide-react";

interface DashboardTabProps {
  user: User;
  onNavigate: (tab: string) => void;
}

export default function DashboardTab({ user, onNavigate }: DashboardTabProps) {
  const [transactions, setTransactions] = useState<PointTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/points/history?userId=${user.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.transactions) {
          setTransactions(data.transactions);
        }
      })
      .catch(err => console.error("Error loading point transactions:", err))
      .finally(() => setLoading(false));
  }, [user.id, user.points]);

  return (
    <div className="space-y-6">
      {/* Welcome Hero Section */}
      <div className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] rounded-[20px] p-6 md:p-8 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#059669] rounded-full blur-3xl opacity-20 pointer-events-none translate-x-1/3 -translate-y-1/3" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600/30 border border-emerald-500/20 rounded-full text-xs text-emerald-300 font-semibold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> Citizen Portal
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight">
              Welcome back, <span className="text-emerald-400">{user.fullName}</span>
            </h1>
            <p className="text-slate-300 text-sm max-w-md flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Registered to <span className="font-semibold text-white">{user.wardNumber}</span> &middot; Active Eco Citizen</span>
            </p>
          </div>
          
          {/* Dynamic high contrast statistics from Design HTML */}
          <div className="flex gap-6 items-center bg-white/5 border border-white/10 rounded-[20px] p-4 md:p-5 backdrop-blur-md">
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-display font-bold text-emerald-400">{user.co2Saved.toFixed(1)}kg</div>
              <div className="text-[10px] uppercase tracking-tighter opacity-70 font-bold block mt-1">CO₂ Saved</div>
            </div>
            <div className="w-px h-10 bg-white/20"></div>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-display font-bold text-white">{user.points}</div>
              <div className="text-[10px] uppercase tracking-tighter opacity-70 font-bold block mt-1">Eco Points</div>
            </div>
            <div className="w-px h-10 bg-white/20"></div>
            <div className="text-center">
              <div className="text-xl md:text-2xl font-display font-bold text-emerald-400">{user.level ? user.level.split(' ')[0] : "Silver"}</div>
              <div className="text-[10px] uppercase tracking-tighter opacity-70 font-bold block mt-1">Current Tier</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: CO2 Saved */}
        <div className="bg-bg-card p-6 rounded-[20px] border border-border-base shadow-sm flex items-center justify-between transition-colors duration-300">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Carbon Footprint Saved</span>
            <span className="text-3xl font-display font-bold text-text-title block">{user.co2Saved.toFixed(1)} kg</span>
            <span className="text-xs text-[#059669] dark:text-emerald-400 font-semibold flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" /> +12% saved vs last week
            </span>
          </div>
          <div className="w-14 h-14 bg-[#D1FAE5] dark:bg-emerald-950/40 text-[#059669] dark:text-emerald-400 rounded-[20px] flex items-center justify-center border border-[#D1FAE5] dark:border-emerald-950/20">
            <Leaf className="w-8 h-8" />
          </div>
        </div>

        {/* Card 2: Rewards Tier */}
        <div className="bg-bg-card p-6 rounded-[20px] border border-border-base shadow-sm flex items-center justify-between transition-colors duration-300">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Eco Points Balance</span>
            <span className="text-3xl font-display font-bold text-text-title block">{user.points} pts</span>
            <span className="text-xs text-[#059669] dark:text-emerald-400 font-bold cursor-pointer hover:underline" onClick={() => onNavigate("marketplace")}>
              Redeem in marketplace &rarr;
            </span>
          </div>
          <div className="w-14 h-14 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-[20px] flex items-center justify-center border border-amber-100 dark:border-amber-950/20">
            <Award className="w-8 h-8" />
          </div>
        </div>

        {/* Card 3: Badges Earned */}
        <div className="bg-bg-card p-6 rounded-[20px] border border-border-base shadow-sm flex items-center justify-between transition-colors duration-300">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wider block">Community Badges</span>
            <div className="flex gap-1.5 mt-1.5 flex-wrap">
              {user.badges && user.badges.length > 0 ? (
                user.badges.map((badge, idx) => (
                  <span key={idx} className="inline-block px-2 py-0.5 bg-[#D1FAE5]/60 dark:bg-emerald-950/40 text-[#059669] dark:text-emerald-400 rounded-full text-[10px] font-bold border border-[#D1FAE5] dark:border-emerald-900/30">
                    {badge}
                  </span>
                ))
              ) : (
                <span className="text-sm text-text-muted font-medium">None earned yet</span>
              )}
            </div>
            <span className="text-[10px] text-text-muted block mt-2">Finish modules & report to unlock more</span>
          </div>
          <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-[20px] flex items-center justify-center shrink-0 border border-indigo-100 dark:border-indigo-950/20">
            <Sparkles className="w-8 h-8" />
          </div>
        </div>
      </div>

      {/* Main Core Dashboard Sections (Next Collection & Learn & Activity Timeline) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2 blocks wide): Next Collection and Learning Progress */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Bento Subgrid: Sustainability Impact Bar Chart & Next Collection scheduled card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Sustainability Impact (Bar Chart from Design HTML) */}
            <div className="bg-bg-card rounded-[20px] p-6 border border-border-base shadow-sm flex flex-col justify-between transition-colors duration-300">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold flex items-center gap-2 text-text-title text-sm">
                  <span className="w-2 h-2 bg-[#059669] rounded-full animate-pulse"></span>
                  Sustainability Impact
                </h3>
                <span className="text-[10px] bg-bg-page text-text-muted border border-border-base px-2.5 py-0.5 rounded-md font-bold uppercase tracking-wider transition-colors">Weekly</span>
              </div>
              <div className="flex-1 flex items-end gap-3 px-2 h-36">
                <div className="flex-1 bg-[#D1FAE5] dark:bg-emerald-950/20 rounded-t-lg relative group h-[40%] hover:bg-[#a7f3d0] dark:hover:bg-emerald-900/30 transition-colors cursor-pointer">
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-text-muted">Mon</div>
                </div>
                <div className="flex-1 bg-[#D1FAE5] dark:bg-emerald-950/20 rounded-t-lg relative group h-[65%] hover:bg-[#a7f3d0] dark:hover:bg-emerald-900/30 transition-colors cursor-pointer">
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-text-muted">Tue</div>
                </div>
                <div className="flex-1 bg-[#059669] rounded-t-lg relative group h-[90%] hover:bg-[#047857] transition-colors cursor-pointer">
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[#059669] dark:text-emerald-400">Wed</div>
                </div>
                <div className="flex-1 bg-[#D1FAE5] dark:bg-emerald-950/20 rounded-t-lg relative group h-[55%] hover:bg-[#a7f3d0] dark:hover:bg-emerald-900/30 transition-colors cursor-pointer">
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-text-muted">Thu</div>
                </div>
                <div className="flex-1 bg-[#D1FAE5] dark:bg-emerald-950/20 rounded-t-lg relative group h-[70%] hover:bg-[#a7f3d0] dark:hover:bg-emerald-900/30 transition-colors cursor-pointer">
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-text-muted">Fri</div>
                </div>
                <div className="flex-1 bg-[#D1FAE5] dark:bg-emerald-950/20 rounded-t-lg relative group h-[45%] hover:bg-[#a7f3d0] dark:hover:bg-emerald-900/30 transition-colors cursor-pointer">
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-text-muted">Sat</div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border-base flex justify-between items-center text-xs transition-colors">
                <span className="text-text-muted italic">Current efficiency 92%</span>
                <span className="text-[#059669] dark:text-emerald-400 font-bold">+12% vs last week</span>
              </div>
            </div>

            {/* Next Collection Scheduled Box */}
            <div className="bg-bg-card rounded-[20px] p-6 border border-border-base shadow-sm flex flex-col justify-between space-y-4 transition-colors duration-300">
              <h3 className="font-bold flex items-center gap-2 text-text-title text-sm">
                <span className="w-2 h-2 bg-[#059669] rounded-full"></span>
                Next Collection
              </h3>
              
              <div className="bg-bg-page/40 p-4 rounded-xl border border-border-base space-y-3 transition-colors">
                <div className="flex justify-between items-start gap-2">
                  <div className="bg-bg-card w-10 h-10 rounded-lg flex items-center justify-center shadow-sm text-base font-bold text-[#059669] dark:text-emerald-400 border border-border-base shrink-0 transition-colors">
                    24
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-xs text-text-title">Tomorrow, 08:30 AM</div>
                    <div className="text-[10px] text-text-muted font-semibold">Ward {user.wardNumber} &bull; Area Route B</div>
                  </div>
                  <div className="bg-[#D1FAE5] dark:bg-emerald-950/40 text-[#059669] dark:text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                    SCHEDULED
                  </div>
                </div>
                <div className="w-full h-1 bg-bg-hover rounded-full overflow-hidden">
                  <div className="w-[70%] h-full bg-[#059669]"></div>
                </div>
                <div className="flex justify-between text-[9px] font-bold text-text-muted uppercase tracking-widest">
                  <span>Depot</span>
                  <span>Active Route</span>
                </div>
              </div>
              
              <button 
                onClick={() => onNavigate("tracking")}
                className="w-full bg-[#059669] text-white py-2.5 rounded-xl font-bold text-xs hover:bg-[#047857] transition-all flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Clock className="w-4 h-4" />
                Track Live Telemetry
              </button>
            </div>

          </div>

          {/* Education Module Progress Card */}
          <div className="bg-bg-card rounded-[20px] border border-border-base shadow-sm p-6 space-y-4 transition-colors duration-300">
            <div className="flex items-center justify-between border-b border-border-base pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#059669] dark:text-emerald-400" />
                <h3 className="font-display font-semibold text-text-title text-sm">Sustainability Academy</h3>
              </div>
              <button 
                onClick={() => onNavigate("training")}
                className="text-xs font-bold text-[#059669] dark:text-emerald-400 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                Go to Training Center <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-medium text-text-muted mb-1.5">
                  <span>Completed Modules</span>
                  <span className="font-bold text-text-title">1 of 6 Courses finished</span>
                </div>
                <div className="w-full bg-bg-hover rounded-full h-3">
                  <div className="bg-[#059669] h-3 rounded-full transition-all duration-500" style={{ width: "16.6%" }} />
                </div>
              </div>
              
              <div className="p-4 bg-bg-page/40 rounded-xl flex items-center justify-between border border-border-base gap-4 transition-colors">
                <div>
                  <h4 className="font-bold text-text-title text-xs">Next Suggested Module: Composting Basics</h4>
                  <p className="text-[11px] text-text-muted">Learn to turn simple onion skins and coffee dregs into rich organic soil.</p>
                </div>
                <button 
                  onClick={() => onNavigate("training")}
                  className="px-4 py-2 bg-[#059669] hover:bg-[#047857] text-white rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer shadow-sm"
                >
                  Start Quiz (+50 pts)
                </button>
              </div>
            </div>
          </div>

          {/* Segregation guidelines alert note */}
          <div className="bg-[#D1FAE5]/40 dark:bg-emerald-950/20 rounded-[20px] p-4 border border-[#D1FAE5] dark:border-emerald-900/30 flex items-start gap-3 shadow-xs transition-colors">
            <AlertCircle className="w-5 h-5 text-[#059669] dark:text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-xs text-text-body leading-relaxed">
              <span className="font-bold text-[#059669] dark:text-emerald-400">Segregation Mandate:</span> Always separate kitchen wet waste in green bins and plastics/dry recycle boxes in blue bins. Electronics and batteries must be disposed of at dedicated dropoff stations.
            </p>
          </div>

        </div>

        {/* Right Column: Eco Points Activity Timeline */}
        <div className="bg-bg-card rounded-[20px] border border-border-base shadow-sm p-6 space-y-4 h-full flex flex-col justify-between transition-colors duration-300">
          <div>
            <div className="border-b border-border-base pb-3 mb-4">
              <h3 className="font-display font-semibold text-text-title">Eco Activity Logs</h3>
              <p className="text-xs text-text-muted font-medium font-semibold">Chronological record of citizen actions</p>
            </div>
            
            <div className="overflow-y-auto max-h-[360px] space-y-4 pr-1">
              {loading ? (
                <div className="text-center py-8 text-xs text-text-muted">Loading point histories...</div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-8 text-xs text-text-muted">No transactions recorded yet</div>
              ) : (
                transactions.map((tx) => (
                  <div key={tx.id} className="flex gap-3 relative pb-4 border-l-2 border-border-base pl-4 last:border-0 last:pb-0">
                    {/* Bullet Marker */}
                    <div className="absolute -left-[9px] top-0.5 w-4 h-4 bg-bg-card border-2 border-[#059669] rounded-full flex items-center justify-center transition-colors">
                      <div className="w-1.5 h-1.5 bg-[#059669] rounded-full" />
                    </div>
                    
                    <div className="flex-1 space-y-0.5">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-text-title text-xs leading-tight">{tx.description}</h4>
                        <span className={`text-[10px] font-bold whitespace-nowrap px-1.5 py-0.5 rounded ${
                          tx.points > 0 
                            ? "text-[#059669] dark:text-emerald-400 bg-[#D1FAE5] dark:bg-emerald-950/40" 
                            : "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20"
                        }`}>
                          {tx.points > 0 ? `+${tx.points}` : tx.points} pts
                        </span>
                      </div>
                      <span className="text-[9px] text-text-muted block font-semibold">
                        {new Date(tx.date).toLocaleDateString()} &middot; {new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 p-4 bg-bg-page/40 rounded-xl border border-border-base transition-colors">
            <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Marketplace Spotlight</div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-text-title">Triple Compost Bin</span>
              <span className="text-[#059669] dark:text-emerald-400 font-bold text-xs underline cursor-pointer" onClick={() => onNavigate("marketplace")}>450 pts</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
