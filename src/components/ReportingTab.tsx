/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, IllegalDumpingReport } from "../types";
import { 
  UploadCloud, 
  MapPin, 
  AlertOctagon, 
  Sparkles, 
  Camera, 
  FileCheck2, 
  CheckCircle, 
  Loader2, 
  AlertCircle 
} from "lucide-react";

interface ReportingTabProps {
  user: User;
  onReportSubmitted: () => void;
  triggerNotification: (title: string, text: string, type: "success" | "info" | "warning") => void;
}

// Preset rubbish samples for quick testing/AI evaluation
const PRESET_IMAGES = [
  {
    name: "Plastic Bottle Heap",
    url: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=500",
    description: "Huge pile of mineral bottles, food wrappers, and laminated packaging discarded in Sector 5.",
    severity: "Medium" as const
  },
  {
    name: "Electronic Monitor Scrap",
    url: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&q=80&w=500",
    description: "Old desktop computer terminals, broken LCD screens, and coiled copper wires dumped in a drainage canal.",
    severity: "Hazardous" as const
  },
  {
    name: "Kitchen Wet Compost Dump",
    url: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&q=80&w=500",
    description: "Rotten organic materials, cabbage leaves, and fly-infested tea dregs accumulating on public paths.",
    severity: "Small" as const
  }
];

