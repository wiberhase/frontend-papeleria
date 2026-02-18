import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/contexts/AuthContext';
import axios from 'axios'; // Importante para cargar los productos
import { Sidebar } from './Sidebar';
import { WhatsAppModule } from './components/WhatsAppModule';
import { InventoryModule } from './components/InventoryModule';

const API_URL = "http://127.0.0.1:8000/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const { logout, isAuthenticated } = useAuth();
  
  // UI States
  const [activeTab, setActiveTab] = useState('inventory');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Data States (Movidos del archivo gigante aquí para pasarlos al InventoryModule)
  const [products, setProducts] = useState([]);

  // --- 1. PROTECCIÓN DE SESIÓN (PERSISTENCIA) ---
  const hasToken = localStorage.getItem('ACCESS_TOKEN');

  useEffect(() => {
    if (!isAuthenticated && !hasToken) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, hasToken, navigate]);

  // --- 2. CARGA DE DATOS DESDE LARAVEL ---
  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/productos`);
      const mappedProducts = res.data.map((p: any) => ({
        id: p.id.toString(),
        name: p.nombre,
        price: parseFloat(p.precio_venta),
        cost: parseFloat(p.precio_compra || '0'),
        stock: p.stock,
        category: p.categoria || 'General',
        sku: p.sku || '',
        imagen: p.imagen ? `http://127.0.0.1:8000${p.imagen}` : null 
      }));
      setProducts(mappedProducts);
    } catch (error) {
      console.error("Error cargando productos de Laravel:", error);
    }
  };

  // Solo cargamos productos si hay sesión
  useEffect(() => {
    if (isAuthenticated || hasToken) {
      fetchProducts();
    }
  }, [isAuthenticated, hasToken]);

  // --- 3. PANTALLA DE ESPERA (EVITA EL SALTO AL LOGIN) ---
  if (!isAuthenticated && hasToken) {
    return (
      <div className="h-screen w-full bg-slate-950 flex flex-col items-center justify-center">
        <div className="text-blue-500 animate-bounce font-bold text-xl mb-4">O</div>
        <div className="text-blue-500 animate-pulse font-bold tracking-widest text-xs">RESTAURANDO SESIÓN...</div>
      </div>
    );
  }

  if (!isAuthenticated && !hasToken) return null;

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-100 overflow-hidden font-sans">
      
      {/* Sidebar Modularizado */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        mobileMenuOpen={mobileMenuOpen} 
        setMobileMenuOpen={setMobileMenuOpen}
        onLogout={logout} 
      />

      <main className="flex-1 flex flex-col min-w-0 h-full relative bg-slate-950">
        
        {/* VISTA INVENTARIO: Le pasamos los productos y la función de recargar */}
        <div className={`flex-1 h-full ${activeTab === 'inventory' ? 'block' : 'hidden'}`}>
          <InventoryModule products={products} onRefresh={fetchProducts} />
        </div>

        {/* VISTA WHATSAPP: Se mantiene viva gracias al 'hidden' */}
        <div className={`flex-1 h-full ${activeTab === 'whatsapp' ? 'block' : 'hidden'}`}>
          <WhatsAppModule />
        </div>

      </main>
    </div>
  );
}