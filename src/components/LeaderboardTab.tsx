/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User } from "../types";
import { 
  Trophy, 
  Crown, 
  Star, 
  Award, 
  MapPin, 
  ShieldCheck, 
  BookOpen, 
  ChevronRight,
  TrendingUp,
  Sliders
} from "lucide-react";

interface LeaderboardTabProps {
  user: User;
}

export default function LeaderboardTab({ user }: LeaderboardTabProps) {
  const [boardType, setBoardType] = useState<"global" | "ward" | "city">("global");

  // Mock global top performers
  const globalLeaderboard = [
    { rank: 1, name: "Prerna Deshmukh", ward: "Ward 4 East", points: 2950, level: "Eco Champion", badges: ["Green Hero", "Recycler"] },
    { rank: 2, name: "Aarav Mehra", ward: "Ward 1 South", points: 2100, level: "Platinum Green Champion", badges: ["Educator", "Green Hero"] },
    { rank: 3, name: "Sneha Iyer", ward: "Ward 3 Central", points: 1850, level: "Platinum Green Champion", badges: ["Recycler", "Reporter"] },
    { rank: 4, name: "Karan Johar", ward: "Ward 4 East", points: 750, level: "Silver Elite", badges: ["Recycler", "Educator"] }, // Selected Citizen user!
    { rank: 5, name: "Rohan Kapoor", ward: "Ward 5 North", points: 620, level: "Silver Elite", badges: ["Reporter"] },
    { rank: 6, name: "Meera Sen", ward: "Ward 1 South", points: 410, level: "Silver Elite", badges: ["Recycler"] },
    { rank: 7, name: "Vikram Malhotra", ward: "Ward 2 West", points: 350, level: "Bronze Beginner", badges: [] }
  ];

  const wardLeaderboard = [
    { rank: 1, name: "Prerna Deshmukh", ward: "Ward 4 East", points: 2950, level: "Eco Champion" },
    { rank: 2, name: "Karan Johar", ward: "Ward 4 East", points: 750, level: "Silver Elite" }, // Active user highlight
    { rank: 3, name: "Amit Trivedi", ward: "Ward 4 East", points: 290, level: "Bronze Beginner" },
    { rank: 4, name: "Neha Kakkar", ward: "Ward 4 East", points: 150, level: "Bronze Beginner" }
  ];

  const cityLeaderboard = [
    { rank: 1, name: "Ward 4 East", recyclingRate: "85%", compostCollected: "120 kg", pointsSum: "14,500 pts", status: "Gold Rated" },
    { rank: 2, name: "Ward 1 South", recyclingRate: "78%", compostCollected: "95 kg", pointsSum: "11,200 pts", status: "Gold Rated" },
    { rank: 3, name: "Ward 5 North", recyclingRate: "65%", compostCollected: "70 kg", pointsSum: "8,900 pts", status: "Silver Rated" },
    { rank: 4, name: "Ward 3 Central", recyclingRate: "50%", compostCollected: "42 kg", pointsSum: "5,400 pts", status: "Bronze Rated" }
  ];

  const badges = [
    { name: "Recycler", icon: Award, color: "text-emerald-600 bg-emerald-50", desc: "Deposited more than 50 plastic/metal bottles at regional sorting hubs." },
    { name: "Educator", icon: BookOpen, color: "text-indigo-600 bg-indigo-50", desc: "Successfully certified in at least 2 Sustainability Academy courses." },
    { name: "Reporter", icon: ShieldCheck, color: "text-amber-600 bg-amber-50", desc: "Successfully reported verified garbage dumping with clean AI validation." },
    { name: "Green Hero", icon: Crown, color: "text-purple-600 bg-purple-50", desc: "Crossed 1500 total Eco Points. A model zero-waste citizen." },
    { name: "Community Leader", icon: Star, color: "text-red-600 bg-red-50", desc: "Granted for outstanding supervisor actions or community cleanups." }
  ];

  return (
    <div className="space-y-8">
      
      {/* Gamification Level Hierarchy Cards */}
      <div className="space-y-3">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Eco citizen Milestone Levels</span>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="p-3 bg-white border border-[#E2E8F0] rounded-xl text-center space-y-1 shadow-xs">
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">100+ pts</span>
            <div className="font-display font-bold text-[#0F172A] text-xs">Bronze Beginner</div>
          </div>
          <div className="p-3 bg-white border border-[#E2E8F0] rounded-xl text-center space-y-1 shadow-xs">
            <span className="text-[10px] font-bold text-slate-600 bg-slate-50 px-2 py-0.5 rounded">400+ pts</span>
            <div className="font-display font-bold text-[#0F172A] text-xs">Silver Elite</div>
          </div>
          <div className="p-3 bg-white border border-[#E2E8F0] rounded-xl text-center space-y-1 shadow-xs">
            <span className="text-[10px] font-bold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded">800+ pts</span>
            <div className="font-display font-bold text-[#0F172A] text-xs">Gold Innovator</div>
          </div>
          <div className="p-3 bg-white border border-[#E2E8F0] rounded-xl text-center space-y-1 shadow-xs">
            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">1500+ pts</span>
            <div className="font-display font-bold text-[#0F172A] text-xs">Platinum Hero</div>
          </div>
          <div className="p-3 bg-white border border-[#059669] rounded-xl text-center space-y-1 shadow-md bg-[#0F172A] text-white col-span-2 md:col-span-1">
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded">3000+ pts</span>
            <div className="font-display font-bold text-emerald-300 text-xs">Eco Champion</div>
          </div>
        </div>
      </div>

      {/* Main Core Layout: Leaderboard tables on Left, Badges list on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 cols: Interactive Tables */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Table Category Filter */}
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h3 className="font-display font-bold text-[#0F172A] text-base flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Civic Leaderboards</span>
            </h3>

            <div className="flex items-center gap-1.5">
              {(["global", "ward", "city"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setBoardType(type)}
                  className={`py-1 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    boardType === type
                      ? "bg-[#059669] text-white"
                      : "bg-slate-50 border border-[#E2E8F0] text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  {type} Board
                </button>
              ))}
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white border border-[#E2E8F0] rounded-[20px] shadow-sm overflow-hidden">
            {boardType === "global" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold border-b border-[#E2E8F0]">
                    <th className="p-4 w-16">Rank</th>
                    <th className="p-4">Citizen Name</th>
                    <th className="p-4">Ward Sector</th>
                    <th className="p-4 text-right">Points Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] font-medium text-slate-700">
                  {globalLeaderboard.map((row) => {
                    const isSelf = row.name === user.fullName;
                    return (
                      <tr key={row.rank} className={`hover:bg-slate-50/50 ${isSelf ? "bg-[#D1FAE5]/40" : ""}`}>
                        <td className="p-4 font-bold">
                          {row.rank <= 3 ? (
                            <span className="flex items-center gap-1">
                              <Crown className="w-4 h-4 text-amber-500 animate-bounce" />
                              <span className="text-[#0F172A] font-extrabold">#{row.rank}</span>
                            </span>
                          ) : (
                            <span>#{row.rank}</span>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="space-y-0.5">
                            <span className={`text-[#0F172A] font-bold ${isSelf ? "text-[#059669] font-extrabold" : ""}`}>
                              {row.name} {isSelf && " (You)"}
                            </span>
                            <div className="flex gap-1">
                              {row.badges.map((b, bIdx) => (
                                <span key={bIdx} className="inline-block px-1.5 py-0.2 bg-slate-100 text-slate-500 rounded text-[9px] font-bold">
                                  {b}
                                </span>
                              ))}
                            </div>
                          </div>
                        </td>
                        <td className="p-4 flex items-center gap-1 text-slate-500 font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" /> {row.ward}
                        </td>
                        <td className="p-4 text-right font-display font-bold text-[#0F172A]">{row.points} pts</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {boardType === "ward" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold border-b border-[#E2E8F0]">
                    <th className="p-4 w-16">Ward Rank</th>
                    <th className="p-4">Citizen</th>
                    <th className="p-4">Level Class</th>
                    <th className="p-4 text-right">Total points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] font-medium text-slate-700">
                  {wardLeaderboard.map((row) => {
                    const isSelf = row.name === user.fullName;
                    return (
                      <tr key={row.rank} className={`hover:bg-slate-50/50 ${isSelf ? "bg-[#D1FAE5]/40" : ""}`}>
                        <td className="p-4 font-bold">#{row.rank}</td>
                        <td className="p-4 font-bold text-[#0F172A]">{row.name} {isSelf && " (You)"}</td>
                        <td className="p-4 text-slate-500 font-semibold">{row.level}</td>
                        <td className="p-4 text-right font-display font-bold text-[#0F172A]">{row.points} pts</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {boardType === "city" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold border-b border-[#E2E8F0]">
                    <th className="p-4 w-16">Rank</th>
                    <th className="p-4">Ward Location</th>
                    <th className="p-4">Recycling Rate</th>
                    <th className="p-4 text-right">Points Sum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] font-medium text-slate-700">
                  {cityLeaderboard.map((row) => (
                    <tr key={row.rank} className="hover:bg-slate-50/50">
                      <td className="p-4 font-bold">#{row.rank}</td>
                      <td className="p-4 font-bold text-[#0F172A] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#059669]" /> {row.name}
                      </td>
                      <td className="p-4 font-bold text-[#059669]">{row.recyclingRate} saved</td>
                      <td className="p-4 text-right font-display font-bold text-[#0F172A]">{row.pointsSum}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right column: Badges Descriptions Showcase */}
        <div className="space-y-4">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Citizen badges Directory</span>
          <div className="space-y-4">
            {badges.map((badge, idx) => {
              const IconComp = badge.icon;
              const hasBadge = user.badges?.includes(badge.name);
              return (
                <div key={idx} className={`p-4 rounded-[20px] border border-[#E2E8F0] bg-white flex items-start gap-3 transition-opacity ${
                  hasBadge ? "opacity-100 shadow-xs" : "opacity-55"
                }`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${badge.color}`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-display font-bold text-[#0F172A] text-sm">{badge.name}</h4>
                      {hasBadge && (
                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#059669] bg-[#D1FAE5] px-1.5 rounded">
                          Unlocked
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug mt-1 font-medium">{badge.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
