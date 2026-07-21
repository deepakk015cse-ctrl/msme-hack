import { motion } from "motion/react";
import { Cpu, Boxes, ShieldCheck, ArrowRight, Zap } from "lucide-react";

interface SplashScreenProps {
  onGetStarted: () => void;
}

export default function SplashScreen({ onGetStarted }: SplashScreenProps) {
  return (
    <div id="splash-screen-container" className="relative min-h-screen bg-slate-50 flex flex-col justify-between overflow-hidden">
      {/* Decorative Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-60"></div>
      
      {/* Floating abstract glowing circles representing Industry 5.0 */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-100 rounded-full filter blur-3xl opacity-40 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-100 rounded-full filter blur-3xl opacity-40 animate-pulse delay-700"></div>

      {/* Top Header */}
      <header id="splash-header" className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <span className="font-bold text-xl text-slate-800 tracking-tight">AIGuard <span className="text-blue-600">Inventory</span></span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200/80 rounded-full text-xs font-semibold text-slate-600 shadow-sm">
          <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
          <span>Industry 5.0 Ready</span>
        </div>
      </header>

      {/* Hero Content */}
      <main id="splash-hero" className="relative z-10 flex-1 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
        <div className="lg:col-span-7 flex flex-col items-start gap-6 text-left">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full border border-blue-100 text-blue-700 text-sm font-medium"
          >
            <Boxes className="w-4 h-4" />
            <span>Smart Enterprise Automation</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1]"
          >
            AI Smart Inventory & <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Production System
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-slate-600 max-w-xl font-normal leading-relaxed"
          >
            Empowering MSMEs with state-of-the-art demand forecasting, live production allocation, supplier scorecards, and context-aware business recommendations powered by Gemini AI.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
          >
            <button
              id="get-started-btn"
              onClick={onGetStarted}
              className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all cursor-pointer group"
            >
              Get Started
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <div className="flex items-center gap-4 px-2">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-blue-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-blue-800">M1</div>
                <div className="w-8 h-8 rounded-full bg-indigo-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-indigo-800">S2</div>
                <div className="w-8 h-8 rounded-full bg-emerald-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-emerald-800">E3</div>
              </div>
              <span className="text-xs text-slate-500 font-semibold">Joined by 1,400+ MSMEs</span>
            </div>
          </motion.div>
        </div>

        {/* Visual Animation on the Right */}
        <div className="lg:col-span-5 flex justify-center items-center relative h-[350px] sm:h-[450px]">
          <motion.div 
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative w-full h-full max-w-[400px] flex items-center justify-center"
          >
            {/* Visual background orbits */}
            <div className="absolute w-72 h-72 rounded-full border-2 border-dashed border-slate-200 animate-[spin_60s_linear_infinite]"></div>
            <div className="absolute w-96 h-96 rounded-full border border-dashed border-slate-200/50 animate-[spin_90s_linear_infinite_reverse]"></div>

            {/* Core Box Card */}
            <div className="relative z-10 w-64 h-64 bg-white/80 backdrop-blur-xl border border-white p-6 rounded-2xl shadow-2xl flex flex-col justify-between hover:scale-[1.02] transition-transform">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                  <Boxes className="w-7 h-7" />
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold border border-emerald-100 px-2 py-0.5 rounded-full">ACTIVE DEMAND</span>
              </div>
              <div>
                <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Real-time Forecast</span>
                <span className="text-2xl font-extrabold text-slate-800">+128% Optimal</span>
                <p className="text-xs text-slate-500 mt-1">Smart replenishment trigger queued for North Whse.</p>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full w-[78%]"></div>
              </div>
            </div>

            {/* Satellite 1: Machine Node */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -top-4 right-4 bg-slate-900 text-white p-3.5 rounded-xl shadow-xl flex items-center gap-3 border border-slate-800"
            >
              <Cpu className="w-5 h-5 text-blue-400" />
              <div className="text-left">
                <span className="text-[10px] text-slate-400 font-semibold block">SMT Line Alpha</span>
                <span className="text-xs font-bold text-slate-100">94.8% Efficiency</span>
              </div>
            </motion.div>

            {/* Satellite 2: Supply Badge */}
            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-4 left-4 bg-white border border-slate-200/80 p-3.5 rounded-xl shadow-xl flex items-center gap-3"
            >
              <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="text-[10px] text-slate-500 font-semibold block">Supplier Scorecard</span>
                <span className="text-xs font-bold text-slate-800">Grade A Quality</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </main>

      {/* Footer info */}
      <footer id="splash-footer" className="relative z-10 py-8 border-t border-slate-200/50 bg-slate-100/30 text-center text-xs text-slate-500">
        <p>© 2026 AIGuard ERP Systems. Ready for secure deployment with server-side AI intelligence.</p>
      </footer>
    </div>
  );
}
