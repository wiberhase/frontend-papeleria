import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { InventoryHeader } from './Inventory/InventoryHeader';
import { POSView } from './Inventory/POSView';
import { ProductManagerView } from './Inventory/ProductManagerView';
import { SalesHistoryView } from './Inventory/SalesHistoryView';
import { CashFlowView } from './Inventory/CashFlowView';

// ✅ Usamos la variable de entorno para que funcione en el celular
const BASE_URL = import.meta.env.VITE_API_URL;
const API_URL = `${BASE_URL}/api`;

interface InventoryModuleProps {
  products: any[];
  onRefresh: () => void;
  setMobileMenuOpen?: (open: boolean) => void;
}

export function InventoryModule({ products, onRefresh, setMobileMenuOpen }: InventoryModuleProps) {
  // --- ESTADOS GLOBALES DEL MÓDULO ---
  const [view, setView] = useState('pos');
  const [cart, setCart] = useState<any[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [cashFlow, setCashFlow] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // --- LÓGICA CARRITO ---
  const addToCart = (p: any) => {
    if (p.stock <= 0) return alert("Producto agotado");
    const existing = cart.find(c => c.product.id === p.id);
    if (existing) {
      if (existing.qty >= p.stock) return alert("No hay más stock disponible");
      setCart(cart.map(c => c.product.id === p.id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { product: p, qty: 1 }]);
    }
  };

  const updateQty = (id: string, qty: number) => {
    if (qty < 1) return setCart(cart.filter(c => c.product.id !== id));
    setCart(cart.map(c => c.product.id === id ? { ...c, qty: qty } : c));
  };

  // --- 💰 FINALIZAR VENTA (CONEXIÓN LARAVEL) ---
  const handleCheckout = async () => {
    if (cart.length === 0) return;

    const total = cart.reduce((acc, item) => acc + (item.product.price * item.qty), 0);
    const profit = cart.reduce((acc, item) => acc + ((item.product.price - item.product.cost) * item.qty), 0);
    
    const ventaData = {
      total,
      total_items: cart.reduce((acc, item) => acc + item.qty, 0),
      ganancia: profit,
      productos: cart.map(item => ({
        product_id: item.product.id,
        cantidad: item.qty,
        precio: item.product.price
      }))
    };

    setIsProcessing(true);
    try {
      // ✅ Intentamos guardar en la base de datos real
      const res = await axios.post(`${API_URL}/ventas`, ventaData);
      
      if (res.data.success) {
        // Actualizamos reportes locales
        const newSale = {
          id: res.data.folio || Date.now().toString(),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          items: ventaData.total_items,
          total,
          profit
        };

        setSales([newSale, ...sales]);
        
        // Registrar en flujo de caja local
        setCashFlow(prev => [{
          id: Date.now().toString(),
          type: 'income',
          amount: total,
          description: `Venta POS #${newSale.id.slice(-4)}`,
          date: new Date().toLocaleString()
        }, ...prev]);

        setCart([]);
        onRefresh(); // 🔄 Recargamos productos para ver el stock actualizado
        alert(`Venta registrada: ${res.data.folio} ✅`);
      }
    } catch (e) {
      console.error("Error al procesar cobro:", e);
      alert("Error al conectar con la base de datos.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualTransaction = (type: string, amount: number, desc: string) => {
    setCashFlow(prev => [{
      id: Date.now().toString(),
      type,
      amount,
      description: desc,
      date: new Date().toLocaleString()
    }, ...prev]);
  };

  return (
    <div className="flex flex-1 flex-col h-full bg-slate-950 overflow-hidden font-sans">
      <InventoryHeader 
        currentView={view} 
        setView={setView} 
        onRefresh={onRefresh}
        isLoading={isProcessing}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      <main className="flex-1 overflow-hidden relative">
        {view === 'pos' && (
          <POSView 
             products={products} 
             cart={cart} 
             addToCart={addToCart} 
             updateQty={updateQty} 
             onCheckout={handleCheckout}
             search={search}
             setSearch={setSearch}
          />
        )}

        {view === 'products' && (
          <ProductManagerView 
             products={products} 
             onRefresh={onRefresh} 
          />
        )}

        {view === 'sales' && (
          <SalesHistoryView sales={sales} clearSales={() => setSales([])}/>
        )}

        {view === 'cash' && (
          <CashFlowView cashFlow={cashFlow} addTransaction={handleManualTransaction}/>
        )}
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 20px; }
      `}</style>
    </div>
  );
}