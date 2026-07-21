import React, { useState, useEffect } from "react";
import { 
  Sparkles, TrendingUp, AlertTriangle, ShieldCheck, 
  RefreshCw, Layers, DollarSign, ArrowRight, Zap, ShoppingCart
} from "lucide-react";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, BarChart, Bar, Cell 
} from "recharts";
import { Product, ForecastData } from "../types";

interface ForecastViewProps {
  products: Product[];
  onAddOrder: (orderData: any) => Promise<any>;
}

export default function ForecastView({ products, onAddOrder }: ForecastViewProps) {
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || "");
  const [forecast, setForecast] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Fetch forecast data from the backend
  const fetchForecast = async (prodId: string) => {
    if (!prodId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/forecast/${prodId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) {
        const data = await res.json();
        setForecast(data);
      } else {
        console.error("Failed to fetch forecast from server API");
      }
    } catch (err) {
      console.error("Forecast API connection error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Run forecast on component mount or selection change
  useEffect(() => {
    if (selectedProductId) {
      fetchForecast(selectedProductId);
    }
  }, [selectedProductId]);

  const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedProductId(e.target.value);
  };

  // Find currently selected product details
  const activeProduct = products.find(p => p.id === selectedProductId);

  // Combine historical sales + future prediction for Recharts
  const chartData = forecast ? [
    ...forecast.historicalSales.map(h => ({ name: h.month, Sales: h.sales, Forecast: null })),
    { name: "Jul (AI)", Sales: null, Forecast: forecast.predictedDemand }
  ] : [];

  // Trigger restocking order based on AIDA recommendation
  const handleQuickRestock = async () => {
    if (!forecast || !activeProduct) return;
    
    // Calculate deficiency
    const deficiency = forecast.predictedDemand - activeProduct.quantity;
    const reorderAmount = deficiency > 0 ? deficiency + activeProduct.minStock : 100;

    setPlacingOrder(true);
    try {
      const orderPayload = {
        customerName: `Automatic AI Restock - ${activeProduct.supplierName}`,
        totalAmount: activeProduct.purchasePrice * reorderAmount,
        status: "Pending",
        items: [
          { productName: activeProduct.name, qty: reorderAmount, price: activeProduct.purchasePrice }
        ]
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload)
      });

      if (res.ok) {
        alert(`Successfully drafted purchase order of ${reorderAmount} units for ${activeProduct.name} to ${activeProduct.supplierName}! Total PO cost: $${orderPayload.totalAmount.toLocaleString()}`);
      }
    } catch (err) {
      console.error("Failed to log auto-restock order:", err);
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div id="forecast-view-container" className="space-y-6">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full filter blur-2xl pointer-events-none"></div>
        <div>
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">ML Predictive Engine</span>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight mt-1">AIDA Demand Forecasting</h1>
          <p className="text-xs text-slate-500 mt-1">Run complex exponential smoothing, trend analysis, and Gemini-3.6 advisory on real-time stocks.</p>
        </div>
        
        {/* Dropdown selector */}
        <div className="w-full md:w-64">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Select Catalog Item</label>
          <select
            value={selectedProductId}
            onChange={handleProductChange}
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-extrabold focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <span className="w-10 h-10 border-3 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin"></span>
          <p className="text-xs text-slate-500 font-semibold">Gemini API running deep statistical regression & demand analysis...</p>
        </div>
      ) : forecast && activeProduct ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Visual forecasting charts & specs */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">{forecast.productName}</h2>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Model: gemini-3.6-flash • SKU: {activeProduct.sku}</span>
              </div>
              <button 
                onClick={() => fetchForecast(selectedProductId)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-600 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Rerun Analysis</span>
              </button>
            </div>

            {/* Recharts demand graphs (Historical Sales Area + Predicted Demand glowing Bar) */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-400 font-bold uppercase">
                <span>Historical Volumes (Jan - Jun)</span>
                <span className="text-emerald-500">Predicted Demand (Jul AI)</span>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorPred" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#1e293b", borderRadius: "12px", border: "none", color: "#fff" }}
                      labelStyle={{ fontWeight: "bold" }}
                    />
                    <Area type="monotone" dataKey="Sales" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                    <Area type="monotone" dataKey="Forecast" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorPred)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Current safety margin specifications */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 border border-slate-150 rounded-2xl">
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Stock on Hand</span>
                <span className="text-lg font-extrabold text-slate-900">{activeProduct.quantity} Units</span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Predicted Demand</span>
                <span className="text-lg font-extrabold text-emerald-600">{forecast.predictedDemand} Units</span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Min Safety stock</span>
                <span className="text-lg font-extrabold text-slate-500">{activeProduct.minStock} Units</span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Warehouse Cap</span>
                <span className="text-lg font-extrabold text-slate-500">{activeProduct.maxStock} Units</span>
              </div>
            </div>
          </div>

          {/* Right Column: AI Scorecard & detailed advisory widget */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* AI Scorecard */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-blue-600" />
                <h3 className="text-sm font-extrabold text-slate-900">AI Confidence Scorecard</h3>
              </div>
              
              <div className="space-y-4">
                {/* Confidence */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-bold">AIDA Model Confidence</span>
                    <span className="text-blue-600 font-extrabold">{forecast.confidence}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${forecast.confidence}%` }}></div>
                  </div>
                </div>

                {/* Accuracy */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-bold">Trend Forecasting Accuracy</span>
                    <span className="text-emerald-600 font-extrabold">{forecast.accuracy}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${forecast.accuracy}%` }}></div>
                  </div>
                </div>

                {/* Risk Level Badge */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="text-slate-500 font-bold">Product Stockout Risk</span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                    forecast.riskLevel === "High" ? "bg-rose-50 text-rose-700 border-rose-100" :
                    forecast.riskLevel === "Medium" ? "bg-amber-50 text-amber-700 border-amber-100" :
                    "bg-emerald-50 text-emerald-700 border-emerald-100"
                  }`}>
                    {forecast.riskLevel} Risk
                  </span>
                </div>
              </div>
            </div>

            {/* AI Advisory Panel */}
            <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-6 rounded-2xl border border-slate-950 space-y-4 shadow-xl">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-blue-500/20 rounded-lg flex items-center justify-center border border-blue-500/30">
                  <Zap className="w-4 h-4 text-blue-400" />
                </div>
                <span className="text-xs font-bold text-blue-300 uppercase tracking-wider">AIDA Live Consultation</span>
              </div>

              <div className="space-y-3 text-xs leading-relaxed">
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-widest text-[9px] block mb-1">Recommended Action</span>
                  <p className="text-slate-100 font-medium bg-white/5 p-3 rounded-xl border border-white/5">
                    {forecast.recommendation}
                  </p>
                </div>

                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-widest text-[9px] block mb-1">Supply Chain Optimizer</span>
                  <p className="text-slate-200">
                    {forecast.supplierRecommendation}
                  </p>
                </div>
              </div>

              <button
                onClick={handleQuickRestock}
                disabled={placingOrder}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-blue-900/30 transition-all text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                {placingOrder ? (
                  <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Auto-Draft Recommended Purchase Order</span>
                  </>
                )}
              </button>
            </div>

          </div>

        </div>
      ) : (
        <p className="text-xs text-slate-500 text-center py-10">Select an item above to display predictive AI demand metrics.</p>
      )}

    </div>
  );
}
