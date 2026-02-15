import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeft, Loader2, Package, ShoppingBag, Trash2, 
  Plus, Minus, X, MessageCircle, ChevronRight, 
  Trophy, Sparkles, User, AlertTriangle 
} from 'lucide-react';

// --- CONFIGURACIÓN ---
const API_URL = "http://127.0.0.1:8000";
const WHATSAPP_NUMBER = "5217203819651";

export function CategoriaDetalle() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);

  // --- LÓGICA DE COTIZACIÓN (Persistente) ---
  const [cotizacion, setCotizacion] = useState(() => {
    const saved = localStorage.getItem('orozco_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('orozco_cart', JSON.stringify(cotizacion));
  }, [cotizacion]);

  // --- FUNCIÓN PARA OBTENER CATEGORÍAS (MULTICATEGORÍA) ---
  const getCategoriaNombre = (prod) => {
    if (prod.categories && prod.categories.length > 0) {
      return prod.categories.map(c => c.nombre).join(' + ');
    }
    return prod.categoria || "General";
  };

  // --- DETECTAR SI ES OFERTA (POR SLUG) ---
  const esOferta = (prod) => {
    if (prod.categories && prod.categories.length > 0) {
      return prod.categories.some(cat => cat.slug === 'ofertas');
    }
    return prod.categoria?.toLowerCase() === 'ofertas';
  };

  useEffect(() => {
    const fetchProductos = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/api/productos?t=${Date.now()}`);
        
        // 🔥 FILTRADO CORREGIDO - AHORA SÍ MUESTRA TODOS LOS PRODUCTOS 🔥
        const filtrados = res.data.filter((p) => {
          if (!slug) return false;
          
          const slugUrl = slug.toLowerCase().trim();
          
          // CASO 1: Tiene categories array (MULTICATEGORÍA)
          if (p.categories && Array.isArray(p.categories) && p.categories.length > 0) {
            // Buscar si ALGUNA categoría coincide con el slug actual
            const tieneCategoria = p.categories.some(cat => {
              // Verificar por slug
              if (cat.slug && cat.slug.toLowerCase().trim() === slugUrl) {
                return true;
              }
              // Verificar por nombre (por si acaso)
              if (cat.nombre && cat.nombre.toLowerCase().trim() === slugUrl) {
                return true;
              }
              return false;
            });
            if (tieneCategoria) return true;
          }
          
          // CASO 2: Tiene categoria única
          if (p.categoria) {
            const categoriaNorm = p.categoria.toLowerCase().trim();
            const slugNorm = slugUrl.replace(/-/g, ' '); // Convertir guiones a espacios
            
            // Comparar tanto con guiones como con espacios
            if (categoriaNorm === slugUrl || categoriaNorm === slugNorm) {
              return true;
            }
          }
          
          // CASO 3: Tiene categorias_string (formato alternativo)
          if (p.categorias_string) {
            const categoriasArray = p.categorias_string.split(',').map(c => c.trim().toLowerCase());
            if (categoriasArray.includes(slugUrl) || categoriasArray.includes(slugUrl.replace(/-/g, ' '))) {
              return true;
            }
          }
          
          // CASO 4: Tiene categorias como string
          if (p.categorias && typeof p.categorias === 'string') {
            const categoriasArray = p.categorias.split(',').map(c => c.trim().toLowerCase());
            if (categoriasArray.includes(slugUrl) || categoriasArray.includes(slugUrl.replace(/-/g, ' '))) {
              return true;
            }
          }
          
          return false;
        });
        
        console.log(`Categoría: ${slug} - Productos encontrados: ${filtrados.length}`);
        setProducts(filtrados);
      } catch (err) {
        console.error("Error al conectar con la base de datos:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProductos();
  }, [slug]);

  // --- FUNCIONES DE INTERACCIÓN ---
  const registrarInteraccion = async (id) => {
    try { await axios.post(`${API_URL}/api/productos/${id}/click`); } catch(e) {}
  };

  const agregarACotizacion = (producto) => {
    registrarInteraccion(producto.id);
    const existe = cotizacion.find(item => item.id === producto.id);

    if (existe) {
      if (existe.qty + 1 > producto.stock) {
        alert(`¡Lo sentimos! Solo tenemos ${producto.stock} unidades en existencia.`);
        return;
      }
      setCotizacion(cotizacion.map(item => 
        item.id === producto.id ? { ...producto, qty: item.qty + 1 } : item
      ));
    } else {
      if (producto.stock < 1) return alert("Agotado");
      setCotizacion([...cotizacion, { ...producto, qty: 1 }]);
    }
    setProductoSeleccionado(null);
    setMostrarCarrito(true);
  };

  const restarDeCotizacion = (producto) => {
    const existe = cotizacion.find(item => item.id === producto.id);
    if (existe.qty === 1) {
      setCotizacion(cotizacion.filter(p => p.id !== producto.id));
    } else {
      setCotizacion(cotizacion.map(item => 
        item.id === producto.id ? { ...item, qty: item.qty - 1 } : item
      ));
    }
  };

  const eliminarDeCotizacion = (id) => {
    setCotizacion(cotizacion.filter(p => p.id !== id));
  };

  const totalCotizacion = cotizacion.reduce((acc, curr) => acc + (parseFloat(curr.precio_venta) * curr.qty), 0);

  // --- MENSAJE WHATSAPP (CON MULTICATEGORÍA) ---
  const generarMensajeWhatsApp = () => {
    const grupos = cotizacion.reduce((acc, prod) => {
      const cat = (prod.categories && prod.categories.length > 0) 
        ? prod.categories[0].nombre 
        : (prod.categoria || "Otros");
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(prod);
      return acc;
    }, {});

    let lineas = [];
    lineas.push("Hola Orozco Print & Net, armé esta lista de cotización:");
    lineas.push("");

    Object.keys(grupos).forEach(categoria => {
      let subtotalCat = 0;
      lineas.push(`--- SECCIÓN: ${categoria.toUpperCase()} ---`);
      grupos[categoria].forEach(item => {
        const importe = parseFloat(item.precio_venta) * item.qty;
        subtotalCat += importe;
        lineas.push(`- ${item.qty}x ${item.nombre} ($${importe.toFixed(2)})`);
      });
      lineas.push(`Subtotal ${categoria}: $${subtotalCat.toFixed(2)}`);
      lineas.push("");
    });

    lineas.push("----------------------------------");
    lineas.push(`TOTAL DE LISTA: $${totalCotizacion.toFixed(2)}`);
    lineas.push("----------------------------------");
    lineas.push("¿Qué precio me podrían dar si me llevo todo este paquete?");

    return encodeURIComponent(lineas.join("\n"));
  };

  // Detectar si hay ofertas para mostrar advertencia en carrito
  const tieneOfertas = cotizacion.some(item => esOferta(item));

  return (
    <div className="min-h-screen bg-[#1b2838] text-slate-200 selection:bg-[#66c0f4]/30 relative pb-24 font-sans">
      
      {/* HEADER CATEGORIA ESTILO STEAM */}
      <div className="sticky top-0 z-30 bg-[#1b2838]/95 backdrop-blur-md border-b border-[#66c0f4]/10 px-4 py-4 shadow-xl">
        <div className="container mx-auto flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-center gap-4 flex-1">
            <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-white/10 text-[#66c0f4] transition-colors">
              <ArrowLeft size={24} />
            </button>
            <div className="flex-1">
              <h1 className="text-xl md:text-2xl font-black text-white truncate italic uppercase">{slug?.replace(/-/g, ' ')}</h1>
            </div>
          </div>

          {/* ADVERTENCIA ESPECIAL PARA OFERTAS (EN HEADER) */}
          {slug?.toLowerCase() === 'ofertas' && (
            <div className="flex items-center gap-2 bg-orange-500/10 border border-orange-500/50 px-4 py-2 rounded-xl text-orange-400 text-xs font-bold animate-pulse">
              <AlertTriangle size={16} />
              <span>Los precios de oferta no son válidos para cotizaciones de mayoreo</span>
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 md:py-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-[#66c0f4]">
            <Loader2 className="w-10 h-10 animate-spin mb-4" />
            <p className="font-bold animate-pulse">Cargando productos...</p>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {products.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                getCategoriaNombre={getCategoriaNombre}
                badge={product.stock <= 5 ? "¡Últimas!" : "Disponible"}
                onVerDetalles={() => { registrarInteraccion(product.id); setProductoSeleccionado(product); }} 
                onAgregar={() => agregarACotizacion(product)} 
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-[#16202d] p-6 rounded-full mb-6 relative">
              <div className="absolute inset-0 bg-[#66c0f4]/10 blur-xl rounded-full"></div>
              <Package size={64} className="text-slate-600 relative z-10" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Aún no hay productos aquí</h2>
            <button onClick={() => navigate('/')} className="mt-4 px-6 py-3 bg-[#66c0f4] text-[#1b2838] font-bold rounded-xl transition-all hover:scale-105">
                Ver otras categorías
            </button>
          </div>
        )}
      </div>

      {/* --- BOTÓN FLOTANTE --- */}
      <button 
        onClick={() => setMostrarCarrito(true)}
        className="fixed bottom-4 right-4 md:bottom-6 md:right-6 bg-[#66c0f4] hover:bg-[#4a9bc8] text-[#1b2838] p-3 md:p-4 rounded-full shadow-2xl z-40 transition-transform hover:scale-110 flex items-center justify-center gap-2 font-bold group"
      >
        <ShoppingBag className="w-5 h-5 md:w-6 md:h-6" />
        {cotizacion.length > 0 && (
            <span className="bg-red-500 text-white text-[10px] md:text-xs rounded-full w-5 h-5 md:w-6 md:h-6 flex items-center justify-center absolute -top-1 -right-1 md:-top-2 md:-right-2 border-2 border-[#1b2838]">
                {cotizacion.reduce((acc, item) => acc + item.qty, 0)}
            </span>
        )}
      </button>

      {/* --- MODAL DETALLE PRODUCTO --- */}
      {productoSeleccionado && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-[#16202d] border border-slate-700 w-full max-w-2xl max-h-[85vh] md:max-h-none overflow-y-auto rounded-2xl shadow-2xl relative flex flex-col md:overflow-visible">
             <button onClick={() => setProductoSeleccionado(null)} className="absolute top-3 right-3 p-2 bg-black/50 rounded-full text-white hover:bg-red-500 transition-colors z-20"><X size={18} /></button>
             <div className="flex flex-col md:flex-row h-full">
               <div className="w-full md:w-1/2 h-56 md:h-auto bg-black/20 flex items-center justify-center p-4">
                 <img src={productoSeleccionado.imagen ? `${API_URL}${productoSeleccionado.imagen}` : "https://placehold.co/400x300/1b2838/66c0f4?text=Sin+Imagen"} className="w-full h-full object-contain" alt="" />
               </div>
               <div className="p-6 md:p-8 md:w-1/2 flex flex-col">
                 <span className="text-[#66c0f4] text-xs font-bold uppercase tracking-wider mb-2">
                   {getCategoriaNombre(productoSeleccionado)}
                 </span>
                 <h2 className="text-2xl md:text-3xl font-black text-white mb-4 leading-tight italic">{productoSeleccionado.nombre}</h2>
                 <p className="text-slate-400 text-sm mb-6 flex-1 italic">
                   {productoSeleccionado.descripcion || "Calidad garantizada Orozco. Ideal para tus proyectos."}
                 </p>
                 <div className="mt-auto border-t border-slate-700/50 pt-6">
                   <div className="flex justify-between items-center mb-4">
                     <div className="text-slate-400 text-xs">Stock: <span className="text-white font-bold">{productoSeleccionado.stock}</span></div>
                     <div className="text-2xl md:text-3xl font-black text-green-400">${productoSeleccionado.precio_venta}</div>
                   </div>
                   <button onClick={() => agregarACotizacion(productoSeleccionado)} className="w-full bg-[#66c0f4] hover:bg-[#4a9bc8] text-[#1b2838] font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2">
                     <Plus size={20} /> Agregar a Cotización
                   </button>
                 </div>
               </div>
             </div>
           </div>
         </div>
      )}

      {/* --- CARRITO / COTIZACIÓN (MODAL CENTRADO CON SCROLL) --- */}
      {mostrarCarrito && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#16202d] w-full max-w-lg h-[90vh] md:h-auto md:max-h-[85vh] rounded-2xl border border-slate-700 shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 relative">
                
                {/* Header del Carrito */}
                <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-[#1b2838] rounded-t-2xl">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2"><ShoppingBag className="text-[#66c0f4]"/> Tu Cotización</h2>
                    <button onClick={() => setMostrarCarrito(false)} className="bg-slate-800 p-1 rounded-full hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"><X size={20} /></button>
                </div>

                {/* Lista con Scroll Interno */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    
                    {/* ADVERTENCIA EN CARRITO SI HAY OFERTAS */}
                    {tieneOfertas && (
                        <div className="bg-orange-500/10 border border-orange-500/30 p-3 rounded-xl flex items-start gap-3 mb-4 animate-pulse">
                            <AlertTriangle className="text-orange-500 shrink-0" size={20} />
                            <div>
                                <h4 className="text-orange-400 font-bold text-xs uppercase">Aviso Importante</h4>
                                <p className="text-orange-300 text-xs">Incluiste productos en OFERTA. Estos precios son finales y no aplican para descuentos adicionales de mayoreo.</p>
                            </div>
                        </div>
                    )}

                    {cotizacion.length === 0 ? (
                        <div className="text-center text-slate-500 mt-20 flex flex-col items-center">
                            <div className="bg-slate-800/50 p-4 rounded-full mb-4"><ShoppingBag className="w-12 h-12 opacity-30"/></div>
                            <p className="font-medium text-lg text-slate-400">Tu lista está vacía</p>
                            <p className="text-xs mt-2">Agrega productos para pedir descuento.</p>
                            <button onClick={() => setMostrarCarrito(false)} className="mt-6 text-[#66c0f4] text-sm font-bold hover:underline">Volver al catálogo</button>
                        </div>
                    ) : (
                        cotizacion.map((item, idx) => (
                            <div key={idx} className="flex gap-3 bg-[#1b2838] p-3 rounded-xl border border-slate-700/50 items-center hover:border-[#66c0f4]/30 transition-colors">
                                <img src={item.imagen ? `${API_URL}${item.imagen}` : "https://placehold.co/100"} className="w-14 h-14 object-cover rounded-lg bg-black/20" />
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-white font-bold text-sm truncate">{item.nombre}</h4>
                                    <p className="text-[#66c0f4] text-xs font-medium mb-2">
                                        {getCategoriaNombre(item)}
                                    </p>
                                    <div className="flex items-center gap-3 bg-slate-800/80 w-fit rounded-lg px-2 py-1">
                                        <button onClick={() => restarDeCotizacion(item)} className="text-slate-400 hover:text-white transition-colors"><Minus size={14}/></button>
                                        <span className="text-xs font-bold text-white min-w-[20px] text-center">{item.qty}</span>
                                        <button onClick={() => agregarACotizacion(item)} className="text-slate-400 hover:text-white transition-colors"><Plus size={14}/></button>
                                    </div>
                                </div>
                                <div className="text-right flex flex-col justify-between h-full gap-2">
                                    <button onClick={() => eliminarDeCotizacion(item.id)} className="text-red-400/70 hover:text-red-400 p-1 self-end"><Trash2 size={16}/></button>
                                    <span className="text-white font-black text-sm">${(item.precio_venta * item.qty).toFixed(2)}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer del Carrito */}
                <div className="p-5 bg-[#1b2838] border-t border-slate-700 rounded-b-2xl">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-slate-400 font-medium">Total Estimado:</span>
                        <span className="text-2xl font-black text-white">${totalCotizacion.toFixed(2)}</span>
                    </div>
                    <a 
                        href={cotizacion.length > 0 ? `https://wa.me/${WHATSAPP_NUMBER}?text=${generarMensajeWhatsApp()}` : '#'}
                        target={cotizacion.length > 0 ? "_blank" : "_self"}
                        rel="noopener noreferrer"
                        className={`block w-full py-3.5 rounded-xl font-bold text-center flex items-center justify-center gap-2 transition-all shadow-lg ${
                            cotizacion.length > 0 
                            ? 'bg-green-600 hover:bg-green-500 text-white shadow-green-900/30 hover:scale-[1.02] cursor-pointer' 
                            : 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-50'
                        }`}
                    >
                        <MessageCircle size={20} /> Solicitar Cotización
                    </a>
                </div>
            </div>
         </div>
       )}
    </div>
  );
}

