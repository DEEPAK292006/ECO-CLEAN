/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, IllegalDumpingReport, Facility, WasteTruck, MarketplaceProduct, Order } from "../types";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from "recharts";
import { 
  ShieldAlert, 
  FileCheck2, 
  CheckCircle, 
  XCircle, 
  Users, 
  Trash2, 
  Award, 
  Leaf, 
  Sparkles,
  RefreshCw,
  Edit3,
  Plus,
  Truck,
  Store,
  MapPin,
  UserX,
  UserCheck,
  Activity,
  Check,
  ShoppingBag,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AdminTabProps {
  user: User;
  triggerNotification: (title: string, text: string, type: "success" | "info" | "warning") => void;
}

export default function AdminTab({ user, triggerNotification }: AdminTabProps) {
  // Navigation & Loading States
  const [adminSubTab, setAdminSubTab] = useState<"overview" | "users" | "facilities" | "fleet" | "marketplace">("overview");
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  // Core Data Lists
  const [stats, setStats] = useState<any | null>(null);
  const [reports, setReports] = useState<IllegalDumpingReport[]>([]);
  const [citizens, setCitizens] = useState<User[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [trucks, setTrucks] = useState<WasteTruck[]>([]);
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Selection states for editors
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [selectedTruck, setSelectedTruck] = useState<WasteTruck | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<MarketplaceProduct | null>(null);

  // Form states
  const [isAddingFacility, setIsAddingFacility] = useState(false);
  const [facilityForm, setFacilityForm] = useState({
    name: "",
    type: "Elite Recycling Hub",
    distance: "0.5 km",
    status: "Open" as "Open" | "Closed",
    description: "",
    address: ""
  });

  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [productForm, setProductForm] = useState({
    name: "",
    price: 15,
    pointsCost: 150,
    imageUrl: "",
    description: "",
    stock: 15
  });

  const [marketplaceSubTab, setMarketplaceSubTab] = useState<"products" | "orders">("products");

  // Load everything from backend
  const loadAdminTelemetry = () => {
    setLoading(true);
    Promise.all([
      fetch("/api/admin/stats").then(res => res.json()),
      fetch("/api/reports").then(res => res.json()),
      fetch("/api/admin/users").then(res => res.json()),
      fetch("/api/facilities").then(res => res.json()),
      fetch("/api/trucks").then(res => res.json()),
      fetch("/api/marketplace/products").then(res => res.json()),
      fetch("/api/admin/orders").then(res => res.json())
    ])
    .then(([statsData, reportsData, usersData, facilitiesData, trucksData, productsData, ordersData]) => {
      setStats(statsData);
      setReports(reportsData.reports || []);
      setCitizens(usersData.users || []);
      setFacilities(facilitiesData.facilities || []);
      setTrucks(trucksData.trucks || []);
      setProducts(productsData.products || []);
      setOrders(ordersData.orders || []);
    })
    .catch(err => console.error("Error loading admin stats:", err))
    .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAdminTelemetry();
  }, []);

  // Action handlers
  const handleReviewReport = async (reportId: string, status: "Approved" | "Rejected") => {
    setReviewingId(reportId);
    try {
      const response = await fetch("/api/reports/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, status })
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Review submission failed.");
      }

      triggerNotification(
        "Report Audited", 
        `Incident has been marked ${status}. User points and levels updated.`, 
        status === "Approved" ? "success" : "warning"
      );
      
      loadAdminTelemetry();
    } catch (err: any) {
      alert(err.message || "An error occurred.");
    } finally {
      setReviewingId(null);
    }
  };

  // 1. User management
  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      const response = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selectedUser)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to edit user");

      triggerNotification("Account Modified", `${selectedUser.fullName}'s profile and credentials successfully updated.`, "success");
      setSelectedUser(null);
      loadAdminTelemetry();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleToggleDeactivate = async (citizenId: string, deactivate: boolean) => {
    try {
      const response = await fetch(`/api/admin/users/${citizenId}/deactivate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deactivate })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to toggle account state");

      triggerNotification(
        deactivate ? "Account Deactivated" : "Account Reactivated", 
        `Citizen account is now ${deactivate ? 'deactivated' : 'fully active'} in district database.`, 
        deactivate ? "warning" : "success"
      );
      
      if (selectedUser && selectedUser.id === citizenId) {
        setSelectedUser({ ...selectedUser, deactivated: deactivate } as any);
      }
      loadAdminTelemetry();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 2. Facilities
  const handleFacilitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = !!selectedFacility;
    const url = isEdit ? `/api/admin/facilities/${selectedFacility.id}` : "/api/admin/facilities";
    const method = isEdit ? "PUT" : "POST";
    const payload = isEdit ? selectedFacility : facilityForm;

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to save facility");

      triggerNotification(
        isEdit ? "Facility Updated" : "Facility Registered", 
        `Facility '${payload.name}' is now active on the citizen map.`, 
        "success"
      );
      
      setIsAddingFacility(false);
      setSelectedFacility(null);
      setFacilityForm({
        name: "",
        type: "Elite Recycling Hub",
        distance: "0.5 km",
        status: "Open",
        description: "",
        address: ""
      });
      loadAdminTelemetry();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteFacility = async (facId: string) => {
    if (!confirm("Are you sure you want to retire this facility?")) return;
    try {
      const response = await fetch(`/api/admin/facilities/${facId}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Deletion failed");

      triggerNotification("Facility Retired", "The location was permanently removed from district registers.", "warning");
      loadAdminTelemetry();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 3. Fleet
  const handleTruckSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTruck) return;

    try {
      const response = await fetch(`/api/admin/trucks/${selectedTruck.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selectedTruck)
      });
      if (!response.ok) throw new Error("Route update failed");

      triggerNotification("Fleet Dispatched", `Truck route logs and milestones for driver ${selectedTruck.driverName} updated.`, "success");
      setSelectedTruck(null);
      loadAdminTelemetry();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 4. Products & Orders
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = !!selectedProduct;
    const url = isEdit ? `/api/admin/products/${selectedProduct.id}` : "/api/admin/products";
    const method = isEdit ? "PUT" : "POST";
    const payload = isEdit ? selectedProduct : productForm;

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("Product modification failed");

      triggerNotification(
        isEdit ? "Product Modified" : "Product Enlisted",
        `Catalog item successfully published with active stock tracking.`,
        "success"
      );

      setIsAddingProduct(false);
      setSelectedProduct(null);
      setProductForm({
        name: "",
        price: 15,
        pointsCost: 150,
        imageUrl: "",
        description: "",
        stock: 15
      });
      loadAdminTelemetry();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: "Pending" | "Delivered") => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error("Failed to change order state");

      triggerNotification("Order Fulfilled", "Citizen points reward dispatch log cleared as delivered.", "success");
      loadAdminTelemetry();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Recharts static records for monthly trends
  const wasteData = [
    { month: "Jan", wetWaste: 140, plastic: 45, paper: 30, hazardous: 5 },
    { month: "Feb", wetWaste: 165, plastic: 52, paper: 38, hazardous: 8 },
    { month: "Mar", wetWaste: 180, plastic: 58, paper: 42, hazardous: 6 },
    { month: "Apr", wetWaste: 195, plastic: 65, paper: 45, hazardous: 12 },
    { month: "May", wetWaste: 220, plastic: 78, paper: 50, hazardous: 15 },
    { month: "Jun", wetWaste: 245, plastic: 85, paper: 58, hazardous: 18 }
  ];

  const participationData = [
    { month: "Jan", accounts: 1100, co2Saved: 12.4 },
    { month: "Feb", accounts: 1350, co2Saved: 16.8 },
    { month: "Mar", accounts: 1700, co2Saved: 21.2 },
    { month: "Apr", accounts: 2100, co2Saved: 28.5 },
    { month: "May", accounts: 2350, co2Saved: 32.1 },
    { month: "Jun", accounts: 2500, co2Saved: 34.5 }
  ];

  const pendingReports = reports.filter(r => r.status === "Pending");
  const completedReports = reports.filter(r => r.status !== "Pending");

  return (
    <div className="space-y-8" id="admin_tab_root">
      
      {/* Supervisor Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <h2 className="text-2xl font-display font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-7 h-7 text-emerald-600 shrink-0" />
            <span>Supervisor Administration Console</span>
          </h2>
          <p className="text-slate-500 text-sm">Review citizen complaints, manage municipal recycling assets, optimize trucks, and track marketplace redemptions.</p>
        </div>
        
        <button
          onClick={loadAdminTelemetry}
          className="p-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs bg-white transition-colors"
        >
          <RefreshCw className="w-4 h-4 text-slate-400" />
          <span>Sync District Telemetry</span>
        </button>
      </div>

      {/* Admin Module Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-1">
        <button
          onClick={() => setAdminSubTab("overview")}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl flex items-center gap-1.5 cursor-pointer border-b-2 transition-all ${adminSubTab === "overview" ? "border-emerald-600 text-emerald-600 bg-emerald-50/50" : "border-transparent text-slate-500 hover:text-slate-900"}`}
        >
          <Activity className="w-4 h-4" />
          <span>Overview & Audits</span>
          {pendingReports.length > 0 && (
            <span className="bg-amber-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold ml-1">{pendingReports.length}</span>
          )}
        </button>

        <button
          onClick={() => setAdminSubTab("users")}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl flex items-center gap-1.5 cursor-pointer border-b-2 transition-all ${adminSubTab === "users" ? "border-emerald-600 text-emerald-600 bg-emerald-50/50" : "border-transparent text-slate-500 hover:text-slate-900"}`}
        >
          <Users className="w-4 h-4" />
          <span>User Directory</span>
        </button>

        <button
          onClick={() => setAdminSubTab("facilities")}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl flex items-center gap-1.5 cursor-pointer border-b-2 transition-all ${adminSubTab === "facilities" ? "border-emerald-600 text-emerald-600 bg-emerald-50/50" : "border-transparent text-slate-500 hover:text-slate-900"}`}
        >
          <MapPin className="w-4 h-4" />
          <span>Recycling Facilities</span>
        </button>

        <button
          onClick={() => setAdminSubTab("fleet")}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl flex items-center gap-1.5 cursor-pointer border-b-2 transition-all ${adminSubTab === "fleet" ? "border-emerald-600 text-emerald-600 bg-emerald-50/50" : "border-transparent text-slate-500 hover:text-slate-900"}`}
        >
          <Truck className="w-4 h-4" />
          <span>Waste Truck Fleet</span>
        </button>

        <button
          onClick={() => setAdminSubTab("marketplace")}
          className={`px-4 py-2 text-xs font-bold rounded-t-xl flex items-center gap-1.5 cursor-pointer border-b-2 transition-all ${adminSubTab === "marketplace" ? "border-emerald-600 text-emerald-600 bg-emerald-50/50" : "border-transparent text-slate-500 hover:text-slate-900"}`}
        >
          <Store className="w-4 h-4" />
          <span>Shop & Orders</span>
        </button>
      </div>

      {loading || !stats ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-500 text-sm font-medium">Synchronizing central district databases...</span>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-8"
        >
          
          {/* 1. OVERVIEW & AUDITS SUB-TAB */}
          {adminSubTab === "overview" && (
            <div className="space-y-8">
              {/* Quick Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Citizen Directory</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-display font-extrabold text-slate-900">{stats.citizenCount}</span>
                    <span className="text-[10px] text-emerald-600 font-bold">+18% m/m</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block">Registered district ward profiles</span>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Carbon Neutral Savings</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-display font-extrabold text-slate-900">{stats.totalCarbonSaved} kg</span>
                    <span className="text-[10px] text-emerald-600 font-bold">Inland Offset</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block">From verified citizen recycling loops</span>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pending Dump Reports</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-display font-extrabold text-amber-600">{stats.pendingReportsCount}</span>
                    {stats.pendingReportsCount > 0 && (
                      <span className="w-2 h-2 bg-amber-500 rounded-full animate-ping" />
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 block">Awaiting physical supervisor verification</span>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active Fleet Size</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-display font-extrabold text-slate-900">{trucks.length}</span>
                    <span className="text-[10px] text-slate-500">Dispatch vehicles</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block">Actively monitoring municipal roads</span>
                </div>
              </div>

              {/* Incidents Audit Board */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Col (2/3): Pending Audits */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
                    <h3 className="font-display font-extrabold text-slate-900 text-sm">Illegal Dumping Audit Board ({pendingReports.length})</h3>
                    <span className="text-xs text-slate-400">Verifying submissions awards points and schedules cleanups</span>
                  </div>

                  {pendingReports.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center text-slate-500 text-xs shadow-sm space-y-2">
                      <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
                      <p className="font-extrabold text-slate-700 text-sm">District accounts are completely audited!</p>
                      <p className="text-[11px] text-slate-400 max-w-sm mx-auto">All active citizen complaints have been analyzed, and no outstanding reports require immediate verification.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingReports.map((row) => (
                        <div key={row.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col md:flex-row">
                          <img 
                            src={row.imageUrl} 
                            alt="Evidence" 
                            referrerPolicy="no-referrer"
                            className="w-full md:w-44 h-44 object-cover shrink-0" 
                          />
                          
                          <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                            <div className="space-y-1.5">
                              <div className="flex justify-between items-start gap-3">
                                <div>
                                  <h4 className="font-display font-bold text-slate-900 text-sm leading-tight">{row.location}</h4>
                                  <span className="text-[10px] text-slate-400 font-semibold">Filed by: {row.username}</span>
                                </div>
                                
                                <div className="text-right shrink-0">
                                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-lg block">
                                    AI Predict: {row.wasteType}
                                  </span>
                                  <span className="text-[9px] text-slate-400 font-semibold block mt-1">
                                    Confidence: {row.aiConfidence}% &bull; {row.aiPriority} priority
                                  </span>
                                </div>
                              </div>

                              <p className="text-xs text-slate-500 leading-relaxed">{row.description}</p>
                              
                              <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                                <span>Report Severity:</span>
                                <span className={`px-2 py-0.5 rounded font-bold uppercase text-[9px] ${
                                  row.severity === "Hazardous" ? "bg-red-100 text-red-700" :
                                  row.severity === "Large" ? "bg-orange-100 text-orange-700" :
                                  row.severity === "Medium" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"
                                }`}>{row.severity}</span>
                              </div>
                            </div>

                            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                              <button
                                disabled={reviewingId === row.id}
                                onClick={() => handleReviewReport(row.id, "Rejected")}
                                className="px-4 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Reject Complaint
                              </button>
                              
                              <button
                                disabled={reviewingId === row.id}
                                onClick={() => handleReviewReport(row.id, "Approved")}
                                className="px-5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-md shadow-emerald-600/10 disabled:opacity-50"
                              >
                                <CheckCircle className="w-3.5 h-3.5" /> Approve & Award points
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Col (1/3): Active Leaderboard Ward Overview */}
                <div className="space-y-4">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Ward Performance Ledger</span>
                  <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
                    {stats.wardLeaderboard?.map((ward: any, index: number) => (
                      <div key={ward.name} className="space-y-2 border-b border-slate-50 last:border-0 pb-3 last:pb-0">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-800">{index + 1}. {ward.name}</span>
                          <span className="font-mono text-emerald-600 font-bold">{ward.recycling + ward.compost} tons</span>
                        </div>
                        <div className="grid grid-cols-3 text-[10px] text-slate-400">
                          <div>♻️ Dry Rec: {ward.recycling}t</div>
                          <div>🍃 Organic: {ward.compost}t</div>
                          <div>👥 Active: {ward.activeCount}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recharts Analytics Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 border-t border-slate-100 pt-8">
                
                {/* Waste Composition collected BarChart */}
                <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
                  <div>
                    <h4 className="font-display font-extrabold text-slate-900 text-sm">Monthly Waste Segregation Metrics (Metric Tons)</h4>
                    <p className="text-slate-500 text-xs">Breakdown of organic versus plastic/metal sorting across active wards.</p>
                  </div>

                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={wasteData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <Tooltip contentStyle={{ fontSize: 11, borderRadius: 10, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                        <Bar dataKey="wetWaste" name="Organic Wet Waste" fill="#059669" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="plastic" name="Dry Recyclable Plastic" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="hazardous" name="Hazardous E-Waste" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Area chart showing Cumulative Carbon Saving and Citizens growth */}
                <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
                  <div>
                    <h4 className="font-display font-extrabold text-slate-900 text-sm">District Ecological Savings Progress (CO₂ Tons)</h4>
                    <p className="text-slate-500 text-xs">Aggregated cumulative environmental impact curve from community loops.</p>
                  </div>

                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={participationData}>
                        <defs>
                          <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <Tooltip contentStyle={{ fontSize: 11, borderRadius: 10, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                        <Area type="monotone" dataKey="co2Saved" name="CO₂ Tons Saved" stroke="#10B981" fillOpacity={1} fill="url(#colorCo2)" strokeWidth={2.5} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. USER MANAGEMENT TAB */}
          {adminSubTab === "users" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* User Directory List */}
              <div className="lg:col-span-2 space-y-4">
                <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
                  <h3 className="font-display font-extrabold text-slate-900 text-sm">Citizen Accounts Register</h3>
                  <span className="text-xs text-slate-400">{citizens.length} registered accounts</span>
                </div>

                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                  {citizens.map((citizen) => (
                    <div 
                      key={citizen.id} 
                      onClick={() => setSelectedUser(citizen)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                        selectedUser?.id === citizen.id 
                          ? "border-emerald-600 bg-emerald-50/20" 
                          : (citizen as any).deactivated 
                            ? "border-slate-200 bg-slate-50 opacity-60" 
                            : "border-slate-100 bg-white hover:border-slate-200 shadow-sm"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">{citizen.fullName}</span>
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${
                            citizen.role === "Supervisor" ? "bg-purple-100 text-purple-700" : "bg-emerald-100 text-emerald-700"
                          }`}>{citizen.role}</span>
                          {(citizen as any).deactivated && (
                            <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700 uppercase">Deactivated</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          {citizen.email} &bull; {citizen.phone || "No Phone"} &bull; Ward {citizen.wardNumber || "N/A"}
                        </div>
                        {citizen.badges && citizen.badges.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {citizen.badges.map(b => (
                              <span key={b} className="text-[8px] font-bold bg-amber-50 text-amber-700 border border-amber-100 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                                <Award className="w-2.5 h-2.5" />
                                <span>{b}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="text-left md:text-right shrink-0 flex md:flex-col justify-between items-center md:items-end gap-2 md:gap-0">
                        <div className="font-extrabold text-emerald-600 text-sm font-display">{citizen.points} pts</div>
                        <div className="text-[10px] text-slate-400 font-semibold">{citizen.level || "Bronze Beginner"}</div>
                        <span className="text-[10px] text-slate-400 font-bold underline flex items-center gap-0.5 mt-1 md:mt-2">
                          <span>Modify Profile</span>
                          <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected User Editor Card */}
              <div className="space-y-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Citizen Profile Editor</span>
                
                {selectedUser ? (
                  <form onSubmit={handleUpdateUser} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                      <h4 className="font-display font-extrabold text-slate-900 text-sm">Edit User: {selectedUser.fullName}</h4>
                      <span className="text-[10px] text-slate-400 font-medium font-mono">{selectedUser.id}</span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Display Name</label>
                      <input 
                        type="text" 
                        value={selectedUser.fullName || ""}
                        onChange={(e) => setSelectedUser({ ...selectedUser, fullName: e.target.value })}
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                      <input 
                        type="email" 
                        value={selectedUser.email || ""}
                        onChange={(e) => setSelectedUser({ ...selectedUser, email: e.target.value })}
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone</label>
                        <input 
                          type="text" 
                          value={selectedUser.phone || ""}
                          onChange={(e) => setSelectedUser({ ...selectedUser, phone: e.target.value })}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ward Number</label>
                        <input 
                          type="text" 
                          value={selectedUser.wardNumber || ""}
                          onChange={(e) => setSelectedUser({ ...selectedUser, wardNumber: e.target.value })}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Physical Street Address</label>
                      <textarea 
                        rows={2}
                        value={selectedUser.address || ""}
                        onChange={(e) => setSelectedUser({ ...selectedUser, address: e.target.value })}
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Eco Points Wallet</label>
                        <input 
                          type="number" 
                          value={selectedUser.points}
                          onChange={(e) => setSelectedUser({ ...selectedUser, points: Number(e.target.value) })}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">System Role</label>
                        <select
                          value={selectedUser.role}
                          onChange={(e) => setSelectedUser({ ...selectedUser, role: e.target.value as any })}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white focus:border-emerald-600 focus:outline-hidden"
                        >
                          <option value="Citizen">Citizen</option>
                          <option value="Supervisor">Supervisor</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-slate-50">
                      {(selectedUser as any).deactivated ? (
                        <button
                          type="button"
                          onClick={() => handleToggleDeactivate(selectedUser.id, false)}
                          className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-xl flex-1 cursor-pointer transition-colors"
                        >
                          Activate
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleToggleDeactivate(selectedUser.id, true)}
                          className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-xl flex-1 cursor-pointer transition-colors"
                        >
                          Deactivate
                        </button>
                      )}

                      <button
                        type="submit"
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex-2 cursor-pointer shadow-md shadow-emerald-600/10 transition-colors"
                      >
                        Save Profiles
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="bg-slate-50 rounded-2xl border border-slate-100 p-8 text-center text-xs text-slate-400 space-y-1.5">
                    <UserX className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="font-bold text-slate-600">No Account Selected</p>
                    <p className="max-w-[200px] mx-auto text-[11px]">Click any user profile in the register directory to inspect logs, add points, or deactivate permissions.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. RECYCLING FACILITIES SUB-TAB */}
          {adminSubTab === "facilities" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Facilities Directory List */}
              <div className="lg:col-span-2 space-y-4">
                <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
                  <h3 className="font-display font-extrabold text-slate-900 text-sm">District Recycling Centers Ledger</h3>
                  <button
                    onClick={() => {
                      setSelectedFacility(null);
                      setIsAddingFacility(true);
                    }}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Facility
                  </button>
                </div>

                <div className="space-y-4">
                  {facilities.map((fac) => (
                    <div 
                      key={fac.id}
                      className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between md:flex-row md:items-center gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">{fac.name}</span>
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${
                            fac.status === "Open" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                          }`}>{fac.status}</span>
                        </div>
                        <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">{fac.type}</p>
                        <p className="text-xs text-slate-500 leading-relaxed max-w-xl">{fac.description}</p>
                        <div className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-300" />
                          <span>{fac.address} &bull; Distance: {fac.distance}</span>
                        </div>
                      </div>

                      <div className="flex gap-2 justify-end pt-3 border-t md:border-0 border-slate-50 shrink-0">
                        <button
                          onClick={() => {
                            setSelectedFacility(fac);
                            setIsAddingFacility(true);
                          }}
                          className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteFacility(fac.id)}
                          className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Facility Add/Edit Sidebar form */}
              <div className="space-y-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Recycling Assets Manager</span>
                
                {isAddingFacility || selectedFacility ? (
                  <form onSubmit={handleFacilitySubmit} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
                    <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                      <h4 className="font-display font-extrabold text-slate-900 text-sm">
                        {selectedFacility ? `Edit Facility: ${selectedFacility.name}` : "Add New Asset"}
                      </h4>
                      <button 
                        type="button" 
                        onClick={() => {
                          setSelectedFacility(null);
                          setIsAddingFacility(false);
                        }}
                        className="text-[10px] text-slate-400 underline font-semibold"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Facility Name</label>
                      <input 
                        type="text" 
                        value={selectedFacility ? selectedFacility.name : facilityForm.name}
                        onChange={(e) => selectedFacility 
                          ? setSelectedFacility({ ...selectedFacility, name: e.target.value })
                          : setFacilityForm({ ...facilityForm, name: e.target.value })
                        }
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                        placeholder="e.g. South Greenpoint Compost Yard"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Facility Classification</label>
                      <select
                        value={selectedFacility ? selectedFacility.type : facilityForm.type}
                        onChange={(e) => selectedFacility 
                          ? setSelectedFacility({ ...selectedFacility, type: e.target.value })
                          : setFacilityForm({ ...facilityForm, type: e.target.value })
                        }
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white focus:border-emerald-600 focus:outline-hidden"
                      >
                        <option value="Elite Recycling Hub">Elite Recycling Hub</option>
                        <option value="Organic Compost Depot">Organic Compost Depot</option>
                        <option value="Glass & Metal Yard">Glass & Metal Yard</option>
                        <option value="Electronic Waste Annex">Electronic Waste Annex</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Map Distance</label>
                        <input 
                          type="text" 
                          value={selectedFacility ? selectedFacility.distance : facilityForm.distance}
                          onChange={(e) => selectedFacility 
                            ? setSelectedFacility({ ...selectedFacility, distance: e.target.value })
                            : setFacilityForm({ ...facilityForm, distance: e.target.value })
                          }
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                          placeholder="e.g. 1.2 km"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current Status</label>
                        <select
                          value={selectedFacility ? selectedFacility.status : facilityForm.status}
                          onChange={(e) => selectedFacility 
                            ? setSelectedFacility({ ...selectedFacility, status: e.target.value as any })
                            : setFacilityForm({ ...facilityForm, status: e.target.value as any })
                          }
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white focus:border-emerald-600 focus:outline-hidden"
                        >
                          <option value="Open">Open</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Location Address</label>
                      <input 
                        type="text" 
                        value={selectedFacility ? selectedFacility.address : facilityForm.address}
                        onChange={(e) => selectedFacility 
                          ? setSelectedFacility({ ...selectedFacility, address: e.target.value })
                          : setFacilityForm({ ...facilityForm, address: e.target.value })
                        }
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                        placeholder="e.g. 402, Oakwood Blvd"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Asset Description & Timings</label>
                      <textarea 
                        rows={3}
                        value={selectedFacility ? selectedFacility.description : facilityForm.description}
                        onChange={(e) => selectedFacility 
                          ? setSelectedFacility({ ...selectedFacility, description: e.target.value })
                          : setFacilityForm({ ...facilityForm, description: e.target.value })
                        }
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden resize-none"
                        placeholder="Details about accepting materials and active ward hours..."
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-md shadow-emerald-600/10 transition-colors"
                    >
                      {selectedFacility ? "Apply Changes" : "Create Asset Location"}
                    </button>
                  </form>
                ) : (
                  <div className="bg-slate-50 rounded-2xl border border-slate-100 p-8 text-center text-xs text-slate-400 space-y-1.5">
                    <MapPin className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="font-bold text-slate-600">No Action Selected</p>
                    <p className="max-w-[200px] mx-auto text-[11px]">Click "Add Facility" or select "Edit" on any existing listing to coordinate municipal physical recycling sites.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4. WASTE TRUCK FLEET SUB-TAB */}
          {adminSubTab === "fleet" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Fleet List */}
              <div className="lg:col-span-2 space-y-4">
                <div className="border-b border-slate-100 pb-2">
                  <h3 className="font-display font-extrabold text-slate-900 text-sm">Smart Fleet GPS Routing Logs</h3>
                  <span className="text-xs text-slate-400">Waste collection vehicle tracks are automatically simulated on coordinates.</span>
                </div>

                <div className="space-y-4">
                  {trucks.map((truck) => {
                    const progress = (truck.completedStops / truck.totalStops) * 100;
                    return (
                      <div 
                        key={truck.id}
                        onClick={() => setSelectedTruck(truck)}
                        className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-5 ${
                          selectedTruck?.id === truck.id
                            ? "border-emerald-600 bg-emerald-50/20"
                            : "border-slate-100 bg-white hover:border-slate-200 shadow-sm"
                        }`}
                      >
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-2">
                            <Truck className="w-5 h-5 text-emerald-600 shrink-0" />
                            <span className="font-extrabold text-slate-900 text-sm">{truck.id}</span>
                            <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${
                              truck.status === "Active" ? "bg-emerald-100 text-emerald-700 animate-pulse" : 
                              truck.status === "Completed" ? "bg-indigo-100 text-indigo-700" : "bg-amber-100 text-amber-700"
                            }`}>{truck.status}</span>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                            <div>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Driver Name</p>
                              <p className="font-semibold text-slate-700 leading-none mt-0.5">{truck.driverName}</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Driver Contact</p>
                              <p className="font-mono font-medium text-slate-600 leading-none mt-0.5">{truck.phone}</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Active Sector</p>
                              <p className="font-semibold text-slate-700 leading-none mt-0.5">{truck.currentZone}</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Next Sector</p>
                              <p className="font-semibold text-slate-700 leading-none mt-0.5">{truck.nextZone}</p>
                            </div>
                          </div>

                          {/* Linear progress bar */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                              <span>Collection Stops Milestone Progress</span>
                              <span className="text-slate-700 font-mono">{truck.completedStops} / {truck.totalStops} ({Math.round(progress)}%)</span>
                            </div>
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                              <div 
                                className="bg-emerald-500 h-full rounded-full transition-all duration-1000" 
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0 flex md:flex-col items-center md:items-end justify-between md:justify-center">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">GPS Signal</p>
                          <p className="text-[11px] font-mono text-emerald-600 font-bold mt-0.5">X:{truck.coordinates.x} Y:{truck.coordinates.y}</p>
                          <span className="text-[9px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold mt-2 border border-emerald-100">
                            ETA: {truck.eta}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Fleet Route Form Editor */}
              <div className="space-y-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Fleet Route & Crew Optimizer</span>
                
                {selectedTruck ? (
                  <form onSubmit={handleTruckSubmit} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
                    <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                      <h4 className="font-display font-extrabold text-slate-900 text-sm">Optimize Route: {selectedTruck.id}</h4>
                      <button 
                        type="button" 
                        onClick={() => setSelectedTruck(null)}
                        className="text-[10px] text-slate-400 underline font-semibold"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assigned Crew Driver</label>
                      <input 
                        type="text" 
                        value={selectedTruck.driverName || ""}
                        onChange={(e) => setSelectedTruck({ ...selectedTruck, driverName: e.target.value })}
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Driver Duty Phone</label>
                      <input 
                        type="text" 
                        value={selectedTruck.phone || ""}
                        onChange={(e) => setSelectedTruck({ ...selectedTruck, phone: e.target.value })}
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Sector Zone</label>
                        <input 
                          type="text" 
                          value={selectedTruck.currentZone || ""}
                          onChange={(e) => setSelectedTruck({ ...selectedTruck, currentZone: e.target.value })}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Next Sector Zone</label>
                        <input 
                          type="text" 
                          value={selectedTruck.nextZone || ""}
                          onChange={(e) => setSelectedTruck({ ...selectedTruck, nextZone: e.target.value })}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Milestone Completed Stops</label>
                        <input 
                          type="number" 
                          value={selectedTruck.completedStops}
                          onChange={(e) => setSelectedTruck({ ...selectedTruck, completedStops: Number(e.target.value) })}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Route Stops</label>
                        <input 
                          type="number" 
                          value={selectedTruck.totalStops}
                          onChange={(e) => setSelectedTruck({ ...selectedTruck, totalStops: Number(e.target.value) })}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Deployment ETA</label>
                        <input 
                          type="text" 
                          value={selectedTruck.eta || ""}
                          onChange={(e) => setSelectedTruck({ ...selectedTruck, eta: e.target.value })}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Fleet Status</label>
                        <select
                          value={selectedTruck.status}
                          onChange={(e) => setSelectedTruck({ ...selectedTruck, status: e.target.value as any })}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white focus:border-emerald-600 focus:outline-hidden"
                        >
                          <option value="Active">Active Duty</option>
                          <option value="Completed">Completed Duty</option>
                          <option value="Maintenance">Maintenance Hold</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-md shadow-emerald-600/10 transition-colors"
                    >
                      Update Fleet Route Logs
                    </button>
                  </form>
                ) : (
                  <div className="bg-slate-50 rounded-2xl border border-slate-100 p-8 text-center text-xs text-slate-400 space-y-1.5">
                    <Truck className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="font-bold text-slate-600">No Truck Selected</p>
                    <p className="max-w-[200px] mx-auto text-[11px]">Select any registered truck in the GPS ledger to optimize scheduled sector zones, adjust crew names, or set vehicle statuses.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. MARKETPLACE SHOP & FULFILLMENT TAB */}
          {adminSubTab === "marketplace" && (
            <div className="space-y-6">
              
              {/* Toggle subtab products vs orders */}
              <div className="flex gap-2 border-b border-slate-100 pb-2">
                <button
                  onClick={() => setMarketplaceSubTab("products")}
                  className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${marketplaceSubTab === "products" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                >
                  Products Catalog Inventory
                </button>
                <button
                  onClick={() => setMarketplaceSubTab("orders")}
                  className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${marketplaceSubTab === "orders" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                >
                  Redemption Fulfillments
                </button>
              </div>

              {marketplaceSubTab === "products" ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  
                  {/* Inventory Catalog Grid */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
                      <h3 className="font-display font-extrabold text-slate-900 text-sm">Active Eco-Rewards Catalog</h3>
                      <button
                        onClick={() => {
                          setSelectedProduct(null);
                          setIsAddingProduct(true);
                        }}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg cursor-pointer flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Enlist Item
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {products.map((prod) => (
                        <div 
                          key={prod.id}
                          className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between"
                        >
                          <img 
                            src={prod.imageUrl} 
                            alt={prod.name} 
                            referrerPolicy="no-referrer"
                            className="w-full h-32 object-cover"
                          />
                          <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                            <div className="space-y-1">
                              <div className="flex justify-between items-start gap-2">
                                <h4 className="font-bold text-slate-900 text-xs leading-snug">{prod.name}</h4>
                                <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded shrink-0 uppercase ${
                                  prod.stock > 0 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                                }`}>{prod.stock > 0 ? `${prod.stock} left` : "Out of Stock"}</span>
                              </div>
                              <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">{prod.description}</p>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-slate-50 text-[11px] font-semibold text-slate-500">
                              <div>Cash: ${prod.price}</div>
                              <div className="text-emerald-600 font-display font-bold">Points: {prod.pointsCost} pts</div>
                              <button
                                onClick={() => {
                                  setSelectedProduct(prod);
                                  setIsAddingProduct(true);
                                }}
                                className="text-[10px] text-emerald-600 underline font-bold cursor-pointer"
                              >
                                Edit Stock
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Add/Edit Product Catalog Sidebar */}
                  <div className="space-y-4">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Product Details Enlister</span>
                    
                    {isAddingProduct || selectedProduct ? (
                      <form onSubmit={handleProductSubmit} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
                        <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                          <h4 className="font-display font-extrabold text-slate-900 text-sm">
                            {selectedProduct ? `Modify: ${selectedProduct.name}` : "Enlist New Rewards Item"}
                          </h4>
                          <button 
                            type="button" 
                            onClick={() => {
                              setSelectedProduct(null);
                              setIsAddingProduct(false);
                            }}
                            className="text-[10px] text-slate-400 underline font-semibold"
                          >
                            Cancel
                          </button>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product Name</label>
                          <input 
                            type="text" 
                            value={selectedProduct ? selectedProduct.name : productForm.name}
                            onChange={(e) => selectedProduct 
                              ? setSelectedProduct({ ...selectedProduct, name: e.target.value })
                              : setProductForm({ ...productForm, name: e.target.value })
                            }
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                            placeholder="e.g. Bio-Degradable Compost Container"
                            required
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cash Value ($)</label>
                            <input 
                              type="number" 
                              value={selectedProduct ? selectedProduct.price : productForm.price}
                              onChange={(e) => selectedProduct 
                                ? setSelectedProduct({ ...selectedProduct, price: Number(e.target.value) })
                                : setProductForm({ ...productForm, price: Number(e.target.value) })
                              }
                              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                              required
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Points Redeeming Cost</label>
                            <input 
                              type="number" 
                              value={selectedProduct ? selectedProduct.pointsCost : productForm.pointsCost}
                              onChange={(e) => selectedProduct 
                                ? setSelectedProduct({ ...selectedProduct, pointsCost: Number(e.target.value) })
                                : setProductForm({ ...productForm, pointsCost: Number(e.target.value) })
                              }
                              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                              required
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Initial Stock Units</label>
                            <input 
                              type="number" 
                              value={selectedProduct ? selectedProduct.stock : productForm.stock}
                              onChange={(e) => selectedProduct 
                                ? setSelectedProduct({ ...selectedProduct, stock: Number(e.target.value) })
                                : setProductForm({ ...productForm, stock: Number(e.target.value) })
                              }
                              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                              required
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Display Image URL</label>
                            <input 
                              type="text" 
                              value={selectedProduct ? selectedProduct.imageUrl : productForm.imageUrl}
                              onChange={(e) => selectedProduct 
                                ? setSelectedProduct({ ...selectedProduct, imageUrl: e.target.value })
                                : setProductForm({ ...productForm, imageUrl: e.target.value })
                              }
                              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden"
                              placeholder="https://images.unsplash.com/..."
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rewards Item Description</label>
                          <textarea 
                            rows={3}
                            value={selectedProduct ? selectedProduct.description : productForm.description}
                            onChange={(e) => selectedProduct 
                              ? setSelectedProduct({ ...selectedProduct, description: e.target.value })
                              : setProductForm({ ...productForm, description: e.target.value })
                            }
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-hidden resize-none"
                            placeholder="Highlighting materials, size, eco impact..."
                            required
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-md shadow-emerald-600/10 transition-colors"
                        >
                          {selectedProduct ? "Apply Stock Corrections" : "Publish Rewards Catalog Item"}
                        </button>
                      </form>
                    ) : (
                      <div className="bg-slate-50 rounded-2xl border border-slate-100 p-8 text-center text-xs text-slate-400 space-y-1.5">
                        <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto" />
                        <p className="font-bold text-slate-600">No Item Selected</p>
                        <p className="max-w-[200px] mx-auto text-[11px]">Select any reward item to tweak details, adjust prices, edit available stock, or enlist brand new items.</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Redemption Fulfillments list */
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="border-b border-slate-100 pb-2">
                    <h3 className="font-display font-extrabold text-slate-900 text-sm">Fulfillment Dispatches Ledger</h3>
                    <p className="text-xs text-slate-500">Track and fulfill community redemption tools purchased by active citizens.</p>
                  </div>

                  {orders.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400 space-y-1">
                      <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto animate-pulse" />
                      <p className="font-semibold text-slate-600">No purchase records registered yet</p>
                      <p className="text-[10px] text-slate-400">Redemption dispatches will log here automatically once citizens purchase reward gear.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-500">
                        <thead className="bg-slate-50 font-bold text-slate-700">
                          <tr>
                            <th className="p-3">Order ID</th>
                            <th className="p-3">Citizen ID</th>
                            <th className="p-3">Product Name</th>
                            <th className="p-3">Points Spent</th>
                            <th className="p-3">Cash Spent</th>
                            <th className="p-3">Date</th>
                            <th className="p-3">Fulfillment</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                          {orders.map((ord) => (
                            <tr key={ord.id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-mono font-bold text-[10px]">{ord.id}</td>
                              <td className="p-3 text-[11px] font-bold text-slate-800">{ord.userId}</td>
                              <td className="p-3 text-slate-800 font-bold">{ord.productName}</td>
                              <td className="p-3 font-mono font-bold text-emerald-600">-{ord.pointsSpent} pts</td>
                              <td className="p-3 font-mono">${ord.cashSpent}</td>
                              <td className="p-3 text-[10px]">{new Date(ord.date).toLocaleDateString()}</td>
                              <td className="p-3">
                                {ord.status === "Delivered" ? (
                                  <span className="text-[9px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded flex items-center gap-0.5 w-fit">
                                    <Check className="w-3 h-3" /> Fulfllled
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => handleUpdateOrderStatus(ord.id, "Delivered")}
                                    className="px-2 py-0.5 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold rounded text-[9px] cursor-pointer transition-colors"
                                  >
                                    Mark Delivered
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </motion.div>
      )}

    </div>
  );
}
