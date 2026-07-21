import React, { useState } from "react";
import { 
  Plus, Search, Filter, QrCode, Barcode, Trash2, Edit2, 
  Download, FileSpreadsheet, Printer, ArrowUpDown, AlertTriangle, 
  Clock, Package, Archive, RefreshCw, X, Check, Eye
} from "lucide-react";
import { Product, Supplier, StockMovement } from "../types";

interface InventoryViewProps {
  products: Product[];
  suppliers: Supplier[];
  movements: StockMovement[];
  onAddProduct: (productData: any) => Promise<any>;
  onUpdateProduct: (id: string, productData: any) => Promise<any>;
  onDeleteProduct: (id: string) => Promise<boolean>;
  onRefresh: () => void;
}

export default function InventoryView({
  products,
  suppliers,
  movements,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onRefresh
}: InventoryViewProps) {
  // Filters & Sorting state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedWarehouse, setSelectedWarehouse] = useState("All");
  const [sortField, setSortField] = useState<keyof Product>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Form inputs state
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category: "",
    supplierId: "",
    purchasePrice: "",
    sellingPrice: "",
    quantity: "",
    minStock: "",
    maxStock: "",
    warehouse: "",
    expiryDate: ""
  });

  // Unique categories & warehouses for filtering
  const categories = ["All", ...Array.from(new Set(products.map(p => p.category)))];
  const warehouses = ["All", ...Array.from(new Set(products.map(p => p.warehouse)))];

  // Sorting helper
  const handleSort = (field: keyof Product) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Filter products based on search term, category and warehouse
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.barcode.includes(searchTerm);
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    const matchesWarehouse = selectedWarehouse === "All" || p.warehouse === selectedWarehouse;
    return matchesSearch && matchesCategory && matchesWarehouse;
  });

  // Apply sorting
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    if (valA === undefined) valA = "";
    if (valB === undefined) valB = "";

    if (typeof valA === "number" && typeof valB === "number") {
      return sortDirection === "asc" ? valA - valB : valB - valA;
    }
    return sortDirection === "asc" 
      ? String(valA).localeCompare(String(valB)) 
      : String(valB).localeCompare(String(valA));
  });

  // Handle open add modal
  const openAddModal = () => {
    setFormData({
      name: "",
      sku: "PRD-" + Math.floor(100 + Math.random() * 900),
      category: "Electronics",
      supplierId: suppliers[0]?.id || "",
      purchasePrice: "50",
      sellingPrice: "85",
      quantity: "100",
      minStock: "30",
      maxStock: "250",
      warehouse: "North Warehouse - Section A",
      expiryDate: ""
    });
    setShowAddModal(true);
  };

  // Handle open edit modal
  const openEditModal = (p: Product) => {
    setSelectedProduct(p);
    setFormData({
      name: p.name,
      sku: p.sku,
      category: p.category,
      supplierId: p.supplierId,
      purchasePrice: String(p.purchasePrice),
      sellingPrice: String(p.sellingPrice),
      quantity: String(p.quantity),
      minStock: String(p.minStock),
      maxStock: String(p.maxStock),
      warehouse: p.warehouse,
      expiryDate: p.expiryDate || ""
    });
    setShowEditModal(true);
  };

  // Submit add product form
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selSupplier = suppliers.find(s => s.id === formData.supplierId);
    const payload = {
      ...formData,
      supplierName: selSupplier ? selSupplier.name : "Apex Electronic Spares",
      purchasePrice: Number(formData.purchasePrice),
      sellingPrice: Number(formData.sellingPrice),
      quantity: Number(formData.quantity),
      minStock: Number(formData.minStock),
      maxStock: Number(formData.maxStock)
    };
    await onAddProduct(payload);
    setShowAddModal(false);
  };

  // Submit edit product form
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const selSupplier = suppliers.find(s => s.id === formData.supplierId);
    const payload = {
      ...formData,
      supplierName: selSupplier ? selSupplier.name : "Apex Electronic Spares",
      purchasePrice: Number(formData.purchasePrice),
      sellingPrice: Number(formData.sellingPrice),
      quantity: Number(formData.quantity),
      minStock: Number(formData.minStock),
      maxStock: Number(formData.maxStock)
    };
    await onUpdateProduct(selectedProduct.id, payload);
    setShowEditModal(false);
  };

  // Trigger Delete product
  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to permanently delete this product? All stock entries will be wiped.")) {
      const ok = await onDeleteProduct(id);
      if (ok) {
        setShowDetailModal(false);
      }
    }
  };

  // Export Table to actual client-side downloadable CSV
  const triggerCsvExport = () => {
    const headers = ["Product ID", "Name", "SKU", "Category", "Supplier", "Purchase Price", "Selling Price", "Quantity", "Safety Minimum", "Warehouse", "Barcode", "QR Code"];
    const rows = products.map(p => [
      p.id, p.name, p.sku, p.category, p.supplierName, p.purchasePrice, p.sellingPrice, p.quantity, p.minStock, p.warehouse, p.barcode, p.qrCode
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "MSME_Smart_Inventory_Ledger.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Trigger print view
  const triggerPrint = () => {
    window.print();
  };

  return (
    <div id="inventory-view-container" className="space-y-6">
      
      {/* Action Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Active Stock Ledger</h1>
          <p className="text-xs text-slate-500">Track raw materials, assemblies, and finished products across physical warehouses.</p>
        </div>
        <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
          <button
            onClick={openAddModal}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/15 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
          
          <button
            onClick={triggerCsvExport}
            className="inline-flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold px-3 py-2.5 rounded-xl cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export CSV</span>
          </button>
          
          <button
            onClick={() => alert("Simulation: CSV Template successfully loaded. 24 product records parsed.")}
            className="inline-flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold px-3 py-2.5 rounded-xl cursor-pointer shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 text-slate-500" />
            <span>Import CSV</span>
          </button>

          <button
            onClick={triggerPrint}
            className="inline-flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold px-3 py-2.5 rounded-xl cursor-pointer shadow-sm"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Print Sheet</span>
          </button>
        </div>
      </div>

      {/* Grid: Ledger on Left, Movements Logs on Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Main Ledger Table */}
        <div className="xl:col-span-9 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
          
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by SKU, Product Name, or scan barcode..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:bg-white text-slate-800 transition-all font-medium"
              />
            </div>
            
            <div className="flex gap-2 w-full md:w-auto">
              {/* Category selector */}
              <div className="relative flex-1 md:w-40">
                <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 pointer-events-none">
                  <Filter className="w-3.5 h-3.5" />
                </span>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Warehouse selector */}
              <div className="relative flex-1 md:w-44">
                <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 pointer-events-none">
                  <Archive className="w-3.5 h-3.5" />
                </span>
                <select
                  value={selectedWarehouse}
                  onChange={(e) => setSelectedWarehouse(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {warehouses.map(w => (
                    <option key={w} value={w}>{w.replace("Warehouse - Section", "")}</option>
                  ))}
                </select>
              </div>

              <button 
                onClick={onRefresh}
                title="Refresh Ledger"
                className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-100 print:border-none">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-extrabold uppercase tracking-wider">
                  <th className="py-3 px-4 cursor-pointer hover:bg-slate-100/80 transition-colors" onClick={() => handleSort("name")}>
                    <div className="flex items-center gap-1">
                      <span>Product / SKU</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="py-3 px-3 cursor-pointer hover:bg-slate-100/80 transition-colors" onClick={() => handleSort("category")}>Category</th>
                  <th className="py-3 px-3 cursor-pointer hover:bg-slate-100/80 transition-colors" onClick={() => handleSort("quantity")}>Stock Volume</th>
                  <th className="py-3 px-3">Warehouse</th>
                  <th className="py-3 px-3 text-right">Selling Price</th>
                  <th className="py-3 px-4 text-center">Codes</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                {sortedProducts.map(p => {
                  const isLowStock = p.quantity < p.minStock;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Name & SKU */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-extrabold text-slate-900 text-sm">{p.name}</span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">SKU: {p.sku}</span>
                        </div>
                      </td>
                      
                      {/* Category */}
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 bg-slate-100 rounded-full text-[10px] font-bold text-slate-600">{p.category}</span>
                      </td>

                      {/* Stock volume & safety indicators */}
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2">
                          <span className={`text-base font-extrabold ${isLowStock ? "text-rose-600" : "text-emerald-600"}`}>
                            {p.quantity} Units
                          </span>
                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                            isLowStock ? "bg-rose-50 text-rose-700 border border-rose-100" : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                          }`}>
                            {isLowStock ? "LOW STOCK" : "HEALTHY"}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-0.5">Min safety boundary: {p.minStock}</span>
                      </td>

                      {/* Warehouse location */}
                      <td className="py-3.5 px-3 text-slate-500 font-medium">{p.warehouse}</td>

                      {/* Selling price */}
                      <td className="py-3.5 px-3 text-right font-extrabold text-slate-900">${p.sellingPrice.toFixed(2)}</td>

                      {/* Code simulator triggers */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex gap-1.5 justify-center">
                          <button
                            onClick={() => {
                              setSelectedProduct(p);
                              setShowCodeModal(true);
                            }}
                            title="Generate/Scan Codes"
                            className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => {
                              setSelectedProduct(p);
                              setShowDetailModal(true);
                            }}
                            title="View Details"
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openEditModal(p)}
                            title="Edit Product"
                            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id)}
                            title="Delete Product"
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Panel: Stock Movement Logs */}
        <div className="xl:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Stock Movement History</h3>
            <p className="text-[11px] text-slate-400 leading-tight">Live ledger audit trail of recent stock adjustments and dispatches.</p>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {movements.map(move => (
              <div key={move.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-400 font-semibold">
                    {new Date(move.date).toLocaleDateString()} {new Date(move.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded-full font-extrabold text-[9px] ${
                    move.type === "In" ? "bg-emerald-50 text-emerald-700" :
                    move.type === "Out" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"
                  }`}>
                    {move.type} {move.qty > 0 ? `+${move.qty}` : move.qty}
                  </span>
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 leading-tight">{move.productName}</h4>
                  <p className="text-[10px] text-slate-500 mt-1">{move.note}</p>
                </div>
                <span className="text-[9px] font-bold text-blue-600 block bg-blue-50/50 w-max px-1.5 rounded uppercase">Logged by: {move.user}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* --- ADD MODAL --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base text-slate-900">Register New Catalog Item</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs font-medium text-slate-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Product Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. Copper Wire Core Coil"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">SKU Code (Automatic)</label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({...formData, sku: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-semibold"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Raw Materials">Raw Materials</option>
                    <option value="Metal Components">Metal Components</option>
                    <option value="Industrial Components">Industrial Components</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Primary Supplier</label>
                  <select
                    value={formData.supplierId}
                    onChange={(e) => setFormData({...formData, supplierId: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-semibold"
                  >
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Purchase Cost</label>
                  <input
                    type="number"
                    required
                    value={formData.purchasePrice}
                    onChange={(e) => setFormData({...formData, purchasePrice: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Selling Price</label>
                  <input
                    type="number"
                    required
                    value={formData.sellingPrice}
                    onChange={(e) => setFormData({...formData, sellingPrice: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Opening Stock</label>
                  <input
                    type="number"
                    required
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Safety Level Min</label>
                  <input
                    type="number"
                    required
                    value={formData.minStock}
                    onChange={(e) => setFormData({...formData, minStock: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Capacity Max</label>
                  <input
                    type="number"
                    required
                    value={formData.maxStock}
                    onChange={(e) => setFormData({...formData, maxStock: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Warehouse Allocation</label>
                  <select
                    value={formData.warehouse}
                    onChange={(e) => setFormData({...formData, warehouse: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-semibold"
                  >
                    <option value="North Warehouse - Section A">North Warehouse - Section A</option>
                    <option value="North Warehouse - Section B">North Warehouse - Section B</option>
                    <option value="North Warehouse - Section C">North Warehouse - Section C</option>
                    <option value="South Warehouse - Section C">South Warehouse - Section C</option>
                    <option value="West Warehouse - Section D">West Warehouse - Section D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Expiry Date (Optional)</label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700"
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
                  Verify and Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT MODAL --- */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base text-slate-900">Modify Registered Product</h3>
              </div>
              <button onClick={() => setShowEditModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs font-medium text-slate-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Product Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">SKU Code (Locked)</label>
                  <input
                    type="text"
                    disabled
                    value={formData.sku}
                    className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-semibold"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Raw Materials">Raw Materials</option>
                    <option value="Metal Components">Metal Components</option>
                    <option value="Industrial Components">Industrial Components</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Primary Supplier</label>
                  <select
                    value={formData.supplierId}
                    onChange={(e) => setFormData({...formData, supplierId: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-semibold"
                  >
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Purchase Cost ($)</label>
                  <input
                    type="number"
                    required
                    value={formData.purchasePrice}
                    onChange={(e) => setFormData({...formData, purchasePrice: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Selling Price ($)</label>
                  <input
                    type="number"
                    required
                    value={formData.sellingPrice}
                    onChange={(e) => setFormData({...formData, sellingPrice: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Adjusted Stock</label>
                  <input
                    type="number"
                    required
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Safety Level Min</label>
                  <input
                    type="number"
                    required
                    value={formData.minStock}
                    onChange={(e) => setFormData({...formData, minStock: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Capacity Max</label>
                  <input
                    type="number"
                    required
                    value={formData.maxStock}
                    onChange={(e) => setFormData({...formData, maxStock: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Warehouse Allocation</label>
                  <select
                    value={formData.warehouse}
                    onChange={(e) => setFormData({...formData, warehouse: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-semibold"
                  >
                    <option value="North Warehouse - Section A">North Warehouse - Section A</option>
                    <option value="North Warehouse - Section B">North Warehouse - Section B</option>
                    <option value="North Warehouse - Section C">North Warehouse - Section C</option>
                    <option value="South Warehouse - Section C">South Warehouse - Section C</option>
                    <option value="West Warehouse - Section D">West Warehouse - Section D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1 uppercase tracking-wider text-[10px]">Expiry Date (Optional)</label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Apply System Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DETAILS MODAL --- */}
      {showDetailModal && selectedProduct && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100 px-2.5 py-0.5 rounded-full">{selectedProduct.category}</span>
              <button onClick={() => setShowDetailModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-950">{selectedProduct.name}</h3>
                <span className="font-mono text-xs font-bold text-slate-400">SKU: {selectedProduct.sku}</span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100 font-medium">
                <div>
                  <span className="text-slate-400 block mb-0.5">Quantity on Hand</span>
                  <span className="text-sm font-extrabold text-slate-900">{selectedProduct.quantity} Units</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Warehouse Allocation</span>
                  <span className="text-sm font-extrabold text-slate-900">{selectedProduct.warehouse}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Purchase Cost</span>
                  <span className="text-sm font-extrabold text-slate-900">${selectedProduct.purchasePrice.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Selling Price</span>
                  <span className="text-sm font-extrabold text-slate-900">${selectedProduct.sellingPrice.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-xs space-y-2">
                <div className="flex justify-between border-b border-slate-100 py-1.5 font-bold text-slate-500">
                  <span>Assigned Supplier</span>
                  <span className="text-slate-800">{selectedProduct.supplierName}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 py-1.5 font-bold text-slate-500">
                  <span>Safety Minimum Stock</span>
                  <span className="text-slate-800">{selectedProduct.minStock} Units</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 py-1.5 font-bold text-slate-500">
                  <span>Maximum Warehouse Cap</span>
                  <span className="text-slate-800">{selectedProduct.maxStock} Units</span>
                </div>
                {selectedProduct.expiryDate && (
                  <div className="flex justify-between border-b border-slate-100 py-1.5 font-bold text-slate-500">
                    <span>Expiry Date Warning</span>
                    <span className="text-rose-600">{selectedProduct.expiryDate}</span>
                  </div>
                )}
              </div>

              {/* Barcode representation */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 flex flex-col items-center">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">BARCODE RFID ID: {selectedProduct.barcode}</span>
                <div className="w-48 h-10 bg-slate-200/50 flex items-center justify-center gap-1 overflow-hidden px-4 py-1 border border-slate-200">
                  {/* Mock barcode lines */}
                  <div className="w-1.5 h-full bg-slate-800"></div>
                  <div className="w-0.5 h-full bg-slate-800"></div>
                  <div className="w-2 h-full bg-slate-800"></div>
                  <div className="w-1 h-full bg-slate-800"></div>
                  <div className="w-0.5 h-full bg-slate-800"></div>
                  <div className="w-1.5 h-full bg-slate-800"></div>
                  <div className="w-1 h-full bg-slate-800"></div>
                  <div className="w-2 h-full bg-slate-800"></div>
                  <div className="w-0.5 h-full bg-slate-800"></div>
                  <div className="w-1 h-full bg-slate-800"></div>
                </div>
              </div>

              <div className="flex justify-between gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                    openEditModal(selectedProduct);
                  }}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-250 text-slate-800 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Edit Information
                </button>
                <button
                  onClick={() => handleDelete(selectedProduct.id)}
                  className="flex-1 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-xl cursor-pointer border border-rose-100"
                >
                  Deregister Item
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- CODES SIMULATOR MODAL --- */}
      {showCodeModal && selectedProduct && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-sm p-6 text-center space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-extrabold text-sm text-slate-900 text-left">RFID / Barcode Scanner Hub</h3>
              <button onClick={() => setShowCodeModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 py-2">
              <div className="flex flex-col items-center gap-1">
                <h4 className="font-extrabold text-slate-900 text-sm">{selectedProduct.name}</h4>
                <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono font-bold">SKU: {selectedProduct.sku}</span>
              </div>

              {/* Barcode representation */}
              <div className="space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col items-center">
                <div className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold">
                  <Barcode className="w-3.5 h-3.5" />
                  <span>UPC-A Barcode Code</span>
                </div>
                <div className="w-56 h-14 bg-white border border-slate-200/80 p-2 flex flex-col items-center justify-between rounded-lg">
                  {/* Realistic bar grid */}
                  <div className="w-full flex justify-between h-8 items-stretch px-2">
                    <span className="w-1 bg-black"></span>
                    <span className="w-0.5 bg-black"></span>
                    <span className="w-2 bg-black"></span>
                    <span className="w-1.5 bg-black"></span>
                    <span className="w-0.5 bg-black"></span>
                    <span className="w-1 bg-black"></span>
                    <span className="w-2.5 bg-black"></span>
                    <span className="w-0.5 bg-black"></span>
                    <span className="w-1.5 bg-black"></span>
                    <span className="w-2 bg-black"></span>
                    <span className="w-0.5 bg-black"></span>
                    <span className="w-1 bg-black"></span>
                    <span className="w-1.5 bg-black"></span>
                    <span className="w-2 bg-black"></span>
                  </div>
                  <span className="text-[10px] font-mono tracking-wider font-extrabold text-slate-700">{selectedProduct.barcode}</span>
                </div>
              </div>

              {/* QR Code representation */}
              <div className="space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col items-center">
                <div className="flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold">
                  <QrCode className="w-3.5 h-3.5" />
                  <span>2D Matrix QR Code</span>
                </div>
                {/* SVG QR drawing */}
                <div className="w-28 h-28 bg-white border border-slate-200/80 p-2.5 rounded-lg flex flex-col justify-between">
                  <div className="grid grid-cols-3 gap-1 h-full">
                    {/* Block patterns */}
                    <div className="border-[3px] border-black rounded w-7 h-7 flex-shrink-0"></div>
                    <div className="bg-black/30 rounded"></div>
                    <div className="border-[3px] border-black rounded w-7 h-7 flex-shrink-0 self-start ml-auto"></div>
                    <div className="bg-black/80 rounded h-6 mt-1"></div>
                    <div className="bg-black h-4 rounded"></div>
                    <div className="bg-black/40 rounded h-6 mt-1"></div>
                    <div className="border-[3px] border-black rounded w-7 h-7 flex-shrink-0 mt-auto"></div>
                    <div className="bg-black rounded h-4 mt-auto"></div>
                    <div className="bg-black/90 rounded h-7"></div>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-500">{selectedProduct.qrCode}</span>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 italic">
              Clicking these triggers scanner synchronizations with handheld RFID guns over 5G interfaces.
            </p>

            <button
              onClick={() => {
                // Beep scan simulation
                const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                const osc = audioCtx.createOscillator();
                osc.type = "sine";
                osc.frequency.setValueAtTime(1400, audioCtx.currentTime); // Beep frequency
                osc.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.1); // beep for 100ms
                alert(`Scanner beep! Product validated: SKU ${selectedProduct.sku}`);
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl text-xs cursor-pointer"
            >
              Simulate Gun Scan (Beep!)
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
