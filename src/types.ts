export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  supplierId: string;
  supplierName: string;
  purchasePrice: number;
  sellingPrice: number;
  quantity: number;
  minStock: number;
  maxStock: number;
  warehouse: string;
  expiryDate?: string;
  barcode: string;
  qrCode: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  rating: number; // 1-5 stars
  deliveryTime: number; // average delivery time in days
  performanceScore: number; // 0-100%
  activeOrders: number;
  totalInvoices: number;
  totalPayments: number;
}

export interface ProductionTask {
  id: string;
  productName: string;
  productId: string;
  machineName: string;
  quantityToProduce: number;
  scheduledDate: string;
  status: 'Pending' | 'Running' | 'Completed';
  efficiency: number; // efficiency percentage (e.g., 94)
  rawMaterialsNeeded: {
    name: string;
    qtyNeeded: number;
    qtyAvailable: number;
  }[];
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  date: string;
  totalAmount: number;
  status: 'Pending' | 'Completed' | 'Shipped';
  items: {
    productName: string;
    qty: number;
    price: number;
  }[];
}

export interface StockMovement {
  id: string;
  date: string;
  productName: string;
  sku: string;
  type: 'In' | 'Out' | 'Adjustment';
  qty: number;
  user: string;
  note: string;
}

export interface ForecastData {
  productId: string;
  productName: string;
  historicalSales: { month: string; sales: number }[];
  predictedDemand: number;
  confidence: number;
  accuracy: number;
  recommendation: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  supplierRecommendation: string;
}

export interface Notification {
  id: string;
  date: string;
  title: string;
  message: string;
  type: 'info' | 'alert' | 'success' | 'warning';
  read: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
