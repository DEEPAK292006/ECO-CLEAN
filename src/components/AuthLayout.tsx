/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, UserRole } from "../types";
import { Shield, Leaf, Mail, Lock, Phone, MapPin, Hash, User as UserIcon, LogIn, ArrowRight } from "lucide-react";

interface AuthLayoutProps {
  onLoginSuccess: (user: User, token: string) => void;
}

export default function AuthLayout({ onLoginSuccess }: AuthLayoutProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  
  // Registration Form State
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [wardNumber, setWardNumber] = useState("Ward 4");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all credentials.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Login failed.");
      }
      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !address || !wardNumber || !password || !confirmPassword) {
      setError("Please fill in all registration fields.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          address,
          wardNumber,
          password
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Registration failed.");
      }
      setSuccess("Account created! Logging you in...");
      setTimeout(() => {
        onLoginSuccess(data.user, data.token);
      }, 1000);
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const selectShortcut = (role: "citizen" | "admin") => {
    if (role === "citizen") {
      setEmail("citizen@ecoclean.gov");
      setPassword("password");
    } else {
      setEmail("admin@ecoclean.gov");
      setPassword("password");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Decorative Blurs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-60 pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-1/4 w-[30rem] h-[30rem] bg-teal-100 rounded-full blur-3xl opacity-50 pointer-events-none translate-x-1/2 translate-y-1/2" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center items-center gap-2 mb-2">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-600/30">
            <Leaf className="w-6 h-6" />
          </div>
          <span className="font-display font-bold text-2xl tracking-tight text-slate-900">
            Eco<span className="text-emerald-600">Clean</span>
          </span>
        </div>
        <h2 className="text-center font-display text-3xl font-extrabold text-slate-900 tracking-tight">
          {isRegistering ? "Join the Clean City Loop" : "Municipal Citizen Portal"}
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          {isRegistering ? (
            <>
              Already active?{" "}
              <button
                onClick={() => { setIsRegistering(false); setError(""); }}
                className="font-medium text-emerald-600 hover:text-emerald-500 focus:outline-none underline"
              >
                Sign in to your account
              </button>
            </>
          ) : (
            <>
              Or discover sustainability rewards.{" "}
              <button
                onClick={() => { setIsRegistering(true); setError(""); }}
                className="font-medium text-emerald-600 hover:text-emerald-500 focus:outline-none underline"
              >
                Register as a citizen
              </button>
            </>
          )}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl border border-slate-100 sm:px-10">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded-r-lg font-medium">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-700 text-sm rounded-r-lg font-medium">
              {success}
            </div>
          )}

          {!isRegistering ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Email address</label>
                <div className="mt-1 relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Mail className="w-5 h-5" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. citizen@ecoclean.gov"
                    className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 text-sm placeholder-slate-400 focus:outline-none bg-slate-50 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Password</label>
                <div className="mt-1 relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Lock className="w-5 h-5" />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 text-sm placeholder-slate-400 focus:outline-none bg-slate-50 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-700">
                    Remember me
                  </label>
                </div>

                <div className="text-sm">
                  <button
                    type="button"
                    onClick={() => alert("Simulation: A recovery link has been sent to your registered email address.")}
                    className="font-medium text-emerald-600 hover:text-emerald-500 hover:underline focus:outline-none"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-xl text-sm font-semibold shadow-lg shadow-emerald-600/20 hover:shadow-emerald-700/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? "Authenticating..." : "Sign In to Dashboard"}
                <LogIn className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Full Name</label>
                <div className="mt-1 relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <UserIcon className="w-5 h-5" />
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Karan Johar"
                    className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 text-sm placeholder-slate-400 focus:outline-none bg-slate-50 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Email Address</label>
                  <div className="mt-1 relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. user@gmail.com"
                      className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 text-sm placeholder-slate-400 focus:outline-none bg-slate-50 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">Phone Number</label>
                  <div className="mt-1 relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <Phone className="w-4 h-4" />
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 text-sm placeholder-slate-400 focus:outline-none bg-slate-50 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700">Home Address</label>
                  <div className="mt-1 relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. C-12 Sector 5"
                      className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 text-sm placeholder-slate-400 focus:outline-none bg-slate-50 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">Ward No</label>
                  <div className="mt-1 relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <Hash className="w-4 h-4" />
                    </span>
                    <select
                      value={wardNumber}
                      onChange={(e) => setWardNumber(e.target.value)}
                      className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 text-sm bg-slate-50 focus:bg-white transition-all cursor-pointer focus:outline-none"
                    >
                      <option value="Ward 1">Ward 1</option>
                      <option value="Ward 2">Ward 2</option>
                      <option value="Ward 3">Ward 3</option>
                      <option value="Ward 4">Ward 4</option>
                      <option value="Ward 5">Ward 5</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Password</label>
                  <div className="mt-1 relative">
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="block w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 text-sm placeholder-slate-400 focus:outline-none bg-slate-50 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">Confirm Password</label>
                  <div className="mt-1 relative">
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="block w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 text-sm placeholder-slate-400 focus:outline-none bg-slate-50 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-xl text-sm font-semibold shadow-lg shadow-emerald-600/20 hover:shadow-emerald-700/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? "Creating Account..." : "Create Citizen Account"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Quick Shortcuts for Demo Users */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider text-center mb-3">
              One-Click Quick Credentials
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => selectShortcut("citizen")}
                className="py-2 px-3 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 transition-all cursor-pointer flex flex-col items-center gap-1"
              >
                <div className="flex items-center gap-1">
                  <UserIcon className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Citizen Login</span>
                </div>
                <span className="text-[10px] text-slate-400">citizen@ecoclean.gov</span>
              </button>

              <button
                type="button"
                onClick={() => selectShortcut("admin")}
                className="py-2 px-3 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all cursor-pointer flex flex-col items-center gap-1"
              >
                <div className="flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-blue-500" />
                  <span>Supervisor Admin</span>
                </div>
                <span className="text-[10px] text-slate-400">admin@ecoclean.gov</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
