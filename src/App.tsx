import React, { useState, useEffect } from "react";
import { 
  Bot, LayoutDashboard, Package, TrendingUp, Cpu, 
  Users, BarChart3, Sun, Moon, LogOut, Bell, Menu, X, 
  User, CheckCircle, RefreshCw, AlertTriangle
} from "lucide-react";

import SplashScreen from "./components/SplashScreen";
import LoginPage from "./components/LoginPage";
import DashboardView from "./components/DashboardView";
import InventoryView from "./components/InventoryView";
import ForecastView from "./components/ForecastView";
import ProductionView from "./components/ProductionView";
import SupplierView from "./components/SupplierView";
import ReportsView from "./components/ReportsView";
import AssistantChat from "./components/AssistantChat";

import { Product, Supplier, StockMovement, Order, ProductionTask } from "./types";

export default function App() {
  // App Phase State
  const [phase, setPhase] = useState<"splash" | "login" | "dashboard">("splash");
  const [activeTab, setActiveTab] = useState<string>("Dashboard");
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  // Live Database States
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [productionTasks, setProductionTasks] = useState<ProductionTask[]>([]);
  
  // Loading & notification state
  const [loading, setLoading] = useState<boolean>(true);
  const [toast, setToast] = useState<{ text: string; type: "success" | "warning" | "info" } | null>(null);

  // Show a temporary system toast alert
  const triggerToast = (text: string, type: "success" | "warning" | "info" = "success") => {
    setToast({ text, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Fetch all inventory resources from backend Express server
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/inventory");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
        setSuppliers(data.suppliers || []);
        setMovements(data.movements || []);
        setOrders(data.orders || []);
        setProductionTasks(data.productionTasks || []);
      } else {
        triggerToast("Failed to fetch inventory from the server database", "warning");
      }
    } catch (err) {
      console.error("Backend fetch error:", err);
      triggerToast("Network error: Could not reach full-stack server.", "warning");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Sync dark mode class on document body
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Product Actions: Add
  const handleAddProduct = async (productData: any) => {
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData)
      });
      if (res.ok) {
        const payload = await res.json();
        triggerToast(`Catalog item "${payload.product.name}" registered successfully.`);
        await fetchAllData();
        return payload.product;
      }
    } catch (err) {
      triggerToast("Error registering new product", "warning");
    }
  };

  // Product Actions: Edit/Update
  const handleUpdateProduct = async (id: string, productData: any) => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData)
      });
      if (res.ok) {
        const payload = await res.json();
        triggerToast(`Updated record for ${payload.product.name}.`);
        await fetchAllData();
        return payload.product;
      }
    } catch (err) {
      triggerToast("Error updating product record", "warning");
    }
  };

  // Product Actions: Delete
  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        triggerToast("Product removed from index catalog.", "info");
        await fetchAllData();
        return true;
      }
    } catch (err) {
      triggerToast("Error deleting catalog product", "warning");
    }
    return false;
  };

  // Order Actions: Add
  const handleAddOrder = async (orderData: any) => {
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData)
      });
      if (res.ok) {
        triggerToast("Draft Purchase Order registered & synchronized.");
        await fetchAllData();
      }
    } catch (err) {
      triggerToast("Error logging order", "warning");
    }
  };

  // Production Actions: Add Task
  const handleAddProductionTask = async (taskData: any) => {
    try {
      const res = await fetch("/api/production", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskData)
      });
      if (res.ok) {
        triggerToast("Scheduled production batch on Assembly Floor.");
        await fetchAllData();
      }
    } catch (err) {
      triggerToast("Error scheduling production batch", "warning");
    }
  };

  // Production Actions: Update Status (Pending -> Running -> Completed)
  const handleUpdateProductionTaskStatus = async (id: string, status: string, efficiency?: number) => {
    try {
      const res = await fetch(`/api/production/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, efficiency })
      });
      if (res.ok) {
        triggerToast(`Production batch status is now: ${status.toUpperCase()}`);
        await fetchAllData();
      }
    } catch (err) {
      triggerToast("Error updating assembly queue", "warning");
    }
  };

  // Supplier Actions: Add Supplier
  const handleAddSupplier = async (supplierData: any) => {
    try {
      // Create local mock registration since suppliers is a collection
      const newSupplier: Supplier = {
        id: "sup-" + (suppliers.length + 1),
        ...supplierData,
        totalInvoices: 0,
        totalPayments: 0
      };
      setSuppliers(prev => [...prev, newSupplier]);
      triggerToast(`Successfully onboarded "${supplierData.name}" as an active supplier.`);
    } catch (err) {
      triggerToast("Error adding supplier", "warning");
    }
  };

  // Compile safety stock notifications dynamically
  const notifications = products
    .filter(p => p.quantity < p.minStock)
    .map(p => ({
      id: p.id,
      title: "Safety Boundary Violation",
      text: `${p.name} is currently at ${p.quantity} units, falling below safety thresholds.`,
      type: "warning" as const,
      time: "Just now"
    }));

  // Loading Screen Fallback
  if (loading && products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 space-y-4">
        <span className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-600 rounded-full animate-spin"></span>
        <p className="text-xs text-slate-500 font-extrabold tracking-widest uppercase">Booting Industry 5.0 Core Engine...</p>
      </div>
    );
  }

  // Phase Router
  if (phase === "splash") {
    return <SplashScreen onGetStarted={() => setPhase("login")} />;
  }

  if (phase === "login") {
    return <LoginPage onLoginSuccess={() => setPhase("dashboard")} onBackToSplash={() => setPhase("splash")} />;
  }

  // Sidebar Tabs Config
  const sidebarTabs = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Inventory Ledger", icon: Package },
    { name: "AI Forecasting", icon: TrendingUp },
    { name: "Production Floor", icon: Cpu },
    { name: "Supplier Hub", icon: Users },
    { name: "Business Reports", icon: BarChart3 },
    { name: "AIDA Consultant Chat", icon: Bot },
  ];

  return (
    <div className={`min-h-screen font-sans antialiased text-slate-800 ${darkMode ? "dark bg-slate-950 text-slate-100" : "bg-slate-50/50"}`}>
      
      {/* Toast notifications */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-2xl border border-slate-800 animate-slide-in-right">
          {toast.type === "success" && <CheckCircle className="w-4 h-4 text-emerald-400" />}
          {toast.type === "warning" && <AlertTriangle className="w-4 h-4 text-amber-400" />}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="flex">
        
        {/* LEFT NAVIGATION SIDEBAR (Desktop) */}
        <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-slate-900 text-slate-400 border-r border-slate-800 justify-between flex-shrink-0 relative overflow-hidden">
          <div className="p-6 flex flex-col flex-grow">
            {/* System Branding Logo */}
            <div className="flex items-center space-x-3 bg-slate-900/50 mb-8">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/30">AI</div>
              <div>
                <h1 className="text-white font-bold text-sm tracking-tight leading-none">SmartInventory</h1>
                <p className="text-slate-400 text-[10px] uppercase tracking-wider mt-1">MSME Enterprise</p>
              </div>
            </div>

            {/* Menu Tabs */}
            <nav className="space-y-1 flex-1">
              {sidebarTabs.map(tab => {
                const TabIcon = tab.icon;
                const isActive = activeTab === tab.name;
                return (
                  <button
                    key={tab.name}
                    onClick={() => {
                      setActiveTab(tab.name);
                      setSidebarOpen(false);
                    }}
                    className={`w-full text-left flex items-center space-x-3 px-4 py-3 transition-colors rounded-md text-sm ${
                      isActive 
                        ? "bg-blue-600/10 border-l-4 border-blue-500 text-blue-400 font-semibold rounded-r-md" 
                        : "text-slate-400 hover:text-white hover:bg-slate-800 font-medium"
                    }`}
                  >
                    <TabIcon className="w-5 h-5 flex-shrink-0" />
                    <span>{tab.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Storage Capacity widget & User profile panel */}
          <div className="p-4 border-t border-slate-800">
            <div className="bg-slate-800/50 p-4 rounded-xl mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Storage Capacity</span>
                <span className="text-[10px] text-blue-400 font-bold">78%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-[78%]"></div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-black text-xs">
                JD
              </div>
              <div className="truncate">
                <span className="text-xs font-bold text-slate-200 block">Jane Doe</span>
                <span className="text-[10px] text-slate-500 block">Supply Operations</span>
              </div>
            </div>

            <button
              onClick={() => {
                if (confirm("Sign out of AIGuard Hub?")) {
                  setPhase("login");
                }
              }}
              className="w-full text-left flex items-center gap-3 px-3 py-2 mt-2 text-xs font-bold text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </aside>

        {/* MOBILE NAVIGATION DRAWER */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 lg:hidden flex">
            <div className="bg-slate-900 text-slate-400 w-64 p-6 flex flex-col justify-between h-full border-r border-slate-850 animate-slide-in-left">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-xs">AI</div>
                    <span className="text-white text-xs font-black uppercase">SmartInventory</span>
                  </div>
                  <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1">
                  {sidebarTabs.map(tab => {
                    const TabIcon = tab.icon;
                    const isActive = activeTab === tab.name;
                    return (
                      <button
                        key={tab.name}
                        onClick={() => {
                          setActiveTab(tab.name);
                          setSidebarOpen(false);
                        }}
                        className={`w-full text-left flex items-center space-x-3 px-4 py-3 text-sm transition-colors rounded-md ${
                          isActive 
                            ? "bg-blue-600/10 border-l-4 border-blue-500 text-blue-400 font-semibold rounded-r-md" 
                            : "text-slate-400 hover:text-white hover:bg-slate-800 font-medium"
                        }`}
                      >
                        <TabIcon className="w-5 h-5 flex-shrink-0" />
                        <span>{tab.name}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl">
                  <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-black text-[10px]">JD</div>
                  <div className="truncate">
                    <span className="text-[10px] font-bold text-slate-200 block">Jane Doe</span>
                    <span className="text-[9px] text-slate-500 block">Operations Desk</span>
                  </div>
                </div>
                <button
                  onClick={() => setPhase("login")}
                  className="w-full text-left flex items-center gap-2 px-2 py-1 text-xs font-bold text-slate-500 hover:text-rose-400 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MAIN BODY LAYOUT */}
        <div className="flex-1 min-h-screen flex flex-col overflow-hidden">
          
          {/* TOP GLOBAL HEADER NAVIGATION */}
          <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between flex-shrink-0 z-10 dark:bg-slate-900 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                {activeTab}
              </h2>
            </div>

            {/* Quick Action bar */}
            <div className="flex items-center gap-3">
              
              {/* Theme toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                title={darkMode ? "Switch to Day Mode" : "Switch to Night Mode"}
                className="p-2 bg-slate-50 rounded-lg hover:bg-slate-100 border border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Data manual sync */}
              <button
                onClick={fetchAllData}
                title="Synchronize Cloud DB State"
                className="p-2 bg-slate-50 rounded-lg hover:bg-slate-100 border border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              {/* Live telemetry alert indicator */}
              <div className="relative">
                <button className="p-2 bg-slate-50 rounded-lg hover:bg-slate-100 border border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                  <Bell className="w-4 h-4" />
                </button>
                <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full animate-ping"></span>
              </div>
            </div>
          </header>

          {/* COMPONENT VIEWS PORTLET */}
          <main className="flex-1 overflow-y-auto p-6">
            
            {activeTab === "Dashboard" && (
              <DashboardView 
                products={products} 
                orders={orders} 
                productionTasks={productionTasks} 
                notifications={notifications}
                onNavigate={(view) => {
                  if (view === "Inventory") setActiveTab("Inventory Ledger");
                  else if (view === "Forecast") setActiveTab("AI Forecasting");
                  else if (view === "Production") setActiveTab("Production Floor");
                  else if (view === "Suppliers") setActiveTab("Supplier Hub");
                  else if (view === "Reports") setActiveTab("Business Reports");
                  else setActiveTab("Dashboard");
                }}
                onRefreshForecast={(prodId) => {
                  setActiveTab("AI Forecasting");
                }}
              />
            )}

            {activeTab === "Inventory Ledger" && (
              <InventoryView 
                products={products} 
                suppliers={suppliers} 
                movements={movements} 
                onAddProduct={handleAddProduct}
                onUpdateProduct={handleUpdateProduct}
                onDeleteProduct={handleDeleteProduct}
                onRefresh={fetchAllData}
              />
            )}

            {activeTab === "AI Forecasting" && (
              <ForecastView 
                products={products} 
                onAddOrder={handleAddOrder}
              />
            )}

            {activeTab === "Production Floor" && (
              <ProductionView 
                products={products} 
                productionTasks={productionTasks} 
                onAddProductionTask={handleAddProductionTask}
                onUpdateProductionTaskStatus={handleUpdateProductionTaskStatus}
                onRefresh={fetchAllData}
              />
            )}

            {activeTab === "Supplier Hub" && (
              <SupplierView 
                suppliers={suppliers} 
                onAddSupplier={handleAddSupplier}
              />
            )}

            {activeTab === "Business Reports" && (
              <ReportsView 
                products={products} 
                suppliers={suppliers} 
                orders={orders} 
              />
            )}

            {activeTab === "AIDA Consultant Chat" && (
              <AssistantChat />
            )}

          </main>

        </div>

      </div>

    </div>
  );
}
