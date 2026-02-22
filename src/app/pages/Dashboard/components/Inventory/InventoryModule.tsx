import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { InventoryHeader } from './InventoryHeader';
import { POSView } from './POSView';
import { ProductManagerView } from './ProductManagerView';
import { SalesHistoryView } from './SalesHistoryView';
import { CashFlowView } from './CashFlowView';

// ✅ Usamos la variable de entorno para que funcione en el celular
const API_URL = import.meta.env.VITE_API_URL;

export function InventoryModule() {
  // --- NAVEGACIÓN Y ESTADOS GLOBALES ---
  const [inventoryView, setInventoryView] = useState('pos');
  const [isSyncing, setIsSyncing] = useState(false);
  
  // --- DATOS ---
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [cashFlow, setCashFlow] = useState<any[]>([]);
  const [prodSearch, setProdSearch] = useState("");

  // --- 🛰️ SINCRONIZACIÓN (Obtener datos de Laravel) ---
  const fetchProducts = useCallback(async () => {
    setIsSyncing(true);
    try {
      const res = await axios.get(`${API_URL}/api/productos?nocache=${Date.now()}`);
      
      // Mapeo para asegurar que el frontend entienda los datos del backend
      const mapped = res.data.map((p: any) => ({
        id: p.id.toString(),
        name: p.nombre,
        price: parseFloat(p.precio_venta),
        cost: parseFloat(p.precio_compra || '0'),
        stock: p.stock,
        category: p.categoria || 'General',
        sku: p.sku || '',
        imagen: p.imagen ? `${API_URL}${p.imagen}` : null 
      })); 
      setProducts(mapped);
    } catch (e) {
      console.error("Error de conexión al catálogo");
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // --- 🛠️ LÓGICA DE GUARDADO (Pasada al Administrador de Productos) ---
  const handleSaveProductWrapper = async (formData: FormData, isEdit: boolean, id?: string) => {
    setIsSyncing(true);
    try {
        if (isEdit && id) {
            // Laravel requiere _method PUT para procesar archivos vía POST
            formData.append('_method', 'PUT');
            await axios.post(`${API_URL}/api/productos/${id}`, formData, { 
                headers: { 'Content-Type': 'multipart/form-data' } 
            });
        } else {
            await axios.post(`${API_URL}/api/productos`, formData);
        }
        await fetchProducts(); // Recargar lista
        alert("¡Inventario actualizado! ✅");
    } catch(e) { 
        alert("Error al guardar el producto"); 
    } finally { 
        setIsSyncing(false); 
    }
  };

  // --- 💰 LÓGICA DE CAJA Y POS ---
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    // Aquí conectarías con tu futuro VentaController en Laravel
    alert("Procesando cobro...");
    // Al terminar, limpiar carrito y recargar
    setCart([]);
    await fetchProducts();
  };
  
  const addToCart = (p: any) => {
    if (p.stock <= 0) return alert("Sin existencias");
    const existing = cart.find(c => c.product.id === p.id);
    if (existing) {
        setCart(cart.map(c => c.product.id === p.id ? { ...c, qty: c.qty + 1 } : c));
    } else {
        setCart([...cart, { product: p, qty: 1 }]);
    }
  };

  const updateCartQty = (id: string, n: number) => {
    if (n < 1) return setCart(cart.filter(c => c.product.id !== id));
    setCart(cart.map(c => c.product.id === id ? { ...c, qty: n } : c));
  };

  return (
    <div className="flex flex-1 flex-col h-full bg-slate-950 overflow-hidden font-sans">
      
      <InventoryHeader 
        currentView={inventoryView} 
        setView={setInventoryView} 
        onRefresh={fetchProducts} 
        isLoading={isSyncing} 
      />

      <main className="flex-1 overflow-hidden relative">
        {inventoryView === 'pos' && (
            <POSView 
            products={products} 
            cart={cart}
            search={prodSearch}
            setSearch={setProdSearch}
            addToCart={addToCart}
            updateQty={updateCartQty}
            onCheckout={handleCheckout}
            />
        )}

        {inventoryView === 'products' && (
            <ProductManagerView 
            products={products}
            onSave={handleSaveProductWrapper}
            onDelete={async (id) => { /* lógica delete */ }}
            isSyncing={isSyncing}
            />
        )}

        {inventoryView === 'sales' && (
            <SalesHistoryView sales={sales} />
        )}

        {inventoryView === 'cash' && (
            <CashFlowView cashFlow={cashFlow} />
        )}
      </main>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 20px; }
      `}</style>
    </div>
  );
}