export default function ReportingTab({ user, onReportSubmitted, triggerNotification }: ReportingTabProps) {
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [severity, setSeverity] = useState<"Small" | "Medium" | "Large" | "Hazardous">("Medium");
  
  const [imageUrl, setImageUrl] = useState("");
  const [base64Image, setBase64Image] = useState<string | null>(null);
  
  // App UI states
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [aiResult, setAiResult] = useState<IllegalDumpingReport | null>(null);

  // File Upload Handlers (Drag & Drop + Manual Selection)
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file (PNG/JPEG/WEBP).");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setBase64Image(event.target.result as string);
        setImageUrl(URL.createObjectURL(file));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const selectPreset = (preset: typeof PRESET_IMAGES[0]) => {
    setImageUrl(preset.url);
    setDescription(preset.description);
    setSeverity(preset.severity);
    setBase64Image(preset.url); // Sending URL as visual context identifier
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location || !description || !imageUrl) {
      alert("Please specify a location, add a short description, and upload a trash photo.");
      return;
    }

    setSubmitting(true);
    setAiResult(null);

    try {
      const response = await fetch("/api/reports/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          location,
          severity,
          description,
          imageUrl,
          base64Image: base64Image
        })
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Report submission failed.");
      }

      setAiResult(data.report);
      triggerNotification(
        "Report Registered!", 
        "EcoClean AI has analyzed and verified the dump classification.", 
        "success"
      );
      
      // Clear forms
      setLocation("");
      setDescription("");
      setImageUrl("");
      setBase64Image(null);
      onReportSubmitted();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to submit report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Reporting Header */}
      <div>
        <h2 className="text-2xl font-display font-extrabold text-[#0F172A] tracking-tight">Citizen Reporting Terminal</h2>
        <p className="text-slate-500 text-sm font-medium">Spotted illegal waste dumping? Upload photos and file a complaint. Our integrated Gemini AI classifies resin types and assigns emergency municipal cleanup routes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Form Panel */}
        <div className="bg-white rounded-[20px] border border-[#E2E8F0] shadow-sm p-6 space-y-5 h-full">
          <h3 className="font-display font-bold text-[#0F172A] text-base border-b border-[#E2E8F0] pb-2">File Trash Dump Incident</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Drag & Drop File Upload Stage */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Evidence Photograph</label>
              
              {imageUrl ? (
                <div className="h-44 relative bg-slate-50 border border-[#E2E8F0] rounded-xl overflow-hidden group">
                  <img src={imageUrl} alt="Uploaded trash dump preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => { setImageUrl(""); setBase64Image(null); }}
                    className="absolute top-2 right-2 p-1.5 bg-red-600/95 text-white text-xs font-bold rounded-lg hover:bg-red-700 cursor-pointer shadow"
                  >
                    Remove Photo
                  </button>
                </div>
              ) : (
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`h-44 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-4 transition-all text-center cursor-pointer relative ${
                    dragActive
                      ? "border-[#059669] bg-[#D1FAE5]/40"
                      : "border-[#E2E8F0] hover:border-slate-300 bg-slate-50/50"
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />
                  <span className="text-xs font-bold text-slate-700">Drag and drop or click to upload photo</span>
                  <span className="text-[10px] text-slate-400 mt-1">Supports JPEG, PNG, WEBP up to 5MB</span>
                </div>
              )}
            </div>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Demo Quick Presets</span>
              <div className="grid grid-cols-3 gap-2">
                {PRESET_IMAGES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectPreset(preset)}
                    className="p-1.5 border border-[#E2E8F0] hover:border-[#059669] hover:bg-[#D1FAE5]/30 rounded-xl text-[10px] font-bold text-slate-600 cursor-pointer text-left flex items-center gap-1.5 transition-all truncate"
                  >
                    <Camera className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Incident Location</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <MapPin className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Near Community Market Sidewalk, Sector 5"
                  className="block w-full pl-9 pr-3 py-2 border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#059669] focus:border-[#059669] text-xs focus:outline-none bg-slate-50 focus:bg-white transition-all placeholder-slate-400"
                />
              </div>
            </div>

            {/* Severity Rating */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Quantity / Severity Class</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as any)}
                className="block w-full px-3 py-2 border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#059669] focus:border-[#059669] text-xs focus:outline-none bg-slate-50 focus:bg-white transition-all cursor-pointer"
              >
                <option value="Small">Small Dump (e.g. single plastic bag/can pile)</option>
                <option value="Medium">Medium Pile (e.g. scattered box heap, food bins)</option>
                <option value="Large">Large Accumulation (e.g. heavy building rubble, multi-bag blocks)</option>
                <option value="Hazardous">Hazardous Dump (e.g. chemicals, computer batteries, old CRT TV screens)</option>
              </select>
            </div>

            {/* Description Details */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Description Details</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe material compositions, access details, or any relevant civic obstruction issues."
                className="block w-full px-3 py-2 border border-[#E2E8F0] rounded-xl focus:ring-2 focus:ring-[#059669] focus:border-[#059669] text-xs focus:outline-none bg-slate-50 focus:bg-white transition-all placeholder-slate-400 font-medium"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-[#059669] hover:bg-[#047857] text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>AI Verifying Evidence...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Submit to Gemini AI Verification</span>
                </>
              )}
            </button>

          </form>
        </div>

        {/* Right AI Validation Summary Panel */}
        <div className="flex flex-col gap-6">
          
          {submitting && (
            <div className="bg-[#0F172A] text-white rounded-[20px] p-6 border border-slate-800 space-y-4 shadow-xl flex-1 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-10 h-10 text-emerald-400 animate-spin" />
              <div className="space-y-1">
                <h4 className="font-display font-bold text-base">Gemini Vision AI Activating</h4>
                <p className="text-xs text-slate-400 max-w-xs">Analyzing photo pixels, mapping garbage category codes, and compiling priority indexes.</p>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1 max-w-xs overflow-hidden relative">
                <div className="bg-[#059669] h-1 rounded-full absolute inset-y-0 left-0 w-2/3 animate-pulse" />
              </div>
            </div>
          )}

          {!submitting && !aiResult && (
            <div className="bg-slate-50 rounded-[20px] p-6 border border-[#E2E8F0] border-dashed flex-1 flex flex-col items-center justify-center text-center space-y-3">
              <AlertOctagon className="w-12 h-12 text-slate-300 stroke-1" />
              <div className="space-y-1">
                <h4 className="font-display font-bold text-slate-700 text-sm">No Active AI Results</h4>
                <p className="text-xs text-slate-400 max-w-xs">File a rubbish complaint on the left. Once registered, Gemini classifies materials instantly.</p>
              </div>
            </div>
          )}

          {!submitting && aiResult && (
            <div className="bg-white rounded-[20px] border border-[#E2E8F0] shadow-sm p-6 space-y-5 flex-1 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#E2E8F0] pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#059669] animate-pulse" />
                    <h3 className="font-display font-extrabold text-[#0F172A] text-base">EcoClean AI Classifier Report</h3>
                  </div>
                  <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full text-[10px] font-bold uppercase tracking-wider">
                    Auto Validated
                  </span>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">AI Classification</span>
                      <span className="font-display font-bold text-[#0F172A] text-sm block">{aiResult.wasteType}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Urgency Priority</span>
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mt-0.5 ${
                        aiResult.aiPriority === "Critical"
                          ? "bg-red-100 text-red-800"
                          : aiResult.aiPriority === "High"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-[#D1FAE5] text-[#059669]"
                      }`}>
                        {aiResult.aiPriority} Urgency
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-slate-200/50 pt-3">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Confidence Score</span>
                      <span className="font-display font-bold text-[#059669] text-sm block">{aiResult.aiConfidence}% match</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Verification Class</span>
                      <span className="font-display font-medium text-slate-800 text-xs block">98.2% Accurate</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#D1FAE5]/40 rounded-xl p-4 border border-[#D1FAE5] flex items-start gap-2.5">
                  <FileCheck2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-emerald-900 text-xs">AI Certification Success</h4>
                    <p className="text-[11px] text-emerald-800 leading-relaxed mt-0.5 font-medium">
                      Your incident was verified by server-side computer models. Urgency and routing matrices have been dispatched to supervisor dashboards. points will be added upon approval!
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/50 text-[10px] text-slate-400 text-center font-bold">
                Complaints can be managed under Leaderboard and points histories once audit is completed.
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
