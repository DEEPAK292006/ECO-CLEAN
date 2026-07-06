/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  Milestone, 
  Target, 
  Eye, 
  ArrowUpRight, 
  Building2, 
  Users2, 
  Navigation, 
  TrendingUp, 
  HeartHandshake,
  CheckCircle2
} from "lucide-react";

export default function AboutTab() {
  
  const stats = [
    { label: "Recycling Efficiency", value: "98.2%", desc: "Of sorted dry waste clean-looped" },
    { label: "Municipal Coverage", value: "4,000 sq km", desc: "Urban & semi-urban centers" },
    { label: "Citizen Households", value: "2.5 Million", desc: "Active segregation accounts" },
    { label: "Operational Fleet", value: "12 Trucks", desc: "Active smart telemetry units" }
  ];

  const roadmap = [
    {
      phase: "Phase 1: Digitization",
      title: "Core Fleet & Asset Mapping",
      desc: "Implement live GPS terminal transceivers across active municipal dumpers. Introduce source segregation models and launch citizen-led reward tracking web applications.",
      status: "Completed",
      date: "Q3 2025"
    },
    {
      phase: "Phase 2: Circular Economy",
      title: "Eco Marketplace & Composting Yards",
      desc: "Establish decentralized aerobic compost clusters in each ward. Seed the local marketplace catalog with upcycled plastics, triple sorting units, and sustainable compost packs.",
      status: "In Progress",
      date: "Q1 2026"
    },
    {
      phase: "Phase 3: Education Integration",
      title: "Sustainability Academy Certifications",
      desc: "Partner with regional public schools and community guilds to deploy quiz certs on microplastics, greywater loops, and hazardous battery safety.",
      status: "Upcoming",
      date: "Q4 2026"
    },
    {
      phase: "Phase 4: Global Expansion",
      title: "SaaS Licensing for Smart Cities",
      desc: "Package the EcoClean full-stack platform into a plug-and-play government portal for international smart municipalities, complete with AI validation models.",
      status: "Planned",
      date: "2027"
    }
  ];

  return (
    <div className="space-y-12 py-4">
      
      {/* Narrative Intro */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">
          The EcoClean Narrative
        </span>
        <h2 className="text-3xl md:text-4xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
          Pioneering Zero-Waste Smart Municipalities
        </h2>
        <p className="text-slate-500 text-base leading-relaxed">
          EcoClean represents a digital paradigm shift in municipal civic sanitation. By combining game incentives with state-of-the-art computer vision and fleet tracking, we empower citizens to co-create sustainable neighborhoods.
        </p>
      </div>

      {/* Vision & Mission Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        
        {/* Mission */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 space-y-4 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-2xl opacity-70 pointer-events-none translate-x-1/3 -translate-y-1/3" />
          <div className="space-y-4 relative z-10">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-slate-900 text-xl">Our Civic Mission</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              To trigger the radical digital transformation of traditional municipal waste systems through citizen-driven segregation, immediate reward distribution, and optimized routing grids.
            </p>
          </div>
          <div className="pt-4 flex items-center gap-2 text-xs font-semibold text-emerald-600">
            <span>Learn more about local cleanups</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        {/* Vision */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 space-y-4 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-2xl opacity-70 pointer-events-none translate-x-1/3 -translate-y-1/3" />
          <div className="space-y-4 relative z-10">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-slate-900 text-xl">Our Strategic Vision</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              A futuristic zero-waste community where material lifecycles represent continuous circular loops, landfills are rendered obsolete, and ecological preservation represents a high-priority communal habit.
            </p>
          </div>
          <div className="pt-4 flex items-center gap-2 text-xs font-semibold text-indigo-600">
            <span>Discover municipal roadmap</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

      </div>

      {/* Numerical Stats Panels */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 max-w-5xl mx-auto shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-600 rounded-full blur-3xl opacity-10 pointer-events-none translate-x-1/3 -translate-y-1/3" />
        
        <div className="relative z-10 space-y-6">
          <div className="border-b border-slate-800 pb-4 text-center md:text-left">
            <h3 className="font-display font-bold text-lg">EcoClean Civic Operational Scale</h3>
            <p className="text-slate-400 text-xs">Real-time audited telemetry statistics compiled from municipal databases.</p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((item, idx) => (
              <div key={idx} className="text-center md:text-left space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">{item.label}</span>
                <span className="text-2xl md:text-3xl font-display font-extrabold text-emerald-400 block">{item.value}</span>
                <span className="text-xs text-slate-300 block">{item.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline Roadmap */}
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-1">
          <h3 className="font-display font-extrabold text-slate-900 text-xl">The Operational Transition Roadmap</h3>
          <p className="text-slate-500 text-xs">Phased deployment vectors from digital setup to global scale.</p>
        </div>

        <div className="relative border-l-2 border-slate-100 pl-6 ml-4 md:ml-20 space-y-8">
          {roadmap.map((item, idx) => (
            <div key={idx} className="relative space-y-2">
              
              {/* Vertical bullet marker */}
              <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 bg-white flex items-center justify-center ${
                item.status === "Completed"
                  ? "border-emerald-500"
                  : item.status === "In Progress"
                    ? "border-indigo-500"
                    : "border-slate-300"
              }`}>
                {item.status === "Completed" && <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />}
                {item.status === "In Progress" && <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping" />}
              </div>

              {/* Phase tag */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded">
                  {item.phase}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {item.date} &middot; <span className="font-semibold">{item.status}</span>
                </span>
              </div>

              {/* Title & Description */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs max-w-2xl">
                <h4 className="font-display font-bold text-slate-900 text-sm">{item.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed mt-1.5">{item.desc}</p>
              </div>

            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