function ProductCard({ product, onVerDetalles, onAgregar, badge, getCategoriaNombre }) {
  const imagenUrl = product.imagen ? `${API_URL}${product.imagen}` : "https://placehold.co/400x300/1b2838/66c0f4?text=Sin+Imagen";
  return (
    <div className="group bg-[#16202d] rounded-2xl overflow-hidden border border-slate-700/50 hover:border-[#66c0f4]/40 transition-all duration-300 flex flex-col h-full shadow-lg">
      <div className="relative aspect-[16/10] overflow-hidden bg-black/20 cursor-pointer" onClick={onVerDetalles}>
        <img src={imagenUrl} alt={product.nombre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100" />
        <div className="absolute top-4 left-4 bg-[#1b2838]/90 text-[#66c0f4] px-3 py-1 rounded-lg font-bold text-[10px] md:text-xs shadow-xl border border-[#66c0f4]/20 uppercase tracking-widest">
          {getCategoriaNombre(product)}
        </div>
        <div className="absolute top-4 right-4 bg-black/60 text-white px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 backdrop-blur-md border border-white/10">
            <Trophy size={10} className="text-[#66c0f4]" /> {badge}
        </div>
      </div>
      <div className="p-4 md:p-6 flex flex-col flex-1">
        <h3 className="text-lg md:text-xl font-bold text-white mb-2 line-clamp-1 italic">{product.nombre}</h3>
        <p className="text-slate-400 text-xs mb-4 line-clamp-2 h-8">
          {product.descripcion || "Disponible para cotizar ahora mismo."}
        </p>
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
          <span className="text-xl md:text-2xl font-black text-white">${product.precio_venta}</span>
          <div className="flex gap-2">
            <button onClick={onAgregar} className="bg-slate-800 text-[#66c0f4] p-2 rounded-lg hover:bg-[#66c0f4] hover:text-[#1b2838] transition-colors"><Plus className="w-5 h-5" /></button>
            <button onClick={onVerDetalles} className="bg-slate-800 text-slate-300 p-2 rounded-lg hover:bg-slate-700 transition-colors"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}