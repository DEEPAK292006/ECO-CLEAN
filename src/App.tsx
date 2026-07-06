/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, AppNotification } from "./types";
import AuthLayout from "./components/AuthLayout";
import DashboardTab from "./components/DashboardTab";
import TrainingTab from "./components/TrainingTab";
import MarketplaceTab from "./components/MarketplaceTab";
import TrackingTab from "./components/TrackingTab";
import FacilitiesTab from "./components/FacilitiesTab";
import ReportingTab from "./components/ReportingTab";
import AboutTab from "./components/AboutTab";
import LeaderboardTab from "./components/LeaderboardTab";
import AdminTab from "./components/AdminTab";

import { 
  LayoutDashboard, 
  BookOpen, 
  ShoppingBag, 
  Navigation, 
  MapPin, 
  AlertTriangle, 
  Trophy, 
  Info, 
  ShieldCheck, 
  LogOut, 
  Bell, 
  X, 
  Sparkles,
  Menu,
  Sun,
  Moon
} from "lucide-react";

type ActiveTab = 
  | "dashboard" 
  | "academy" 
  | "marketplace" 
  | "tracking" 
  | "facilities" 
  | "reporting" 
  | "leaderboard" 
  | "about" 
  | "admin";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const savedTheme = localStorage.getItem("theme");
    return (savedTheme as "light" | "dark") || "light";
  });

  // Synchronize Theme Mode with root html element
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [toast, setToast] = useState<{ title: string; text: string; type: "success" | "info" | "warning" } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Poll notifications from API every 5 seconds
  useEffect(() => {
    if (!user) return;
    
    const fetchNotifs = () => {
      fetch(`/api/notifications?userId=${user.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.notifications) {
            setNotifications(data.notifications);
            setUnreadCount(data.notifications.filter((n: AppNotification) => !n.read).length);
          }
        })
        .catch(err => console.error("Error loading notifications:", err));
    };

    fetchNotifs();
    const interval = setInterval(fetchNotifs, 5000);
    return () => clearInterval(interval);
  }, [user]);

  // Handle local trigger notifications (Toasts)
  const triggerNotification = (title: string, text: string, type: "success" | "info" | "warning") => {
    setToast({ title, text, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);

    // Push simulated notification to API database
    if (user) {
      fetch("/api/notifications/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          title,
          text,
          type
        })
      }).catch(err => console.error("Error writing simulated notifications:", err));
    }
  };

  const markNotificationsRead = async () => {
    if (!user || unreadCount === 0) return;
    try {
      await fetch("/api/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id })
      });
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  // Callback to sync reward balances on Quiz completion
  const handlePointsAwarded = (newPoints: number, newLevel: string, newBadges: string[]) => {
    if (!user) return;
    setUser(prev => prev ? {
      ...prev,
      points: newPoints,
      level: newLevel,
      badges: newBadges
    } : null);
  };

  // Callback to sync reward balances on Marketplace Purchases
  const handlePurchaseComplete = (newPoints: number) => {
    if (!user) return;
    setUser(prev => prev ? { ...prev, points: newPoints } : null);
    triggerNotification(
      "Redemption Successful! 📦",
      "Your order is verified. Dispatch vehicles will drop it off shortly.",
      "success"
    );
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab("dashboard");
    triggerNotification("Logged Out", "Goodbye! Keep supporting green segregations.", "info");
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-bg-page text-text-body font-sans flex items-center justify-center py-10 px-4 relative overflow-hidden transition-colors duration-300">
        {/* Abstract futuristic grid/glow vectors */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-100 dark:bg-emerald-950/20 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/3 transition-colors" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-100 dark:bg-indigo-950/20 rounded-full blur-3xl opacity-50 translate-y-1/2 -translate-x-1/3 transition-colors" />
        
        <AuthLayout 
          onLoginSuccess={(loggedUser) => {
            setUser(loggedUser);
            triggerNotification(
              "Welcome Back! 👋", 
              `Logged in as ${loggedUser.fullName} (Ward ${loggedUser.wardNumber})`, 
              "success"
            );
          }} 
        />
      </div>
    );
  }

  // Sidebar link details
  const navLinks = [
    { id: "dashboard" as const, label: "My Dashboard", icon: LayoutDashboard },
    { id: "academy" as const, label: "Eco Academy", icon: BookOpen },
    { id: "marketplace" as const, label: "Eco Marketplace", icon: ShoppingBag },
    { id: "tracking" as const, label: "Fleet Telemetry", icon: Navigation },
    { id: "facilities" as const, label: "Dropoff Stations", icon: MapPin },
    { id: "reporting" as const, label: "Report Trash", icon: AlertTriangle },
    { id: "leaderboard" as const, label: "Milestones", icon: Trophy },
    { id: "about" as const, label: "Our Mission", icon: Info },
  ];

  return (
    <div className="min-h-screen bg-bg-page text-text-body font-sans flex flex-col transition-colors duration-300">
      
      {/* Dynamic Floating Toast Alerts */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-bg-card rounded-2xl shadow-2xl border border-border-base p-4 animate-slide-in flex items-start gap-3 transition-colors duration-300">
          <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${
            toast.type === "success" 
              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400" 
              : toast.type === "warning" 
                ? "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400" 
                : "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400"
          }`}>
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="flex-1 space-y-1">
            <h4 className="font-display font-bold text-text-title text-sm">{toast.title}</h4>
            <p className="text-xs text-text-muted leading-snug">{toast.text}</p>
          </div>
          <button onClick={() => setToast(null)} className="text-text-muted hover:text-text-title cursor-pointer transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Core Header Bar */}
      <header className="bg-bg-header border-b border-border-base sticky top-0 z-30 px-5 py-3 flex items-center justify-between transition-colors duration-300">
        <div className="flex items-center gap-3">
          {/* Mobile hamburger menu */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg border border-border-base text-text-muted hover:bg-bg-hover md:hidden cursor-pointer transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#059669] rounded-lg flex items-center justify-center shadow-md">
              <div className="w-4 h-4 bg-white dark:bg-slate-900 rounded-sm rotate-45" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-text-title text-base tracking-tight transition-colors">EcoClean</h1>
              <p className="text-[9px] text-text-muted font-bold uppercase tracking-widest leading-none mt-0.5 transition-colors">Municipal Ward Portal</p>
            </div>
          </div>
        </div>

        {/* Action Widgets */}
        <div className="flex items-center gap-3 sm:gap-4">
          
          {/* Government Endorsement Tag */}
          <span className="hidden lg:inline-block px-2.5 py-1 bg-bg-page border border-border-base text-text-muted text-[10px] font-bold rounded-lg uppercase tracking-wider transition-colors">
            Smart City Initiative &bull; Ward {user.wardNumber}
          </span>

          {/* System-wide Theme Toggle Button */}
          <button
            onClick={() => setTheme(prev => prev === "light" ? "dark" : "light")}
            className="p-2 bg-bg-page hover:bg-bg-hover rounded-xl border border-border-base text-text-title cursor-pointer transition-colors flex items-center justify-center shadow-xs"
            title={theme === "light" ? "Switch to Deep Navy Mode" : "Switch to Light Mode"}
            aria-label="Toggle dark mode"
          >
            {theme === "light" ? (
              <Moon className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400" />
            ) : (
              <Sun className="w-4.5 h-4.5 text-amber-500" />
            )}
          </button>

          {/* Points indicator */}
          <div className="bg-[#D1FAE5]/40 dark:bg-emerald-950/20 border border-[#D1FAE5] dark:border-emerald-800/40 rounded-xl px-3 py-1.5 flex items-center gap-1.5 shadow-xs transition-colors">
            <Trophy className="w-4 h-4 text-[#059669] dark:text-emerald-400" />
            <span className="text-[#059669] dark:text-emerald-400 text-xs font-bold font-display">{user.points} pts</span>
          </div>

          {/* Notifications Trigger */}
          <div className="relative">
            <button
              onClick={() => {
                setIsNotifOpen(!isNotifOpen);
                if (!isNotifOpen) markNotificationsRead();
              }}
              className="p-2 bg-bg-page hover:bg-bg-hover rounded-xl border border-border-base text-text-title cursor-pointer relative transition-colors"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse border border-white" />
              )}
            </button>

            {/* Notifications Drops Pane */}
            {isNotifOpen && (
              <div className="absolute right-0 mt-2.5 w-80 bg-bg-card rounded-2xl shadow-2xl border border-border-base p-4 z-40 max-h-[400px] overflow-y-auto transition-colors duration-300">
                <div className="flex justify-between items-center border-b border-border-base pb-2 mb-3">
                  <h4 className="font-display font-bold text-text-title text-sm">Notifications</h4>
                  <button onClick={() => setIsNotifOpen(false)} className="text-text-muted hover:text-text-title cursor-pointer transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {notifications.length === 0 ? (
                  <div className="text-center py-8 text-text-muted text-xs">No notifications yet.</div>
                ) : (
                  <div className="space-y-3">
                    {notifications.map((notif) => (
                      <div key={notif.id} className={`p-2.5 rounded-xl text-xs space-y-1 border ${
                        notif.read 
                          ? "border-border-base/40 bg-bg-page/40" 
                          : "border-emerald-500/20 bg-emerald-500/10 text-emerald-100"
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-text-title leading-tight">{notif.title}</span>
                          <span className="text-[9px] text-text-muted">{notif.time}</span>
                        </div>
                        <p className="text-text-muted leading-relaxed text-[11px]">{notif.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Citizen Avatar Display */}
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-[#D1FAE5] dark:bg-emerald-950/40 border border-[#059669] text-[#059669] dark:text-emerald-400 font-display font-bold flex items-center justify-center shrink-0">
              {user.fullName.substring(0, 2).toUpperCase()}
            </div>
            <div className="hidden md:block">
              <div className="font-bold text-text-title text-xs leading-tight">{user.fullName}</div>
              <div className="text-[10px] text-text-muted font-semibold">{user.role === "admin" ? "Supervisor" : "Citizen Agent"}</div>
            </div>
          </div>

        </div>
      </header>

      {/* Main Core Body Container */}
      <div className="flex-1 flex flex-col md:flex-row relative">
        
        {/* Desktop Side Navigation Panel */}
        <aside className={`w-64 bg-bg-sidebar border-r border-border-base p-5 flex flex-col justify-between shrink-0 h-[calc(100vh-61px)] sticky top-[61px] z-20 transition-colors duration-300 ${
          mobileMenuOpen ? "fixed inset-y-0 left-0 top-[61px] h-auto shadow-2xl block bg-bg-sidebar" : "hidden md:flex"
        }`}>
          <div className="space-y-6">
            {/* Nav Menu */}
            <nav className="space-y-1.5">
              <span className="text-[9px] font-bold text-text-muted uppercase tracking-widest block px-2.5 mb-2">Workspace Navigation</span>
              
              {navLinks.map((link) => {
                const IconComp = link.icon;
                const isSelected = activeTab === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => {
                      setActiveTab(link.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${
                      isSelected
                        ? "bg-[#059669] text-white shadow-md shadow-emerald-600/10 font-bold"
                        : "text-text-muted hover:text-text-title hover:bg-bg-hover"
                    }`}
                  >
                    <IconComp className="w-4.5 h-4.5" />
                    <span>{link.label}</span>
                  </button>
                );
              })}

              {/* Exclusive Admin Dashboard Panel Link */}
              {user.role === "admin" && (
                <button
                  onClick={() => {
                    setActiveTab("admin");
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left mt-3 border cursor-pointer ${
                    activeTab === "admin"
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                      : "border-indigo-800/40 dark:border-indigo-950/40 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-800 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30"
                  }`}
                >
                  <ShieldCheck className="w-4.5 h-4.5" />
                  <span>Supervisor Console</span>
                </button>
              )}
            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className="pt-4 border-t border-border-base transition-colors">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-text-muted hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
            >
              <LogOut className="w-4.5 h-4.5" />
              <span>Sign Out Account</span>
            </button>
          </div>
        </aside>

        {/* Right Tab Content View Stage */}
        <main className="flex-1 p-5 md:p-8 max-w-6xl mx-auto w-full">
          {activeTab === "dashboard" && (
            <DashboardTab 
              user={user} 
              onNavigate={(tabId) => setActiveTab(tabId as any)} 
            />
          )}

          {activeTab === "academy" && (
            <TrainingTab 
              user={user} 
              onPointsAwarded={handlePointsAwarded}
              triggerNotification={triggerNotification}
            />
          )}

          {activeTab === "marketplace" && (
            <MarketplaceTab 
              user={user} 
              onPurchaseComplete={handlePurchaseComplete}
              triggerNotification={triggerNotification}
            />
          )}

          {activeTab === "tracking" && <TrackingTab />}

          {activeTab === "facilities" && <FacilitiesTab />}

          {activeTab === "reporting" && (
            <ReportingTab 
              user={user} 
              onReportSubmitted={() => {
                // Fetch fresh user profile details silently from server to sync points balance!
                fetch(`/api/admin/users`)
                  .then(res => res.json())
                  .then(data => {
                    const freshSelf = data.users?.find((u: User) => u.id === user.id);
                    if (freshSelf) {
                      handlePointsAwarded(freshSelf.points, freshSelf.level, freshSelf.badges);
                    }
                  })
                  .catch(err => console.error("Error refreshing profile stats:", err));
              }}
              triggerNotification={triggerNotification}
            />
          )}

          {activeTab === "leaderboard" && <LeaderboardTab user={user} />}

          {activeTab === "about" && <AboutTab />}

          {activeTab === "admin" && user.role === "admin" && (
            <AdminTab 
              user={user} 
              triggerNotification={triggerNotification} 
            />
          )}
        </main>

      </div>
    </div>
  );
}
