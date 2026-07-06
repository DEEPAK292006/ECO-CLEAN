/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, LearningModule, Quiz, QuizQuestion } from "../types";
import { Award, BookOpen, Clock, ShieldCheck, CheckCircle2, ChevronRight, X, AlertCircle } from "lucide-react";

interface TrainingTabProps {
  user: User;
  onPointsAwarded: (newPoints: number, newLevel: string, newBadges: string[]) => void;
  triggerNotification: (title: string, text: string, type: "success" | "info" | "warning") => void;
}

export default function TrainingTab({ user, onPointsAwarded, triggerNotification }: TrainingTabProps) {
  const [modules, setModules] = useState<LearningModule[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Quiz Active State
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [activeModule, setActiveModule] = useState<LearningModule | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizFinished, setQuizFinished] = useState(false);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>(["mod-1"]); // Default pre-completed

  // AI Waste Scanner Sandbox States
  const [isDragActive, setIsDragActive] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any | null>(null);

  const handleSimulateScan = async (subjectName: string, queryKeywords: string) => {
    setIsScanning(true);
    setScanResult(null);

    try {
      const response = await fetch("/api/ai/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: queryKeywords, severity: "Medium" })
      });
      const result = await response.json();
      
      // Simulate real-time computer vision analysis delay
      setTimeout(() => {
        setScanResult({ ...result, subjectName });
        setIsScanning(false);
        triggerNotification(
          "AI Scan Successful", 
          `Identified '${subjectName}' as '${result.wasteType}' with ${result.confidence}% confidence.`, 
          "info"
        );
      }, 1500);
    } catch (err) {
      console.error(err);
      setIsScanning(false);
    }
  };

  const handleFileUpload = (file: File) => {
    handleSimulateScan(file.name, file.name + " uploaded waste file");
  };

  useEffect(() => {
    // Parallel fetch for modules and quizzes
    Promise.all([
      fetch("/api/quizzes").then(res => res.json()),
      // Modules are declared statically in server, we can fetch or use local replica
    ])
    .then(([quizData]) => {
      setQuizzes(quizData.quizzes || []);
      // Local replica of modules mapped from server database schema
      const staticModules: LearningModule[] = [
        {
          id: "mod-1",
          title: "Art of Segregation",
          difficulty: "Beginner",
          duration: "10 mins",
          description: "Learn the core guidelines of separating everyday garbage into Wet, Dry, and Domestic Hazardous categories to prevent landfill pileup.",
          thumbnailUrl: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=500",
          rewardPoints: 50
        },
        {
          id: "mod-2",
          title: "Waste to Water Lifecycle",
          difficulty: "Intermediate",
          duration: "15 mins",
          description: "Discover how greywater and organic municipal runoff is filtered, treated, and recycled into park irrigation and civic reuse channels.",
          thumbnailUrl: "https://images.unsplash.com/photo-1548824226-f50f926ff5ba?auto=format&fit=crop&q=80&w=500",
          rewardPoints: 100
        },
        {
          id: "mod-3",
          title: "E-Waste Safety Protocols",
          difficulty: "Advanced",
          duration: "20 mins",
          description: "Understand the heavy metals inside consumer electronics (lead, mercury, cadmium) and the safest municipal dropping channels.",
          thumbnailUrl: "https://images.unsplash.com/photo-1550009158-9ebf6d2d216c?auto=format&fit=crop&q=80&w=500",
          rewardPoints: 200
        },
        {
          id: "mod-4",
          title: "Composting Basics at Home",
          difficulty: "Beginner",
          duration: "12 mins",
          description: "An easy starter guide to managing raw kitchen scraps, maintaining moisture, adding carbon browns, and creating fertile community loam.",
          thumbnailUrl: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&q=80&w=500",
          rewardPoints: 50
        },
        {
          id: "mod-5",
          title: "Understanding Circular Economy",
          difficulty: "Intermediate",
          duration: "18 mins",
          description: "Explore the global concepts of zero-waste product lifecycles, material repurposing, clean manufacturing, and citizen-led loops.",
          thumbnailUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=500",
          rewardPoints: 100
        },
        {
          id: "mod-6",
          title: "Plastic Recycling Systems",
          difficulty: "Beginner",
          duration: "8 mins",
          description: "Unravel plastic codes 1 to 7 (PETE, HDPE, PVC, LDPE, PP, PS) and which specific plastics are safely recycled by city systems.",
          thumbnailUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=500",
          rewardPoints: 50
        }
      ];
      setModules(staticModules);
    })
    .catch(err => console.error("Error fetching education details:", err))
    .finally(() => setLoading(false));
  }, []);

  const startQuiz = (mod: LearningModule) => {
    const matchedQuiz = quizzes.find(q => q.moduleId === mod.id);
    if (!matchedQuiz) {
      alert("Quiz database under construction for this module. Try Art of Segregation!");
      return;
    }
    setActiveModule(mod);
    setActiveQuiz(matchedQuiz);
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setQuizFinished(false);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIdx
    }));
  };

  const handleNextQuestion = () => {
    if (!activeQuiz) return;
    if (currentQuestionIdx < activeQuiz.questions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      // Calculate score and submit to API
      submitQuizResults();
    }
  };

  const submitQuizResults = async () => {
    if (!activeQuiz || !activeModule) return;
    setSubmittingQuiz(true);
    
    // Calculate raw correct answers
    let correctCount = 0;
    activeQuiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correctCount += 1;
      }
    });

    try {
      const response = await fetch("/api/quizzes/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          moduleId: activeModule.id,
          score: correctCount,
          answersCount: activeQuiz.questions.length
        })
      });
      const data = await response.json();
      
      setQuizScore(correctCount);
      setQuizFinished(true);
      
      if (data.passed) {
        if (!completedModuleIds.includes(activeModule.id)) {
          setCompletedModuleIds(prev => [...prev, activeModule.id]);
        }
        onPointsAwarded(data.userPoints, data.userLevel, data.userBadges);
        triggerNotification(
          "Quiz Completed! 🎉", 
          `Passed '${activeModule.title}' with ${correctCount}/5! +${activeModule.rewardPoints} points added.`, 
          "success"
        );
      }
    } catch (err) {
      console.error("Error submitting quiz:", err);
      alert("Submission error, scoring fallback applied.");
      setQuizScore(correctCount);
      setQuizFinished(true);
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const closeQuizModal = () => {
    setActiveQuiz(null);
    setActiveModule(null);
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setQuizFinished(false);
  };

  return (
    <div className="space-y-6">
      {/* Academy Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-extrabold text-slate-900 tracking-tight">EcoClean Sustainability Academy</h2>
          <p className="text-slate-500 text-sm">Empower yourself with certified waste management courses and earn Eco Points.</p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl px-4 py-2 font-semibold text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 animate-pulse" />
          <span>Modules Completed: {completedModuleIds.length} of 6</span>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-500 text-sm">Loading course curriculum...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((mod) => {
            const isCompleted = completedModuleIds.includes(mod.id);
            return (
              <div key={mod.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                {/* Thumbnail Image */}
                <div className="h-44 relative bg-slate-200 overflow-hidden">
                  <img 
                    src={mod.thumbnailUrl} 
                    alt={mod.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover" 
                  />
                  {/* Category Difficulty Indicator */}
                  <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    {mod.difficulty}
                  </div>
                  {isCompleted && (
                    <div className="absolute top-3 right-3 bg-emerald-500 text-white rounded-full p-1 shadow-lg">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-slate-400 text-xs">
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {mod.duration}</span>
                      <span className="flex items-center gap-1 font-semibold text-emerald-600"><Award className="w-3.5 h-3.5" /> +{mod.rewardPoints} pts</span>
                    </div>
                    <h3 className="font-display font-bold text-slate-900 text-lg leading-tight">{mod.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">{mod.description}</p>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => startQuiz(mod)}
                      className={`w-full py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        isCompleted
                          ? "bg-slate-100 hover:bg-slate-200 text-slate-700"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/10"
                      }`}
                    >
                      <BookOpen className="w-4 h-4" />
                      {isCompleted ? "Retake Quiz (Passed)" : "Take Certification Quiz"}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* AI Smart Waste Scanner Sandbox */}
      <div className="bg-gradient-to-br from-indigo-950 to-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl space-y-6 relative overflow-hidden mt-8 border border-indigo-950" id="educational_ai_sandbox">
        {/* Background decorative glowing circles */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none" />

        <div className="space-y-1.5 max-w-xl">
          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full uppercase tracking-widest inline-block">
            Smart Lab Sandbox
          </span>
          <h3 className="font-display font-extrabold text-xl md:text-2xl tracking-tight">EcoClean AI Waste Classifier</h3>
          <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
            Test our computer vision segregation engine. Drop a local photo, snap an object, or choose from our warehouse sample catalog to calculate real-time material confidence and proper municipal disposal pathways.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Left panel: upload or select warehouse item */}
          <div className="space-y-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Option A: Choose a Virtual Sample</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { name: "Crushed Plastic Water Bottle", icon: "🥤", keywords: "plastic bottle, crumpled cup" },
                { name: "Swollen Lithium Phone Battery", icon: "🔋", keywords: "laptop phone battery, swollen lipo" },
                { name: "Rotting Apple & Vegetable Scraps", icon: "🍎", keywords: "rotten kitchen vegetable food" },
                { name: "Bundled Corrugated Cardboard", icon: "📦", keywords: "paper cardboard packing box" },
                { name: "Rusty Iron Construction Rebar", icon: "🔩", keywords: "iron metal rebar construction debris" },
                { name: "Shattered Glass Pickle Jar", icon: "🫙", keywords: "broken pickle jar glass" }
              ].map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleSimulateScan(item.name, item.keywords)}
                  className="bg-white/5 border border-white/10 hover:border-emerald-500/40 p-3 rounded-2xl text-center hover:bg-white/10 transition-all cursor-pointer space-y-1"
                >
                  <span className="text-2xl block">{item.icon}</span>
                  <span className="text-[10px] font-bold text-slate-200 block truncate">{item.name}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center my-4">
              <hr className="flex-1 border-white/10" />
              <span className="px-3 text-[10px] font-bold text-slate-400 uppercase">Or Option B: Upload Local File</span>
              <hr className="flex-1 border-white/10" />
            </div>

            {/* Drag & Drop File Upload Zone */}
            <div 
              onDragOver={(e) => { e.preventDefault(); setIsDragActive(true); }}
              onDragLeave={() => setIsDragActive(false)}
              onDrop={(e) => { e.preventDefault(); setIsDragActive(false); if (e.dataTransfer.files?.[0]) handleFileUpload(e.dataTransfer.files[0]); }}
              onClick={() => document.getElementById("sandbox_file_input")?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-colors space-y-2 ${
                isDragActive ? "border-emerald-500 bg-emerald-500/10" : "border-white/10 bg-white/5 hover:border-emerald-500/30"
              }`}
            >
              <input 
                id="sandbox_file_input" 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])} 
              />
              <div className="w-10 h-10 rounded-full bg-white/5 mx-auto flex items-center justify-center border border-white/10">
                <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-200">Drag & Drop Image or Click to Browse</p>
                <p className="text-[10px] text-slate-500">Supports PNG, JPG, WEBP up to 5MB</p>
              </div>
            </div>
          </div>

          {/* Right panel: Live Scanning state vs Results */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 min-h-[300px] flex flex-col justify-center items-center relative overflow-hidden">
            {isScanning ? (
              <div className="text-center space-y-4">
                <div className="relative">
                  {/* Glowing scan ring */}
                  <div className="w-20 h-20 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
                  {/* Glowing grid pulse */}
                  <div className="absolute inset-0 flex items-center justify-center animate-pulse text-2xl">📸</div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-emerald-400 animate-pulse tracking-widest uppercase">Initializing EcoClean AI</p>
                  <p className="text-[10px] text-slate-400">Extracting pixel arrays and matching material spectral patterns...</p>
                </div>
              </div>
            ) : scanResult ? (
              <div className="w-full space-y-4">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded uppercase">
                      Analysis Complete
                    </span>
                    <h4 className="font-display font-extrabold text-base text-slate-100 mt-1">
                      {scanResult.subjectName || "Uploaded waste file"}
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded uppercase">
                      Class: {scanResult.wasteType}
                    </span>
                  </div>
                </div>

                {/* Score Meters */}
                <div className="grid grid-cols-2 gap-3 bg-white/5 p-4 rounded-2xl">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">AI Match Confidence</span>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="font-display font-extrabold text-lg text-emerald-400">{scanResult.confidence}%</div>
                      {/* confidence mini bar */}
                      <div className="flex-1 bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${scanResult.confidence}%` }} />
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Civic Hazard Level</span>
                    <span className={`text-xs font-extrabold mt-1 inline-block px-2.5 py-0.5 rounded uppercase ${
                      scanResult.priority === "Critical" ? "bg-red-500/20 text-red-400" :
                      scanResult.priority === "High" ? "bg-orange-500/20 text-orange-400" :
                      scanResult.priority === "Medium" ? "bg-amber-500/20 text-amber-400" : "bg-slate-500/20 text-slate-400"
                    }`}>
                      🚨 {scanResult.priority} Urgent
                    </span>
                  </div>
                </div>

                {/* Directions */}
                <div className="space-y-1 bg-white/5 p-4 rounded-2xl border border-white/5">
                  <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block">Municipal Sorting Rule</span>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium">
                    {scanResult.instructions}
                  </p>
                </div>

                <button
                  onClick={() => setScanResult(null)}
                  className="w-full py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-slate-300 text-[10px] font-bold rounded-xl transition-all cursor-pointer"
                >
                  Reset AI Lens
                </button>
              </div>
            ) : (
              <div className="text-center space-y-1.5 max-w-xs text-slate-400">
                <svg className="w-12 h-12 text-slate-600 mx-auto" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                </svg>
                <p className="font-extrabold text-slate-300 text-xs">AI Camera Feed Stale</p>
                <p className="text-[10px] text-slate-500">Pick any warehouse sample on the left or drop a photograph to calculate live computer vision metadata.</p>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Interactive Quiz System Modal Overlays */}
      {activeQuiz && activeModule && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-slate-900 px-5 py-4 text-white flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Course Certification Quiz</span>
                <h3 className="font-display font-bold text-base leading-tight">{activeModule.title}</h3>
              </div>
              <button onClick={closeQuizModal} className="text-slate-400 hover:text-white transition-colors cursor-pointer p-1 rounded-full hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quiz Body */}
            <div className="p-6 flex-1">
              {!quizFinished ? (
                // Active Question Wizard View
                <div className="space-y-6">
                  {/* Progress Indicators */}
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    <span>Question {currentQuestionIdx + 1} of {activeQuiz.questions.length}</span>
                    <span className="text-emerald-600">Points available: {activeModule.rewardPoints} pts</span>
                  </div>
                  
                  {/* Progress Line */}
                  <div className="w-full bg-slate-100 rounded-full h-1">
                    <div 
                      className="bg-emerald-600 h-1 rounded-full transition-all duration-300" 
                      style={{ width: `${((currentQuestionIdx + 1) / activeQuiz.questions.length) * 100}%` }} 
                    />
                  </div>

                  {/* Current Question Statement */}
                  <div className="space-y-4">
                    <h4 className="font-display font-bold text-slate-800 text-base leading-snug">
                      {activeQuiz.questions[currentQuestionIdx].text}
                    </h4>
                    
                    {/* Option Cards */}
                    <div className="space-y-2.5">
                      {activeQuiz.questions[currentQuestionIdx].options.map((option, idx) => {
                        const questionId = activeQuiz.questions[currentQuestionIdx].id;
                        const isSelected = selectedAnswers[questionId] === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectOption(questionId, idx)}
                            className={`w-full text-left p-3.5 border rounded-xl text-xs font-medium transition-all flex items-center justify-between gap-3 cursor-pointer ${
                              isSelected
                                ? "border-emerald-600 bg-emerald-50 text-emerald-900 shadow-md shadow-emerald-600/5 font-semibold"
                                : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700"
                            }`}
                          >
                            <span>{option}</span>
                            <div className={`w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                              isSelected ? "border-emerald-600 bg-emerald-600" : "border-slate-300"
                            }`}>
                              {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Navigator Footer */}
                  <div className="flex justify-end pt-3">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      disabled={selectedAnswers[activeQuiz.questions[currentQuestionIdx].id] === undefined || submittingQuiz}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/20 disabled:opacity-50 cursor-pointer"
                    >
                      {submittingQuiz 
                        ? "Submitting Results..." 
                        : currentQuestionIdx === activeQuiz.questions.length - 1 
                          ? "Submit Quiz" 
                          : "Next Question &rarr;"}
                    </button>
                  </div>
                </div>
              ) : (
                // Quiz Scoring and Results summary card
                <div className="text-center py-4 space-y-6">
                  {quizScore >= 4 ? (
                    <div className="space-y-2">
                      <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border-4 border-emerald-50">
                        <ShieldCheck className="w-10 h-10" />
                      </div>
                      <h4 className="font-display font-extrabold text-slate-900 text-xl">Certification Approved! 🎉</h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Amazing job! You scored <span className="font-bold text-slate-800">{quizScore}/5</span>. Your proper training earns you points and badges.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto border-4 border-amber-50">
                        <AlertCircle className="w-10 h-10" />
                      </div>
                      <h4 className="font-display font-extrabold text-slate-900 text-xl">Certification Incomplete</h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        You scored <span className="font-bold text-slate-800">{quizScore}/5</span>. A minimum score of <span className="font-bold text-slate-800">4/5 (80%)</span> is required to pass and claim rewards.
                      </p>
                    </div>
                  )}

                  {/* Point summary stats */}
                  <div className="bg-slate-50 p-4 rounded-xl max-w-xs mx-auto grid grid-cols-2 divide-x divide-slate-100">
                    <div className="text-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Score Earned</span>
                      <span className="font-display font-bold text-lg text-slate-800">{quizScore * 20}%</span>
                    </div>
                    <div className="text-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Points Granted</span>
                      <span className="font-display font-bold text-lg text-emerald-600">
                        {quizScore >= 4 ? `+${activeModule.rewardPoints}` : "0"} pts
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 flex gap-3 justify-center">
                    <button
                      type="button"
                      onClick={closeQuizModal}
                      className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                    >
                      Close Academy
                    </button>
                    {quizScore < 4 && (
                      <button
                        type="button"
                        onClick={() => startQuiz(activeModule)}
                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-lg shadow-emerald-600/10 cursor-pointer"
                      >
                        Try Again
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}
