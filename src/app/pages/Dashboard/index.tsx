import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/contexts/AuthContext';
import axios from 'axios'; 
import { Sidebar } from './Sidebar';
import { WhatsAppModule } from './components/WhatsAppModule';
import { InventoryModule } from './components/InventoryModule';

const BASE_URL = import.meta.env.VITE_API_URL;
const API_URL = `${BASE_URL}/api`;

export default function Dashboard() {
  const navigate = useNavigate();
  const { logout, isAuthenticated } = useAuth();
  
  const [activeTab, setActiveTab] = useState('inventory');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile && activeTab === 'whatsapp') {
        setActiveTab('inventory');
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [activeTab]);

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
        imagen: p.imagen ? `${BASE_URL}${p.imagen}` : null 
      }));
      setProducts(mappedProducts);
    } catch (error) {
      console.error("Error cargando productos:", error);
    }
  };

  useEffect(() => {
    const hasToken = localStorage.getItem('ACCESS_TOKEN');
    if (isAuthenticated || hasToken) fetchProducts();
  }, [isAuthenticated]);

  const hasToken = localStorage.getItem('ACCESS_TOKEN');
  if (!isAuthenticated && !hasToken) return null;

  return (
    /* Contenedor principal:
       - Móvil: min-h-screen (permite crecer)
       - PC: h-screen + overflow-hidden (fijo y sin scroll global)
    */
    <div className="flex flex-col md:flex-row min-h-screen md:h-screen w-full bg-slate-950 text-slate-100 font-sans relative overflow-x-hidden md:overflow-hidden">
      
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        mobileMenuOpen={mobileMenuOpen} 
        setMobileMenuOpen={setMobileMenuOpen}
        onLogout={logout}
        isMobile={isMobile}
      />

      {/* Main Content Area:
          - md:h-full y md:overflow-hidden para que en PC el scroll 
            solo ocurra DENTRO de los módulos.
      */}
      <main className="flex-1 flex flex-col min-w-0 w-full relative bg-slate-950 min-h-screen md:h-full md:overflow-hidden">
        
        {mobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black/60 z-[60] md:hidden backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Módulo de Inventario:
            - En PC (md:h-full) obliga al contenido interno a manejar su propio scroll.
            - En móvil (h-auto) deja que el contenido se expanda hacia abajo.
        */}
        <div className={`w-full ${activeTab === 'inventory' ? 'flex flex-col flex-1 h-auto md:h-full' : 'hidden'}`}>
          <InventoryModule 
            products={products} 
            onRefresh={fetchProducts} 
            setMobileMenuOpen={setMobileMenuOpen}
            setActiveTab={setActiveTab}
            isMobile={isMobile}
          />
        </div>

        {!isMobile && (
          <div className={`w-full ${activeTab === 'whatsapp' ? 'flex flex-col flex-1 h-full' : 'hidden'}`}>
            <WhatsAppModule />
          </div>
        )}
      </main>
    </div>
  );
}