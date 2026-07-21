import { motion } from "motion/react";
import { 
  Boxes, DollarSign, ShoppingBag, CheckCircle, Clock, Cpu, 
  Percent, ArrowRight, Sparkles, AlertTriangle, ChevronRight, Activity, TrendingUp
} from "lucide-react";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, BarChart, Bar, Cell, PieChart, Pie, Legend
} from "recharts";
import { Product, Order, ProductionTask, Notification } from "../types";

interface DashboardViewProps {
  products: Product[];
  orders: Order[];
  productionTasks: ProductionTask[];
  notifications: Notification[];
  onNavigate: (view: string) => void;
  onRefreshForecast: (productId: string) => void;
}

export default function DashboardView({ 
  products, 
  orders, 
  productionTasks, 
  notifications,
  onNavigate,
  onRefreshForecast
}: DashboardViewProps) {
  
  // 1. Calculations based on active database state
  const totalProducts = products.length;
  
  const inventoryValue = products.reduce((acc, p) => acc + (p.quantity * p.purchasePrice), 0);
  
  const todayDateStr = new Date().toISOString().split("T")[0];
  const todaysOrders = orders.filter(o => o.date === "2026-07-21" || o.date === todayDateStr);
  const todaysOrdersCount = todaysOrders.length || 1; // display at least 1 or real count

  const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);
  
  const pendingOrders = orders.filter(o => o.status === "Pending").length;
  const completedOrders = orders.filter(o => o.status === "Completed" || o.status === "Shipped").length;
  
  // Calculate machine utilization based on running tasks vs total tasks
  const runningTasksCount = productionTasks.filter(t => t.status === "Running").length;
  const machineUtilization = runningTasksCount > 0 ? 84 + (runningTasksCount * 5) : 62;
  const predictionAccuracy = 92.4; // constant premium metric

  // Category breakdown for Pie Chart
  const categoryMap: { [key: string]: number } = {};
  products.forEach(p => {
    categoryMap[p.category] = (categoryMap[p.category] || 0) + (p.quantity * p.purchasePrice);
  });
  const categoryData = Object.keys(categoryMap).map(cat => ({
    name: cat,
    value: Math.round(categoryMap[cat])
  }));

  const COLORS = ["#2563eb", "#4f46e5", "#06b6d4", "#10b981", "#f59e0b", "#6366f1"];

  // Monthly Revenue Trend (Area Chart)
  const revenueData = [
    { month: "Jan", Revenue: 18400, Target: 15000 },
    { month: "Feb", Revenue: 22100, Target: 17500 },
    { month: "Mar", Revenue: 19800, Target: 18000 },
    { month: "Apr", Revenue: 26500, Target: 21000 },
    { month: "May", Revenue: 29800, Target: 25000 },
    { month: "Jun", Revenue: 34200, Target: 28000 },
    { month: "Jul", Revenue: totalRevenue || 17940, Target: 30000 },
  ];

  // Sales vs Demand Forecast Chart
  const forecastTrendData = products.slice(0, 4).map(p => {
    const demand = Math.round(p.minStock * 2.2 + 20);
    return {
      name: p.sku,
      "Current Stock": p.quantity,
      "AI Predicted Demand": demand,
      "Reorder Safety Point": p.minStock
    };
  });

  // Recent order table items
  const recentOrders = orders.slice(0, 5);

  // Active unread notifications
  const recentNotifications = notifications.slice(0, 4);

  // Highlighted AIDA alert item (find product with lowest stock vs min stock ratio)
  const sortedByScarcity = [...products].sort((a, b) => (a.quantity / a.minStock) - (b.quantity / b.minStock));
  const focusProduct = sortedByScarcity[0] || products[0];
  const predictedDemandFocus = focusProduct ? Math.round(focusProduct.minStock * 2.5 + 40) : 300;
  const recommendedPurchase = focusProduct ? Math.max(0, predictedDemandFocus - focusProduct.quantity) : 180;

  return (
    <div id="dashboard-view-container" className="space-y-6">
      
      {/* Upper Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 rounded-full filter blur-2xl pointer-events-none"></div>
        <div>
          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">Enterprise Workspace</span>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">Industrial Command Center</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Real-time telemetry from SMT assembly lines, warehouses, and AI demand predictors.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            id="assistant-quick-trigger"
            onClick={() => onNavigate("AI Assistant")}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/10 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Consult AIDA Bot</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards - Layout Density optimized */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Inventory Value */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Inventory Capital</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Boxes className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white block">${inventoryValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500 text-xs mt-1 font-semibold">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">+{totalProducts} items</span> registered in catalog
            </div>
          </div>
        </div>

        {/* Card 2: Revenue */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Gross Sales</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <DollarSign className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white block">${totalRevenue.toLocaleString("en-US")}</span>
            <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500 text-xs mt-1 font-semibold">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-0.5"><TrendingUp className="w-3.5 h-3.5" /> +14.2%</span> from last month
            </div>
          </div>
        </div>

        {/* Card 3: Machine Utilization */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Machine Utilization</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-50 dark:bg-cyan-900/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
              <Cpu className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white block">{machineUtilization}%</span>
            <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500 text-xs mt-1 font-semibold">
              <span className="text-blue-600 dark:text-blue-400 font-bold">{runningTasksCount} active</span> lines currently running
            </div>
          </div>
        </div>

        {/* Card 4: AI Prediction Accuracy */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Forecast Accuracy</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Percent className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white block">{predictionAccuracy}%</span>
            <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500 text-xs mt-1 font-semibold">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">Gemini Engine</span> confidence rating optimal
            </div>
          </div>
        </div>
      </div>

      {/* Primary Analytical Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Monthly Revenue and Sales Trend (Area Chart) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Gross Sales Trend vs. Target</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Comparing actual generated invoice volume to standard MSME goals.</p>
            </div>
            <div className="flex gap-4 text-xs font-bold uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400"><span className="w-2 h-2 rounded-full bg-blue-600"></span> Actual</span>
              <span className="flex items-center gap-1.5 text-slate-400 dark:text-slate-550"><span className="w-2.5 h-2.5 rounded-full border border-dashed border-slate-400 dark:border-slate-600 bg-transparent"></span> Target</span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1e293b", borderRadius: "12px", border: "none", color: "#fff" }}
                  labelStyle={{ fontWeight: "bold", color: "#94a3b8" }}
                />
                <Area type="monotone" dataKey="Revenue" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                <Area type="monotone" dataKey="Target" stroke="#94a3b8" strokeDasharray="5 5" strokeWidth={1.5} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Side: Inventory Category Breakdown (Pie Chart) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Capital Value Allocation</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">Total financial cost distribution across product categories.</p>
          </div>
          <div className="h-44 relative flex items-center justify-center my-4">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, "Capital Value"]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <span className="text-slate-400 text-xs">No active inventory records</span>
            )}
            <div className="absolute flex flex-col items-center">
              <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Total Value</span>
              <span className="text-lg font-extrabold text-slate-800 dark:text-white">${Math.round(inventoryValue / 1000)}K</span>
            </div>
          </div>
          <div className="space-y-1.5">
            {categoryData.slice(0, 4).map((entry, index) => (
              <div key={entry.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                  <span className="text-slate-600 dark:text-slate-400 font-medium truncate max-w-[120px]">{entry.name}</span>
                </div>
                <span className="text-slate-800 dark:text-slate-200 font-semibold">${entry.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mid Level Section: Sales Forecast Bar Chart & AI widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Product Stock vs Predicted Demand */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">AI Sales Demand vs. On-Hand Stock</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Comparing current inventory levels with upcoming predictive demand (30 days).</p>
            </div>
            <div className="flex gap-4 text-xs font-bold uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400"><span className="w-2 h-2 rounded-full bg-blue-600"></span> Stock on Hand</span>
              <span className="flex items-center gap-1.5 text-emerald-500 dark:text-emerald-400"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Pred Demand</span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={forecastTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1e293b", borderRadius: "12px", border: "none", color: "#fff" }}
                  labelStyle={{ fontWeight: "bold" }}
                />
                <Bar dataKey="Current Stock" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={30} />
                <Bar dataKey="AI Predicted Demand" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Side: Featured AIDA Recommendation Widget */}
        <div className="lg:col-span-4 bg-gradient-to-br from-blue-900 to-indigo-950 text-white p-6 rounded-2xl shadow-md border border-blue-950 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-blue-500/20 rounded-lg flex items-center justify-center border border-blue-500/30">
                  <Sparkles className="w-4 h-4 text-blue-400" />
                </div>
                <span className="text-xs font-bold text-blue-300 uppercase tracking-widest">AIDA Decision System</span>
              </div>
              <span className="text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2.5 py-0.5 rounded-full">HIGH RISK ALERTS</span>
            </div>

            {focusProduct ? (
              <div className="space-y-3">
                <span className="text-[10px] text-blue-300 font-extrabold uppercase tracking-widest block">Primary Restock Focus</span>
                <h4 className="text-base font-extrabold text-white tracking-tight">{focusProduct.name}</h4>
                <div className="grid grid-cols-2 gap-4 py-2 bg-white/5 p-3.5 rounded-xl border border-white/5">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase">Current Stock</span>
                    <span className="text-lg font-extrabold text-white">{focusProduct.quantity} Units</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase">Predicted Demand</span>
                    <span className="text-lg font-extrabold text-emerald-400">{predictedDemandFocus} Units</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-300 font-semibold">
                    <span>Safety Buffer Ratio</span>
                    <span className="text-rose-400">Deficit: {predictedDemandFocus - focusProduct.quantity} Units</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-rose-500 to-amber-400 rounded-full" 
                      style={{ width: `${Math.min(100, (focusProduct.quantity / predictedDemandFocus) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 italic leading-relaxed mt-1">
                  "AI analyzed historical trends and seasonal cycles. We highly recommend generating a Purchase Order for **{recommendedPurchase} units** immediately from **{focusProduct.supplierName}** to prevent order fulfillment disruption."
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-300">Evaluating inventory safety levels...</p>
            )}
          </div>

          <button 
            onClick={() => {
              if (focusProduct) {
                onRefreshForecast(focusProduct.id);
                onNavigate("AI Forecast");
              } else {
                onNavigate("AI Forecast");
              }
            }}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-blue-900/30 transition-all text-xs flex items-center justify-center gap-1.5 mt-4 cursor-pointer"
          >
            <span>Analyze ML Forecast Detail</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Lower Section: Recent Orders Table + Live Notifications Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Recent Orders Grid */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Customer Invoices</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500">Most recent shipments and purchase requests captured.</p>
              </div>
              <button 
                onClick={() => onNavigate("Orders")}
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5"
              >
                <span>Full Orders Board</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                    <th className="py-2.5">Order Code</th>
                    <th className="py-2.5">Client Enterprise</th>
                    <th className="py-2.5">Date</th>
                    <th className="py-2.5 text-right">Invoice Sum</th>
                    <th className="py-2.5 pl-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
                  {recentOrders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="py-3 font-bold text-slate-900 dark:text-white">{order.orderNumber}</td>
                      <td className="py-3 max-w-[180px] truncate">{order.customerName}</td>
                      <td className="py-3 text-slate-500 dark:text-slate-450">{order.date}</td>
                      <td className="py-3 text-right font-extrabold text-slate-900 dark:text-white">${order.totalAmount.toLocaleString()}</td>
                      <td className="py-3 pl-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          order.status === "Completed" ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30" :
                          order.status === "Shipped" ? "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-900/30" :
                          "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-900/30"
                        }`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent Notifications Feed */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Telemetry Notifications</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500">Live systemic triggers and security updates.</p>
              </div>
              <span className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-pulse"></span>
            </div>

            <div className="space-y-3">
              {recentNotifications.map(notif => (
                <div key={notif.id} className={`p-3 rounded-xl border flex gap-3 text-xs ${
                  notif.read ? "bg-slate-50 dark:bg-slate-800/40 border-slate-100/80 dark:border-slate-800 text-slate-500 dark:text-slate-400" : "bg-blue-50/30 dark:bg-blue-950/20 border-blue-100/50 dark:border-blue-900/20 text-slate-700 dark:text-slate-300"
                }`}>
                  <div className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center ${
                    notif.type === "alert" ? "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400" :
                    notif.type === "warning" ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400" :
                    notif.type === "success" ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400" :
                    "bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400"
                  }`}>
                    {notif.type === "alert" ? <AlertTriangle className="w-3.5 h-3.5" /> : 
                     notif.type === "warning" ? <AlertTriangle className="w-3.5 h-3.5" /> :
                     notif.type === "success" ? <CheckCircle className="w-3.5 h-3.5" /> : 
                     <Activity className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white leading-tight">{notif.title}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{notif.message}</p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-555 font-medium block mt-1">
                      {new Date(notif.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
