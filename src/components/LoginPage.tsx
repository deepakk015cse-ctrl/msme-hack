import React, { useState } from "react";
import { motion } from "motion/react";
import { Cpu, Mail, Lock, LogIn, Chrome, ArrowRight, ShieldCheck, Database } from "lucide-react";

interface LoginPageProps {
  onLoginSuccess: (email: string) => void;
  onBackToSplash: () => void;
}

export default function LoginPage({ onLoginSuccess, onBackToSplash }: LoginPageProps) {
  const [email, setEmail] = useState("admin@msme-factory.com");
  const [password, setPassword] = useState("••••••••");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("Please specify your company email address.");
      return;
    }

    setIsLoading(true);
    // Simulate successful enterprise login
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(email);
    }, 800);
  };

  const handleGoogleLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess("auth.user@google-msme.com");
    }, 800);
  };

  return (
    <div id="login-container" className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      {/* Decorative Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(circle_at_center,#000_120%,transparent_100%)] opacity-30"></div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 relative z-10 min-h-[550px]">
        {/* Left Form Column */}
        <div className="md:col-span-6 p-8 sm:p-12 flex flex-col justify-between">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={onBackToSplash}>
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/25">
                <Cpu className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-slate-800 tracking-tight">
                AIGuard <span className="text-blue-600">Inventory</span>
              </span>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight">Welcome back</h2>
            <p className="text-slate-500 text-sm mt-1 mb-6">Enter your credentials to access your industrial dashboard.</p>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-semibold flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Company Email</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:bg-white transition-all text-slate-800 font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Security Password</label>
                  <a href="#" className="text-xs font-semibold text-blue-600 hover:underline" onClick={(e) => e.preventDefault()}>
                    Forgot?
                  </a>
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:bg-white transition-all text-slate-800 font-medium"
                    required
                  />
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between py-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/20"
                  />
                  <span className="text-xs font-semibold text-slate-500">Remember session</span>
                </label>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 transition-all flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-80"
              >
                {isLoading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>Enter Command Center</span>
                    <LogIn className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="relative flex py-4 items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest">or continue with</span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            {/* Google Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-80 shadow-sm"
            >
              <Chrome className="w-4 h-4 text-slate-500" />
              <span className="text-sm">Federated Sign-In with Google</span>
            </button>
          </div>

          <div className="mt-8 text-center">
            <span className="text-xs text-slate-400 font-semibold">New to AIGuard ERP? </span>
            <a href="#" className="text-xs font-bold text-blue-600 hover:underline" onClick={(e) => e.preventDefault()}>
              Register Factory
            </a>
          </div>
        </div>

        {/* Right Animated Side Illustration */}
        <div className="hidden md:col-span-6 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
          {/* Cybernetic geometric circles */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] rounded-full border border-slate-800/60 animate-[spin_40s_linear_infinite]"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full border border-slate-800/40 animate-[spin_20s_linear_infinite_reverse]"></div>
          <div className="absolute top-10 right-10 w-40 h-40 bg-blue-500/10 rounded-full filter blur-2xl animate-pulse"></div>

          <div className="relative z-10 flex items-center gap-2 px-3 py-1 bg-slate-800/80 border border-slate-700/50 rounded-full text-xs font-semibold w-max">
            <Database className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-blue-300">AIDA Cloud Secure Gateway</span>
          </div>

          <div className="relative z-10 space-y-4 my-auto">
            <motion.div 
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="p-5 rounded-2xl bg-slate-800/70 backdrop-blur-md border border-slate-700/50"
            >
              <span className="text-blue-400 font-bold text-[10px] uppercase tracking-wider block mb-1">MSME Demand Prediction</span>
              <p className="text-sm text-slate-200">"Our machine learning model forecasted +18% parts demand over 12 items. Saved carrying cost is **$1,240** this month."</p>
            </motion.div>

            <motion.div 
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="p-5 rounded-2xl bg-slate-800/70 backdrop-blur-md border border-slate-700/50"
            >
              <span className="text-emerald-400 font-bold text-[10px] uppercase tracking-wider block mb-1">Production Allocation</span>
              <p className="text-sm text-slate-200">CNC Gear Cutter scheduled with 94.8% efficiency. Materials fully allocated and certified green.</p>
            </motion.div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-slate-400 text-xs mt-auto">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> AES-256 Encrypted
            </span>
            <span>Version 5.4.1</span>
          </div>
        </div>
      </div>
    </div>
  );
}
