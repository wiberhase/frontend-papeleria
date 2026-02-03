export interface Product {
  id: string;
  name: string;
  price: number;
  discount?: number;
  image: string;
  category: string;
  stock: number;
  isNew?: boolean;
}

export const products: Product[] = [
  {
    id: '1',
    name: 'Cuaderno Gamer RGB',
    price: 299,
    discount: 20,
    image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400',
    category: 'Cuadernos',
    stock: 45,
    isNew: true,
  },
  {
    id: '2',
    name: 'Set de Plumas RGB Pro',
    price: 499,
    discount: 15,
    image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=400',
    category: 'Plumas',
    stock: 32,
    isNew: false,
  },
  {
    id: '3',
    name: 'Mochila Gaming Deluxe',
    price: 1299,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
    category: 'Mochilas',
    stock: 18,
    isNew: true,
  },
  {
    id: '4',
    name: 'Calculadora Científica Pro',
    price: 799,
    image: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=400',
    category: 'Electrónicos',
    stock: 25,
    isNew: false,
  },
  {
    id: '5',
    name: 'Resaltadores Neón Set',
    price: 149,
    discount: 25,
    image: 'https://images.unsplash.com/photo-1587226256671-de6be86d570c?w=400',
    category: 'Marcadores',
    stock: 67,
    isNew: false,
  },
  {
    id: '6',
    name: 'Carpeta Gaming Edition',
    price: 199,
    image: 'https://images.unsplash.com/photo-1544816565-aa9ff0d2ba73?w=400',
    category: 'Organización',
    stock: 54,
    isNew: true,
  },
];

export interface InventoryItem {
  id: string;
  product: string;
  stock: number;
  minStock: number;
  sold: number;
  category: string;
}

export const inventory: InventoryItem[] = products.map((p) => ({
  id: p.id,
  product: p.name,
  stock: p.stock,
  minStock: 10,
  sold: Math.floor(Math.random() * 50) + 10,
  category: p.category,
}));

export interface FinancialSummary {
  totalSales: number;
  dailySales: number;
  weekSales: number;
  totalProducts: number;
}

export const financialData: FinancialSummary = {
  totalSales: 125340,
  dailySales: 4850,
  weekSales: 32780,
  totalProducts: products.length,
};




// ... (Tus interfaces de products, inventory y financialData se quedan igual) ...

// ==========================================
// NUEVO: DATOS PARA "INGRESOS" (Income)
// ==========================================

export interface Transaction {
  id: string;
  concept: string;
  amount: number;
  type: 'ingreso' | 'egreso'; // Ingreso = Venta, Egreso = Gasto (luz, agua, etc)
  date: string;
  method: 'Efectivo' | 'Tarjeta' | 'Transferencia';
  status: 'Completado' | 'Pendiente';
}

export const recentTransactions: Transaction[] = [
  {
    id: 'TX-1001',
    concept: 'Venta de Cuaderno Gamer + Plumas',
    amount: 798,
    type: 'ingreso',
    date: '2023-10-24 10:30',
    method: 'Efectivo',
    status: 'Completado',
  },
  {
    id: 'TX-1002',
    concept: 'Venta Mochila Deluxe',
    amount: 1299,
    type: 'ingreso',
    date: '2023-10-24 11:15',
    method: 'Tarjeta',
    status: 'Completado',
  },
  {
    id: 'TX-1003',
    concept: 'Pago a Proveedor (Papel)',
    amount: 450,
    type: 'egreso', // Esto saldrá en rojo
    date: '2023-10-24 12:00',
    method: 'Transferencia',
    status: 'Completado',
  },
  {
    id: 'TX-1004',
    concept: 'Venta Calculadora',
    amount: 799,
    type: 'ingreso',
    date: '2023-10-24 13:45',
    method: 'Efectivo',
    status: 'Completado',
  },
  {
    id: 'TX-1005',
    concept: 'Venta Carpeta Gaming',
    amount: 199,
    type: 'ingreso',
    date: '2023-10-24 14:20',
    method: 'Efectivo',
    status: 'Completado',
  },
];

// ==========================================
// NUEVO: DATOS PARA "CORTE DE CAJA" (CashCut)
// ==========================================

export interface CashCutData {
  initialCash: number; // Fondo de caja al iniciar el día
  cashSales: number;   // Ventas en efectivo
  cardSales: number;   // Ventas con tarjeta
  expenses: number;    // Retiros de caja / Gastos chicos
  expectedTotal: number; // Lo que debería haber (calculado)
}

// Simulamos los datos del día de hoy
export const dailyCashCut: CashCutData = {
  initialCash: 1000,    // Empezaste el día con $1000
  cashSales: 3500,      // Vendiste $3500 en billetes
  cardSales: 5200,      // Vendiste $5200 en terminal (esto no está en el cajón)
  expenses: 250,        // Sacaste $250 para comprar comida o cambio
  
  // Cálculo simple: Lo que hay en caja = Fondo + Ventas Efectivo - Gastos
  get expectedTotal() {
    return this.initialCash + this.cashSales - this.expenses;
  }
};