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
