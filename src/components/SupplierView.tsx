import React, { useState } from "react";
import { 
  Users, Phone, Mail, Award, Clock, Star, 
  Plus, Receipt, ArrowRight, ShieldCheck, X, FileText, CheckCircle 
} from "lucide-react";
import { Supplier } from "../types";

interface SupplierViewProps {
  suppliers: Supplier[];
  onAddSupplier: (supplierData: any) => Promise<any>;
}

export default function SupplierView({ suppliers, onAddSupplier }: SupplierViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPoModal, setShowPoModal] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState(suppliers[0]?.id || "");
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    email: "",
    phone: "",
    deliveryTime: "4",
    rating: "4.5"
  });

  const [poData, setPoData] = useState({
    itemName: "Micro-Precision Steel Gear",
    qty: "100",
    unitPrice: "42.50"
  });

  const activeSupplier = suppliers.find(s => s.id === selectedSupplierId);

  // Submit supplier registration
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: formData.name,
      contact: formData.contact,
      email: formData.email,
      phone: formData.phone,
      deliveryTime: Number(formData.deliveryTime),
      rating: Number(formData.rating),
      performanceScore: Math.floor(82 + Math.random() * 16)
    };
    await onAddSupplier(payload);
    setShowAddModal(false);
  };

  // Submit mock PO draft
  const handlePoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSupplier) return;
    const total = Number(poData.qty) * Number(poData.unitPrice);
    alert(`Purchase Order (PO) drafted and dispatched to ${activeSupplier.name}!\nItem: ${poData.itemName}\nQuantity: ${poData.qty}\nTotal Draft: $${total.toFixed(2)}\nExpected Lead Time: ${activeSupplier.deliveryTime} days.`);
    setShowPoModal(false);
  };

  return (
    <div id="supplier-view-container" className="space-y-6">
      
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Supplier Relationship Management</h1>
          <p className="text-xs text-slate-500">Monitor supplier lead times, grade quality ratings, track procurement purchase orders (POs), and verify payments.</p>
        </div>
        <div className="flex gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Onboard Supplier</span>
          </button>
          
          <button
            onClick={() => setShowPoModal(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm cursor-pointer"
          >
            <Receipt className="w-4 h-4 text-slate-500" />
            <span>Draft Purchase Order</span>
          </button>
        </div>
      </div>

      {/* Grid: Supplier Cards Deck */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {suppliers.map(s => {
          return (
            <div key={s.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between">
              
              {/* Card top */}
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900">{s.name}</h3>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Manager: {s.contact}</span>
                  </div>
                  
                  {/* Rating star readout */}
                  <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 border border-amber-100 rounded-full text-amber-700 text-xs font-extrabold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <span>{s.rating.toFixed(1)}</span>
                  </div>
                </div>

                {/* Contact grid */}
                <div className="space-y-1.5 text-xs text-slate-500 font-semibold border-t border-b border-slate-50 py-3">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{s.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{s.phone}</span>
                  </div>
                </div>

                {/* Performance stats */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100 space-y-0.5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" /> Lead Time
                    </span>
                    <span className="text-sm font-extrabold text-slate-800">{s.deliveryTime} Days avg</span>
                  </div>

                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100 space-y-0.5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block flex items-center gap-1">
                      <Award className="w-3 h-3 text-slate-400" /> Yield Score
                    </span>
                    <span className="text-sm font-extrabold text-emerald-600">{s.performanceScore}% Quality</span>
                  </div>
                </div>
              </div>

              {/* Invoicing, payments capital summary */}
              <div className="border-t border-slate-150 pt-4 mt-4 flex items-center justify-between text-xs font-bold text-slate-500 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Disbursed</span>
                  <span className="text-slate-900 font-extrabold">${s.totalPayments.toLocaleString()}</span>
                </div>
                <div className="text-right space-y-0.5">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Invoices Logged</span>
                  <span className="text-slate-900 font-extrabold">{s.totalInvoices} Invoices</span>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* --- ADD SUPPLIER MODAL --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base text-slate-900">Onboard New Supplier</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs font-semibold text-slate-700">
              {/* Supplier Name */}
              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Supplier Enterprise Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  placeholder="e.g. Acme Industrial Castings"
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              {/* Contact Representative */}
              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Representative Representative</label>
                <input
                  type="text"
                  required
                  value={formData.contact}
                  placeholder="e.g. John Doe"
                  onChange={(e) => setFormData({...formData, contact: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Primary Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  placeholder="e.g. castings@acme.com"
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Primary phone</label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  placeholder="e.g. +1 (555) 901-2094"
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Avg Delivery Time */}
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Avg Lead Time (Days)</label>
                  <input
                    type="number"
                    required
                    value={formData.deliveryTime}
                    onChange={(e) => setFormData({...formData, deliveryTime: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                {/* Rating */}
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Opening Rating (1-5)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    required
                    value={formData.rating}
                    onChange={(e) => setFormData({...formData, rating: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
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
                  Verify and Onboard Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DRAFT PO MODAL --- */}
      {showPoModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base text-slate-900">Draft Purchase Order</h3>
              </div>
              <button onClick={() => setShowPoModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePoSubmit} className="space-y-4 text-xs font-semibold text-slate-700">
              {/* Supplier Dropdown */}
              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Select Target Supplier</label>
                <select
                  value={selectedSupplierId}
                  onChange={(e) => setSelectedSupplierId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-bold"
                >
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              {/* Item details */}
              <div>
                <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Item Name / Raw Material</label>
                <input
                  type="text"
                  required
                  value={poData.itemName}
                  onChange={(e) => setPoData({...poData, itemName: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Quantity */}
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Quantity</label>
                  <input
                    type="number"
                    required
                    value={poData.qty}
                    onChange={(e) => setPoData({...poData, qty: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                {/* Unit Price */}
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Est Unit cost ($)</label>
                  <input
                    type="text"
                    required
                    value={poData.unitPrice}
                    onChange={(e) => setPoData({...poData, unitPrice: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              {activeSupplier && (
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-1.5 font-medium">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Supplier Logistics Terms</span>
                  <div className="flex justify-between">
                    <span>Average Lead Time</span>
                    <span className="font-extrabold text-slate-800">{activeSupplier.deliveryTime} Days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Performance Rating</span>
                    <span className="font-extrabold text-emerald-600">{activeSupplier.performanceScore}% Qualified</span>
                  </div>
                </div>
              )}

              <div className="border-t border-slate-100 pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPoModal(false)}
                  className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Approve and Issue PO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
