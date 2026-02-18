import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/app/contexts/AuthContext';
import axios from 'axios';
import logoOrozco from '../../assets/logos.png';
import { 
  Search, User, Menu, X, Facebook, Instagram, Phone, LayoutDashboard,
  Gamepad2, BookOpen, Monitor, ChevronDown, Sparkles, ChevronRight,
  Plus, X as XIcon, Package, Minus, ShoppingBag // Iconos adicionales
} from 'lucide-react';

// --- CONFIGURACIÓN ---
const API_URL = "http://127.0.0.1:8000";

// --- DATOS ESTÁTICOS ---
const topCategorias = [
  { label: "OFERTAS", slug: "ofertas", img: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&q=80", color: "from-red-600 to-orange-500" },
  { label: "IMPRESIÓN", slug: "impresión", img: "https://images.unsplash.com/photo-1562564055-71e051d33c19?w=400&q=80", color: "from-blue-600 to-cyan-500" }, 
  { label: "ARTE", slug: "arte", img: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&q=80", color: "from-green-600 to-emerald-500" }, 
  { label: "TECNOLOGÍA", slug: "tecnología", img: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80", color: "from-purple-600 to-pink-500" },
  { label: "ESCOLAR", slug: "escolar", img: "https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=400&q=80", color: "from-yellow-500 to-amber-500" },
  { label: "OFICINA", slug: "oficina", img: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=400&q=80", color: "from-slate-600 to-gray-500" },
];

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const menuRef = useRef(null);

  const [recProducts, setRecProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  
  // --- NUEVOS ESTADOS: Modal de detalles del producto ---
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [cotizacion, setCotizacion] = useState(() => {
    const saved = localStorage.getItem('orozco_cart_header');
    return saved ? JSON.parse(saved) : [];
  });

  // --- LÓGICA DE DETECCIÓN DE DISPOSITIVO ---
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- CAMBIO SOLICITADO: Navegación unificada ---
  const getCategoryPath = (slug = "") => {
    return slug ? `/categorias/${slug}` : "/categorias/tecnología";
  };

  useEffect(() => {
    axios.get(`${API_URL}/api/productos?t=${Date.now()}`)
      .then(response => {
        setAllProducts(response.data);
        const ordenados = [...response.data].sort((a, b) => (b.clicks || 0) - (a.clicks || 0)).slice(0, 3);
        setRecProducts(ordenados);
      })
      .catch(error => console.error("Error:", error));
  }, []);

  useEffect(() => {
    if (searchTerm.trim().length > 0) {
      const results = allProducts.filter(product => 
        product.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.categoria && product.categoria.toLowerCase().includes(searchTerm.toLowerCase()))
      ).slice(0, 5);
      setSearchResults(results);
      setShowResults(true);
    } else {
      setShowResults(false);
    }
  }, [searchTerm, allProducts]);

  useEffect(() => {
    localStorage.setItem('orozco_cart_header', JSON.stringify(cotizacion));
  }, [cotizacion]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenu(null);
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleMenu = (menuName) => {
    setActiveMenu(activeMenu === menuName ? null : menuName);
  };

  const handleProductClick = async (id) => {
      try { await axios.post(`${API_URL}/api/productos/${id}/click`); } catch(e) {}
      setActiveMenu(null);
      setMobileMenuOpen(false);
      setShowResults(false);
      setSearchTerm("");
      navigate('/');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && searchTerm) {
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
      setShowResults(false);
      setMobileMenuOpen(false);
    }
  };

  // --- NUEVAS FUNCIONES: Lógica de cotización desde header ---
  const verDetallesProducto = (producto, e) => {
    e.stopPropagation(); // Evitar que se active el click del contenedor padre
    setProductoSeleccionado(producto);
    setShowResults(false); // Cerrar resultados al abrir modal
  };

  const agregarACotizacion = (producto, e) => {
    e.stopPropagation();
    try { axios.post(`${API_URL}/api/productos/${producto.id}/click`); } catch(e) {}
    
    const existe = cotizacion.find(item => item.id === producto.id);
    if (existe) {
      if (existe.qty + 1 > producto.stock) {
        alert(`Solo tenemos ${producto.stock} unidades disponibles`);
        return;
      }
      setCotizacion(cotizacion.map(item => 
        item.id === producto.id ? { ...item, qty: item.qty + 1 } : item
      ));
    } else {
      if (producto.stock < 1) {
        alert("Producto agotado");
        return;
      }
      setCotizacion([...cotizacion, { ...producto, qty: 1 }]);
    }
  };

  const cerrarModal = () => {
    setProductoSeleccionado(null);
  };

  // --- NUEVA FUNCIÓN: Obtener categoría formateada ---
  const getCategoriaNombre = (prod) => {
    if (prod.categoria) {
      return prod.categoria.split(',').join(' + ').toUpperCase();
    }
    return "GENERAL";
  };

  const SearchResultsList = () => {
    if (!showResults || searchResults.length === 0) return null;
    return (
      <div className="absolute top-full left-0 w-full bg-[#1b2838] border border-[#2a3f5f] rounded-b-xl shadow-2xl z-50 overflow-hidden mt-1 animate-in fade-in zoom-in-95 duration-100">
        {searchResults.map((item) => (
          <div key={item.id} className="flex items-center gap-3 p-3 hover:bg-[#2a3f5f] cursor-pointer border-b border-[#2a3f5f]/50 last:border-0 group transition-colors">
            <img 
              src={item.imagen ? `${API_URL}${item.imagen}` : "https://placehold.co/100x100/1b2838/66c0f4?text=IMG"} 
              className="w-10 h-10 object-cover rounded bg-black/20 group-hover:scale-105 transition-transform" 
              alt=""
              onClick={() => handleProductClick(item.id)}
            />
            <div className="flex-1 min-w-0" onClick={() => handleProductClick(item.id)}>
              <h4 className="text-white text-xs font-bold truncate group-hover:text-[#66c0f4] transition-colors">{item.nombre}</h4>
              <p className="text-slate-400 text-[10px]">${item.precio_venta}</p>
            </div>
            {/* --- NUEVO: Botón para ver detalles --- */}
            <button
              onClick={(e) => verDetallesProducto(item, e)}
              className="p-1.5 bg-[#2a3f5f] rounded-lg hover:bg-[#66c0f4] hover:text-[#171a21] transition-colors"
              title="Ver detalles del producto"
            >
              <ChevronRight size={14} className="text-white" />
            </button>
          </div>
        ))}
        
        <div 
          onClick={() => { navigate(`/search?q=${searchTerm}`); setShowResults(false); setMobileMenuOpen(false); }}
          className="p-2 text-center bg-[#171a21] hover:bg-[#20252e] cursor-pointer border-t border-[#2a3f5f]"
        >
          <span className="text-[10px] text-[#66c0f4] font-bold uppercase tracking-wide">Ver todos los resultados</span>
        </div>
      </div>
    );
  };

  return (
    <header className="bg-[#171a21] text-white border-b border-[#2a3f5f] sticky top-0 z-50 shadow-lg relative" ref={menuRef}>
      <div className="h-1 bg-gradient-to-r from-[#1b2838] via-[#66c0f4] to-[#1b2838]" />
      <div className="container mx-auto px-3 sm:px-4">
        <div className="flex items-center justify-between h-14 sm:h-16">
          
          <div className="flex items-center space-x-4">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden text-gray-300 hover:text-white p-2">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="relative group cursor-pointer" onClick={() => navigate('/')}>
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur opacity-60" />
              <img src={logoOrozco} className="relative h-10 sm:h-12 md:h-16 w-auto object-contain" alt="Logo" />
            </div>
          </div>

          <nav className="hidden md:flex space-x-6 lg:space-x-8 h-full items-center">
            <button onClick={() => toggleMenu('recs')} className={`h-full flex items-center gap-1 border-b-2 px-1 transition-colors outline-none ${activeMenu === 'recs' ? 'border-[#66c0f4] text-white bg-[#2a3f5f]/30' : 'border-transparent text-gray-300 hover:text-white'}`}>
                Recomendaciones <ChevronDown size={14} className={`transition-transform duration-200 ${activeMenu === 'recs' ? 'rotate-180' : ''}`} />
            </button>

            <button onClick={() => toggleMenu('cats')} className={`h-full flex items-center gap-1 border-b-2 px-1 transition-colors outline-none ${activeMenu === 'cats' ? 'border-[#66c0f4] text-white bg-[#2a3f5f]/30' : 'border-transparent text-gray-300 hover:text-white'}`}>
                Categorías <ChevronDown size={14} className={`transition-transform duration-200 ${activeMenu === 'cats' ? 'rotate-180' : ''}`} />
            </button>

            <Link to="/builder" className="h-full flex items-center border-b-2 border-transparent text-gray-300 hover:text-white px-1">Kit Builder</Link>
          </nav>

          <div className="flex items-center space-x-4">
            <div className="hidden md:block relative">
              <div className="flex items-center bg-[#1b2838] rounded border border-[#2a3f5f] focus-within:border-[#66c0f4]">
                <input 
                  type="text" placeholder="Buscar..." className="bg-transparent px-3 py-1.5 text-sm w-full text-white outline-none" 
                  value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onKeyDown={handleKeyDown} onFocus={() => searchTerm && setShowResults(true)}
                />
                <button className="bg-[#66c0f4] px-2 py-2 hover:bg-[#5ab3e8] transition-colors"><Search className="w-4 h-4 text-[#171a21]" /></button>
              </div>
              <SearchResultsList />
            </div>
            <div className="hidden lg:flex items-center space-x-3 border-l border-[#2a3f5f] pl-4 text-gray-400">
              <Link to="/social-qr/facebook" className="hover:text-[#1877F2]"><Facebook size={18} /></Link>
              <Link to="/social-qr/instagram" className="hover:text-[#E4405F]"><Instagram size={18} /></Link>
              <Link to="/social-qr/whatsapp" className="hover:text-[#25D366]"><Phone size={18} /></Link>
            </div>
          </div>
        </div>
      </div>

      {/* --- MEGA MENÚ: RECOMENDACIONES --- */}
      {activeMenu === 'recs' && (
        <div className="absolute top-full left-0 w-full bg-[#1b2838] border-b border-[#66c0f4] shadow-2xl z-40 animate-in slide-in-from-top-2">
            <div className="mx-auto max-w-5xl px-4 py-6">
                <h3 className="text-[#66c0f4] font-bold text-sm uppercase tracking-widest flex items-center gap-2 mb-4"><Sparkles size={16}/> Destacados</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {recProducts.map((item) => (
                        <div key={item.id} onClick={() => handleProductClick(item.id)} className="flex items-center gap-4 bg-[#171a21] p-3 rounded border border-[#2a3f5f] hover:border-[#66c0f4] cursor-pointer">
                            <div className="w-16 h-16 shrink-0 rounded bg-black overflow-hidden">
                                <img src={item.imagen ? `${API_URL}${item.imagen}` : "https://placehold.co/400x300"} className="w-full h-full object-cover" alt=""/>
                            </div>
                            <h4 className="font-bold text-white text-sm line-clamp-1">{item.nombre}</h4>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      )}

      {/* --- MEGA MENÚ: CATEGORÍAS --- */}
      {activeMenu === 'cats' && (
        <div className="absolute top-full left-0 w-full bg-[#1b2838] border-b border-[#66c0f4] z-40">
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    {topCategorias.map((cat, idx) => (
                        <Link key={idx} to={getCategoryPath(cat.slug)} onClick={() => setActiveMenu(null)} className="relative h-13 rounded shadow-lg overflow-hidden group border border-transparent hover:border-[#66c0f4] transition-all">
                            <img src={cat.img} className="absolute inset-0 w-full h-full object-cover opacity-60" alt="" />
                            <div className={`absolute inset-0 bg-gradient-to-r ${cat.color} mix-blend-overlay opacity-80`}/>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="bg-white/90 text-[#171a21] font-black text-sm px-3 py-1 uppercase">{cat.label}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
      )}

      {/* --- NUEVO MODAL: Detalles del producto --- */}
      {productoSeleccionado && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#16202d] border border-[#2a3f5f] w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl shadow-2xl relative">
            <button 
              onClick={cerrarModal} 
              className="absolute top-3 right-3 p-2 bg-black/50 rounded-full text-white hover:bg-red-500 transition-colors z-20"
            >
              <XIcon size={18} />
            </button>
            
            <div className="flex flex-col md:flex-row">
              <div className="w-full md:w-1/2 h-56 md:h-auto bg-black/20 flex items-center justify-center p-4">
                <img 
                  src={productoSeleccionado.imagen ? `${API_URL}${productoSeleccionado.imagen}` : "https://placehold.co/400x300/1b2838/66c0f4?text=Sin+Imagen"} 
                  className="w-full h-full object-contain" 
                  alt={productoSeleccionado.nombre} 
                />
              </div>
              
              <div className="p-6 md:p-8 md:w-1/2 flex flex-col">
                <span className="text-[#66c0f4] text-xs font-bold uppercase tracking-wider mb-2">
                  {getCategoriaNombre(productoSeleccionado)}
                </span>
                
                <h2 className="text-2xl md:text-3xl font-black text-white mb-4 leading-tight">
                  {productoSeleccionado.nombre}
                </h2>
                
                <p className="text-slate-400 text-sm mb-6 flex-1 italic">
                  {productoSeleccionado.descripcion || "Disponible en inventario. Calidad garantizada."}
                </p>
                
                <div className="mt-auto border-t border-slate-700/50 pt-6">
                  <div className="flex justify-between items-center mb-4">
                    <div className="text-slate-400 text-xs">
                      Stock: <span className="text-white font-bold">{productoSeleccionado.stock}</span>
                    </div>
                    <div className="text-2xl md:text-3xl font-black text-green-400">
                      ${productoSeleccionado.precio_venta}
                    </div>
                  </div>
                  
                  <button 
                    onClick={(e) => {
                      agregarACotizacion(productoSeleccionado, e);
                      cerrarModal();
                    }} 
                    className="w-full bg-[#66c0f4] hover:bg-[#4a9bc8] text-[#1b2838] font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
                  >
                    <Plus size={20} /> Agregar a Cotización
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MENÚ MÓVIL --- */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed top-16 left-0 w-full h-[calc(100vh-64px)] bg-[#171a21] z-50 overflow-y-auto">
          <div className="p-4 bg-[#1b2838] border-b border-[#2a3f5f]">
             <div className="flex items-center bg-[#171a21] rounded-lg border border-[#2a3f5f]">
               <Search size={20} className="ml-3 text-gray-500" />
               <input type="text" placeholder="¿Qué buscas?" className="bg-transparent px-3 py-3 text-sm w-full text-white outline-none" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onKeyDown={handleKeyDown}/>
             </div>
             <SearchResultsList />
          </div>

          <div className="p-4 space-y-6">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-[#2a3f5f]/40 to-[#66c0f4]/10 text-white font-bold border border-[#66c0f4]/20">
                <div className="flex items-center gap-3"><Sparkles size={20} className="text-[#66c0f4]"/><span>Recomendaciones</span></div>
            </Link>

            <div>
                <div className="flex justify-between items-end mb-3 px-1">
                    <h3 className="text-gray-500 text-xs font-bold uppercase tracking-wider">Categorías</h3>
                    <Link to={getCategoryPath()} onClick={() => setMobileMenuOpen(false)} className="text-[#66c0f4] text-xs underline">Ver todas</Link>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    {topCategorias.map((cat, idx) => (
                        <Link key={idx} to={getCategoryPath(cat.slug)} onClick={() => setMobileMenuOpen(false)} className="relative h-20 rounded-xl overflow-hidden border border-[#2a3f5f]">
                            <img src={cat.img} className="absolute inset-0 w-full h-full object-cover opacity-60" alt="" />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="bg-black/40 backdrop-blur-sm text-white font-bold text-xs px-2 py-1 rounded">{cat.label}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            <div className="border-t border-[#2a3f5f] pt-4 space-y-1">
                <Link to="/builder" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 p-3 text-gray-300 hover:text-white rounded-lg hover:bg-[#2a3f5f]/50">
                    <Gamepad2 className="text-gray-500" size={20}/> <span className="font-medium">Arma tu Kit (Builder)</span>
                </Link>

                <div className="pt-4">
                    <Link to={isAuthenticated ? "/dashboard" : "/login"} onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-bold bg-[#2a3f5f] text-white">
                        <User size={18}/> {isAuthenticated ? "Dashboard" : "Acceso Staff"}
                    </Link>
                </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}