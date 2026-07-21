import { 
  TrendingUp, BarChart2, Award, ArrowUpRight, 
  Download, Printer, FileSpreadsheet, Percent, ShieldCheck, Activity 
} from "lucide-react";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, AreaChart, Area, Legend 
} from "recharts";
import { Product, Supplier, Order } from "../types";

interface ReportsViewProps {
  products: Product[];
  suppliers: Supplier[];
  orders: Order[];
}

export default function ReportsView({ products, suppliers, orders }: ReportsViewProps) {
  
  // 1. Compile carrying cost data based on products
  const carryingCostData = products.map(p => ({
    name: p.sku,
    "Capital Bound ($)": p.quantity * p.purchasePrice,
    "Selling Revenue ($)": p.quantity * p.sellingPrice
  }));

  // 2. Compile supplier rating stats
  const supplierPerformanceData = suppliers.map(s => ({
    name: s.name.split(" ")[0],
    "Quality Rating (1-5)": s.rating,
    "Lead Time (Days)": s.deliveryTime
  }));

  // 3. Compile executive revenue breakdown
  const revenueTrend = [
    { month: "Jan", Sales: 18400, Margin: 6200 },
    { month: "Feb", Sales: 22100, Margin: 7900 },
    { month: "Mar", Sales: 19800, Margin: 6400 },
    { month: "Apr", Sales: 26500, Margin: 9800 },
    { month: "May", Sales: 29800, Margin: 11200 },
    { month: "Jun", Sales: 34200, Margin: 13500 },
    { month: "Jul", Sales: orders.reduce((acc, o) => acc + o.totalAmount, 0) || 17940, Margin: 5800 }
  ];

  // 4. Calculate top items
  const sortedTopProducts = [...products].sort((a, b) => (b.sellingPrice - b.purchasePrice) - (a.sellingPrice - a.purchasePrice));

  // Trigger spreadsheet download
  const triggerSpreadsheetDownload = () => {
    const headers = ["Ranking", "SKU", "Product Name", "Capital Value ($)", "Est Profit Margin ($)", "Warehouse Location"];
    const rows = sortedTopProducts.map((p, idx) => [
      idx + 1, p.sku, p.name, (p.quantity * p.purchasePrice).toFixed(2), ((p.sellingPrice - p.purchasePrice) * p.quantity).toFixed(2), p.warehouse
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "AIGuard_Executive_Operations_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="reports-view-container" className="space-y-6">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">System Analytics & Executive Reports</h1>
          <p className="text-xs text-slate-500 font-medium">Export raw data ledgers, review financial layouts, and monitor warehouse costs.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={triggerSpreadsheetDownload}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer shadow-md"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Download Excel Ledger</span>
          </button>
          
          <button
            onClick={() => {
              window.print();
            }}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer shadow-sm"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Export Printable PDF</span>
          </button>
        </div>
      </div>

      {/* Grid: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Revenue vs Margins */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Monthly Sales Turnover & Margins</h3>
            <p className="text-xs text-slate-400">Monthly gross sales invoices compared directly with estimated operating profit margins.</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="marginGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#1e293b", borderRadius: "12px", border: "none", color: "#fff" }} />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Area name="Sales Turnover" type="monotone" dataKey="Sales" stroke="#2563eb" strokeWidth={3} fill="url(#salesGrad)" />
                <Area name="Operating Profit Margin" type="monotone" dataKey="Margin" stroke="#10b981" strokeWidth={3} fill="url(#marginGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Inventory Carrying Costs */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Capital bound in Stock On-Hand</h3>
            <p className="text-xs text-slate-400">Total financial carrying costs of products currently stacked inside warehouses.</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={carryingCostData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#1e293b", borderRadius: "12px", border: "none", color: "#fff" }} />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Bar name="Bound Cost ($)" dataKey="Capital Bound ($)" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar name="Est Realizable Value ($)" dataKey="Selling Revenue ($)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Supplier Lead times */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Supplier Lead Time Comparison</h3>
            <p className="text-xs text-slate-400">Comparing average shipment lead time in days for each onboarded supplier.</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={supplierPerformanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#1e293b", borderRadius: "12px", border: "none", color: "#fff" }} />
                <Bar name="Average Delivery (Days)" dataKey="Lead Time (Days)" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Product Turnover List */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Profit Yield Ranking Board</h3>
            <p className="text-xs text-slate-400">Products sorted by per-unit margin difference (Selling Price - Purchase Cost).</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-medium text-slate-700">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold tracking-wider">
                  <th className="py-2">Rank</th>
                  <th className="py-2">Item Code</th>
                  <th className="py-2">Product Name</th>
                  <th className="py-2 text-right">Cost</th>
                  <th className="py-2 text-right">Retail</th>
                  <th className="py-2 text-right pl-4 text-emerald-600 font-extrabold">Net Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {sortedTopProducts.slice(0, 5).map((p, idx) => (
                  <tr key={p.id}>
                    <td className="py-2.5 font-bold text-slate-900">#0{idx + 1}</td>
                    <td className="py-2.5 text-slate-500 font-mono font-bold">{p.sku}</td>
                    <td className="py-2.5 text-slate-900 font-extrabold truncate max-w-[150px]" title={p.name}>{p.name}</td>
                    <td className="py-2.5 text-right">${p.purchasePrice.toFixed(2)}</td>
                    <td className="py-2.5 text-right">${p.sellingPrice.toFixed(2)}</td>
                    <td className="py-2.5 text-right pl-4 text-emerald-600 font-extrabold">+${(p.sellingPrice - p.purchasePrice).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
