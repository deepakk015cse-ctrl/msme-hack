import React, { useState } from "react";
import { 
  Cpu, Calendar, Play, CheckCircle, Clock, Plus, 
  Activity, Layers, AlertCircle, Sparkles, X, ChevronRight 
} from "lucide-react";
import { ProductionTask, Product } from "../types";

interface ProductionViewProps {
  products: Product[];
  productionTasks: ProductionTask[];
  onAddProductionTask: (taskData: any) => Promise<any>;
  onUpdateProductionTaskStatus: (id: string, status: string, efficiency?: number) => Promise<any>;
  onRefresh: () => void;
}

export default function ProductionView({
  products,
  productionTasks,
  onAddProductionTask,
  onUpdateProductionTaskStatus,
  onRefresh
}: ProductionViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || "");
  const [formData, setFormData] = useState({
    machineName: "SMT Assembly Line Alpha",
    quantityToProduce: "100",
    scheduledDate: new Date().toISOString().split("T")[0]
  });

  const activeProduct = products.find(p => p.id === selectedProductId);

  // Machine Allocation options
  const machines = [
    { name: "SMT Assembly Line Alpha", type: "Electronics", baseEfficiency: 94 },
    { name: "CNC Gear Cutter Beta", type: "Metal Components", baseEfficiency: 92 },
    { name: "Hydraulic Assembly Bench 2", type: "Industrial Components", baseEfficiency: 89 },
    { name: "Eco Polymer Extruder Ext-1", type: "Raw Materials", baseEfficiency: 90 },
  ];

  // Submit new production task
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct) return;

    // Define standard materials based on category
    let rawMaterialsNeeded = [
      { name: "Base Poly-Cores", qtyNeeded: Number(formData.quantityToProduce), qtyAvailable: 300 }
    ];
    if (activeProduct.category === "Electronics") {
      rawMaterialsNeeded = [
        { name: "RFID Microchips", qtyNeeded: Number(formData.quantityToProduce), qtyAvailable: 420 },
        { name: "Printed Circuit Boards (PCB)", qtyNeeded: Number(formData.quantityToProduce), qtyAvailable: 150 },
        { name: "Insulated Housing Seals", qtyNeeded: Number(formData.quantityToProduce), qtyAvailable: 250 },
      ];
    } else if (activeProduct.category === "Metal Components") {
      rawMaterialsNeeded = [
        { name: "Cold-Rolled Steel Rods", qtyNeeded: Math.round(Number(formData.quantityToProduce) * 0.3), qtyAvailable: 120 },
        { name: "Synthesized Carbon Blocks", qtyNeeded: Math.round(Number(formData.quantityToProduce) * 0.1), qtyAvailable: 50 },
      ];
    }

    const payload = {
      productName: activeProduct.name,
      productId: activeProduct.id,
      machineName: formData.machineName,
      quantityToProduce: Number(formData.quantityToProduce),
      scheduledDate: formData.scheduledDate,
      status: "Pending",
      efficiency: 0,
      rawMaterialsNeeded
    };

    await onAddProductionTask(payload);
    setShowAddModal(false);
  };

  const startTask = async (id: string) => {
    await onUpdateProductionTaskStatus(id, "Running", 0);
  };

  const completeTask = async (id: string) => {
    const randomEff = Math.floor(90 + Math.random() * 8);
    await onUpdateProductionTaskStatus(id, "Completed", randomEff);
  };

  return (
    <div id="production-view-container" className="space-y-6">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Production Floor & Schedule</h1>
          <p className="text-xs text-slate-500">Coordinate machining lines, supervise resource scheduling, and allocate active manufacturing jobs.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Production Batch</span>
        </button>
      </div>

      {/* Overview Cards (Efficiency & Active Counts) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Active Line efficiency */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">Production Efficiency</span>
            <span className="text-2xl font-extrabold text-slate-900 block">93.2%</span>
            <span className="text-[10px] text-emerald-600 font-bold block">+1.4% above benchmark</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Activity className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        {/* Lines Running */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">Allocated Lines</span>
            <span className="text-2xl font-extrabold text-slate-900 block">
              {productionTasks.filter(t => t.status === "Running").length} Running
            </span>
            <span className="text-[10px] text-slate-400 font-bold block">
              {productionTasks.filter(t => t.status === "Pending").length} pending queues loaded
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-cyan-50 flex items-center justify-center text-cyan-600">
            <Cpu className="w-6 h-6" />
          </div>
        </div>

        {/* Calendar active day */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">Today's Schedule</span>
            <span className="text-2xl font-extrabold text-slate-900 block">Active Shifts</span>
            <span className="text-[10px] text-blue-600 font-bold block">Next scheduling evaluation in 4 hours</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-500">
            <Calendar className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grid Layout: Active Production Line on Left, Machine allocation on Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Production Tasks Board */}
        <div className="xl:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Assigned Production Batches</h3>
            <p className="text-xs text-slate-400">Batches currently moving through assemblies or waiting for material clearance.</p>
          </div>

          <div className="space-y-4">
            {productionTasks.map(task => {
              const hasIncompleteMaterials = task.rawMaterialsNeeded.some(
                m => m.qtyNeeded > m.qtyAvailable
              );
              return (
                <div key={task.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-150 space-y-4 hover:border-slate-300 transition-all">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-900">{task.productName}</span>
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[9px] font-bold rounded-full">
                          Batch: {task.id.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Assigned Machine: <span className="font-bold text-slate-700">{task.machineName}</span> • Sched: {task.scheduledDate}
                      </p>
                    </div>

                    {/* Actions based on task status */}
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        task.status === "Completed" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                        task.status === "Running" ? "bg-blue-50 text-blue-700 border-blue-100 animate-pulse" :
                        "bg-amber-50 text-amber-700 border-amber-100"
                      }`}>
                        {task.status}
                      </span>

                      {task.status === "Pending" && (
                        <button
                          onClick={() => startTask(task.id)}
                          disabled={hasIncompleteMaterials}
                          className="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-[10px] uppercase px-3 py-1.5 rounded-lg cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          <span>Boot Line</span>
                        </button>
                      )}

                      {task.status === "Running" && (
                        <button
                          onClick={() => completeTask(task.id)}
                          className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] uppercase px-3 py-1.5 rounded-lg cursor-pointer animate-bounce"
                        >
                          <CheckCircle className="w-3 h-3" />
                          <span>Complete Batch</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Raw Materials Resource planning */}
                  <div className="border-t border-slate-150/60 pt-3 space-y-2">
                    <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Raw Materials Inventory Reservation</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {task.rawMaterialsNeeded.map(mat => {
                        const deficiency = mat.qtyNeeded > mat.qtyAvailable;
                        const percentage = Math.min(100, Math.round((mat.qtyAvailable / mat.qtyNeeded) * 100));
                        return (
                          <div key={mat.name} className="p-2.5 bg-white border border-slate-200/80 rounded-xl space-y-1">
                            <div className="flex justify-between text-[10px] font-bold">
                              <span className="text-slate-600 truncate max-w-[100px]" title={mat.name}>{mat.name}</span>
                              <span className={deficiency ? "text-rose-600" : "text-emerald-600"}>
                                {mat.qtyNeeded}/{mat.qtyAvailable}
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${deficiency ? "bg-rose-500" : "bg-emerald-500"}`}
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            {deficiency && (
                              <span className="text-[9px] font-bold text-rose-500 block flex items-center gap-0.5">
                                <AlertCircle className="w-3 h-3" /> Material short!
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Efficiency display if completed */}
                  {task.status === "Completed" && (
                    <div className="border-t border-slate-150/60 pt-2 flex justify-between items-center text-[10px] font-bold text-slate-500 bg-emerald-50/50 p-2 rounded-xl border border-emerald-100/30">
                      <span>Machining Efficiency Registered</span>
                      <span className="text-emerald-700 font-extrabold text-sm">{task.efficiency}%</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Machine Allocations ledger */}
        <div className="xl:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Machine Allocations Scorecard</h3>
            <p className="text-xs text-slate-400">Supervisor overview of industrial machining efficiency ratings.</p>
          </div>

          <div className="space-y-4">
            {machines.map(m => {
              const isAllocated = productionTasks.some(
                t => t.machineName === m.name && t.status === "Running"
              );
              return (
                <div key={m.name} className="p-3.5 bg-slate-50 rounded-xl border border-slate-150 flex justify-between items-center">
                  <div className="space-y-1">
                    <span className="text-xs font-extrabold text-slate-900 block">{m.name}</span>
                    <span className="text-[10px] text-slate-400 block font-medium">Class: {m.type}</span>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className={`w-2 h-2 rounded-full ${isAllocated ? "bg-blue-600 animate-ping" : "bg-slate-300"}`}></span>
                      <span className="text-[10px] text-slate-500 font-bold">
                        {isAllocated ? "Machining active" : "Idle queue ready"}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Base Yield</span>
                    <span className="text-base font-extrabold text-slate-800">{m.baseEfficiency}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* --- ADD BATCH MODAL --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base text-slate-900">Schedule Machining Batch</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-slate-700">
              {/* Product Selection */}
              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Select Catalog Product</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                  ))}
                </select>
              </div>

              {/* Machine Selection */}
              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Assigned Machine</label>
                <select
                  value={formData.machineName}
                  onChange={(e) => setFormData({...formData, machineName: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  {machines.map(m => (
                    <option key={m.name} value={m.name}>{m.name}</option>
                  ))}
                </select>
              </div>

              {/* Batch Quantity */}
              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Quantity to Produce (Units)</label>
                <input
                  type="number"
                  required
                  value={formData.quantityToProduce}
                  onChange={(e) => setFormData({...formData, quantityToProduce: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              {/* Scheduled Date */}
              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Scheduled Date</label>
                <input
                  type="date"
                  required
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({...formData, scheduledDate: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="border-t border-slate-100 pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Verify Bill of Materials & Deploy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
