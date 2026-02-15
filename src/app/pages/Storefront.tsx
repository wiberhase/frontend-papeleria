import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Sparkles, ChevronRight, LayoutGrid, Loader2, X, MessageCircle, 
  ShoppingBag, Trash2, Plus, Minus, User, Trophy, AlertTriangle 
} from 'lucide-react';

// --- CONFIGURACIÓN ---
const API_URL = "http://127.0.0.1:8000";
const WHATSAPP_NUMBER = "5217203819651"; 

export function Storefront() {
  // 1. ESTADOS
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  
  // ESTADOS COTIZACIÓN
  const [cotizacion, setCotizacion] = useState(() => {
    const saved = localStorage.getItem('orozco_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [mostrarCarrito, setMostrarCarrito] = useState(false);

  // Guardar en LocalStorage cada vez que cambia el carrito
  useEffect(() => {
    localStorage.setItem('orozco_cart', JSON.stringify(cotizacion));
  }, [cotizacion]);

  // 2. EFECTO: Carga los datos y ACTUALIZA EL CARRITO (¡LA SOLUCIÓN!)
  useEffect(() => {
    axios.get(`${API_URL}/api/productos?t=${Date.now()}`)
      .then(response => {
        const productosFrescos = response.data.sort((a, b) => (b.clicks || 0) - (a.clicks || 0));
        setProductos(productosFrescos);
        
        // --- MAGIA AQUÍ: Sincronizar el carrito viejo con datos nuevos ---
        setCotizacion(prevCart => {
            return prevCart.map(itemViejo => {
                // Buscamos la versión más nueva del producto en la BD
                const itemNuevo = productosFrescos.find(p => p.id === itemViejo.id);
                // Si existe, actualizamos sus datos pero mantenemos la cantidad (qty)
                if (itemNuevo) {
                    return { ...itemNuevo, qty: itemViejo.qty };
                }
                return itemViejo;
            });
        });

        setCargando(false);
      })
      .catch(error => {
        console.error("Error:", error);
        setCargando(false);
      });
  }, []);

  const featuredProducts = productos.slice(0, 3);
  const regularProducts = productos.slice(3);

  // --- INTERACCIÓN ---
  const registrarInteraccion = async (id) => {
    try { await axios.post(`${API_URL}/api/productos/${id}/click`); } catch (error) {}
  };

  const verDetallesProducto = (producto) => {
      registrarInteraccion(producto.id);
      setProductoSeleccionado(producto);
  };

  // --- COTIZACIÓN ---
  const agregarACotizacion = (producto) => {
    registrarInteraccion(producto.id); 
    const existe = cotizacion.find(item => item.id === producto.id);

    if (existe) {
      if (existe.qty + 1 > producto.stock) {
        alert(`Solo tenemos ${producto.stock} unidades.`);
        return;
      }
      // Actualizamos cantidad Y TAMBIÉN los datos del producto por si acaso
      setCotizacion(cotizacion.map(item => item.id === producto.id ? { ...producto, qty: item.qty + 1 } : item));
    } else {
      if (producto.stock < 1) { alert("Agotado"); return; }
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
      setCotizacion(cotizacion.map(item => item.id === producto.id ? { ...item, qty: item.qty - 1 } : item));
    }
  };

  const eliminarDeCotizacion = (id) => {
    setCotizacion(cotizacion.filter(p => p.id !== id));
  };

  const totalCotizacion = cotizacion.reduce((acc, curr) => acc + (parseFloat(curr.precio_venta) * curr.qty), 0);

  // --- OBTENER NOMBRE CATEGORÍA (Muestra todas separadas por +) ---
  const getCategoriaNombre = (prod) => {
    if (prod.categories && prod.categories.length > 0) {
        // EJEMPLO: "Tecnología + Ofertas"
        return prod.categories.map(c => c.nombre).join(' + ');
    }
    return prod.categoria || "General";
  };

  // --- MENSAJE WHATSAPP ---
  const generarMensajeWhatsApp = () => {
    const grupos = cotizacion.reduce((acc, prod) => {
      // Agrupamos por la PRIMERA categoría principal para que no se rompa el mensaje
      const catPrincipal = (prod.categories && prod.categories.length > 0) ? prod.categories[0].nombre : (prod.categoria || "General");
      
      if (!acc[catPrincipal]) acc[catPrincipal] = [];
      acc[catPrincipal].push(prod);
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

  const getVisuals = (index) => {
    const styles = [{ badge: "Más Buscado" }, { badge: "Tendencia" }, { badge: "Popular" }, { badge: "Premium" }, { badge: "Nuevo" }, { badge: "Top" }];
    return styles[index % styles.length];
  };

  // --- DETECTAR OFERTAS (Revisando slugs) ---
  const tieneOfertas = cotizacion.some(item => {
    if (item.categories && item.categories.length > 0) {
      // Buscamos si ALGUNA categoría tiene el slug 'ofertas'
      return item.categories.some(cat => cat.slug === 'ofertas');
    }
    return item.categoria?.toLowerCase() === 'ofertas';
  });

  if (cargando) {
    return (
      <div className="min-h-screen bg-[#1b2838] flex items-center justify-center text-[#66c0f4]">
        <Loader2 className="w-10 h-10 animate-spin" />
        <span className="ml-3 text-xl font-bold">Cargando Orozco System...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2838] text-slate-200 selection:bg-[#66c0f4]/30 relative pb-24 font-sans">
      
      {/* HERO SECTION */}
      <section className="relative h-[350px] md:h-[400px] flex items-center overflow-hidden border-b border-[#66c0f4]/10">
        <div className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1513151233558-d860c5398176?w=1200" alt="Fondo" className="w-full h-full object-cover opacity-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1b2838] via-[#1b2838]/80 to-transparent" />
        </div>
        <Link to="/login" className="absolute top-4 right-4 md:top-6 md:right-6 z-20 flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-[10px] md:text-xs uppercase font-bold tracking-widest bg-black/20 px-3 py-1.5 md:px-4 md:py-2 rounded-full backdrop-blur-sm border border-white/5 hover:border-[#66c0f4]/50 hover:bg-[#66c0f4]/10">
            <User size={14} /> <span className="hidden sm:inline">Acceso Staff</span>
        </Link>
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 bg-[#66c0f4]/10 text-[#66c0f4] px-3 py-1 rounded-md mb-4 border border-[#66c0f4]/20 text-[10px] md:text-xs font-bold tracking-tighter">
              <Sparkles className="w-3 h-3" /> LO MÁS POPULAR
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-white mb-3 md:mb-4 tracking-tight leading-tight">
              Tu éxito comienza con un <span className="text-[#66c0f4]">buen trazo.</span>
            </h1>
            <p className="text-slate-400 text-sm md:text-lg mb-6">Arma tu lista de útiles y obtén el mejor precio por paquete.</p>
          </div>
        </div>
      </section>

      {/* PRODUCT GRID */}
      <div className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        {productos.length > 0 ? (
          <section className="mb-12 md:mb-16">
            <div className="flex items-center gap-3 mb-6 md:mb-8">
              <div className="h-6 w-1 bg-[#66c0f4] rounded-full" />
              <h2 className="text-xl md:text-2xl font-bold text-white uppercase tracking-wider">Tendencias</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {featuredProducts.map((product, index) => {
                 const style = getVisuals(index);
                 return (
                    <ProductCard 
                        key={product.id} 
                        product={product} 
                        badge={style.badge}
                        onVerDetalles={() => verDetallesProducto(product)} 
                        onAgregar={() => agregarACotizacion(product)} 
                        getCategoriaNombre={getCategoriaNombre} // Pasamos la función
                    />
                 );
              })}
            </div>
          </section>
        ) : (
          <div className="text-center py-20 text-slate-500"><p>Cargando catálogo...</p></div>
        )}

        {regularProducts.length > 0 && (
          <section>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 md:mb-8 border-b border-slate-700/50 pb-4 gap-2">
              <div className="flex items-center gap-3">
                <LayoutGrid className="w-5 h-5 text-[#66c0f4]" />
                <h2 className="text-xl md:text-2xl font-bold text-white">Catálogo Completo</h2>
              </div>
              <span className="text-slate-500 text-xs md:text-sm font-medium">{regularProducts.length} productos más</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-6">
              {regularProducts.map((product) => (
                <div key={product.id} onClick={() => verDetallesProducto(product)}>
                    <ProductCardSmall product={product} getCategoriaNombre={getCategoriaNombre} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <footer className="mt-16 md:mt-20 border-t border-slate-800 py-8 md:py-10 text-center">
        <p className="text-slate-500 text-xs md:text-sm italic">Orozco: Print & Net - Sistema V 1.0</p>
      </footer>

      {/* BOTÓN FLOTANTE */}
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
        <span className="hidden md:group-hover:inline max-w-0 md:group-hover:max-w-xs transition-all overflow-hidden whitespace-nowrap">Ver Cotización</span>
      </button>

      {/* MODAL DETALLE PRODUCTO */}
      {productoSeleccionado && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-[#16202d] border border-slate-700 w-full max-w-2xl max-h-[85vh] md:max-h-none overflow-y-auto rounded-2xl shadow-2xl relative flex flex-col md:overflow-visible">
             <button onClick={() => setProductoSeleccionado(null)} className="absolute top-3 right-3 p-2 bg-black/50 rounded-full text-white hover:bg-red-500/80 transition-colors z-20"><X size={18} /></button>
             <div className="flex flex-col md:flex-row h-full">
               <div className="w-full md:w-1/2 h-56 md:h-auto bg-black/20 flex items-center justify-center p-4 relative shrink-0">
                 <img src={productoSeleccionado.imagen ? `${API_URL}${productoSeleccionado.imagen}` : "https://placehold.co/400x300/1b2838/66c0f4?text=Sin+Imagen"} className="w-full h-full object-contain max-h-64" alt={productoSeleccionado.nombre} />
               </div>
               <div className="p-6 md:p-8 md:w-1/2 flex flex-col">
                 <span className="text-[#66c0f4] text-xs font-bold uppercase tracking-wider mb-2">
                    {/* USAR FUNCIÓN CORREGIDA */}
                    {getCategoriaNombre(productoSeleccionado)}
                 </span>
                 <h2 className="text-2xl md:text-3xl font-black text-white mb-3 md:mb-4 leading-tight">{productoSeleccionado.nombre}</h2>
                 <div className="text-slate-400 text-sm mb-6 flex-1 overflow-y-auto max-h-40 custom-scrollbar">
                    {productoSeleccionado.sku && <p className="text-xs text-slate-500 mb-2">SKU: {productoSeleccionado.sku}</p>}
                    <p>{productoSeleccionado.descripcion || "Disponible en tienda. Excelente calidad garantizada."}</p>
                 </div>
                 <div className="mt-auto border-t border-slate-700/50 pt-4 md:pt-6">
                   <div className="flex justify-between items-center mb-4">
                     <div className="text-slate-400 text-xs md:text-sm">Stock: <span className="text-white font-bold">{productoSeleccionado.stock}</span></div>
                     <div className="text-2xl md:text-3xl font-black text-green-400">${productoSeleccionado.precio_venta}</div>
                   </div>
                   <button onClick={() => agregarACotizacion(productoSeleccionado)} className="block w-full bg-[#66c0f4] hover:bg-[#4a9bc8] text-[#1b2838] font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2">
                     <Plus size={20} /> Agregar a Cotización
                   </button>
                 </div>
               </div>
             </div>
           </div>
         </div>
      )}

      {/* --- CARRITO / COTIZACIÓN --- */}
      {mostrarCarrito && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#16202d] w-full max-w-lg h-[90vh] md:h-auto md:max-h-[85vh] rounded-2xl border border-slate-700 shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 relative">
                
                {/* Header */}
                <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-[#1b2838] rounded-t-2xl">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2"><ShoppingBag className="text-[#66c0f4]"/> Tu Cotización</h2>
                    <button onClick={() => setMostrarCarrito(false)} className="bg-slate-800 p-1 rounded-full hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"><X size={20} /></button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {/* ALERTA DE OFERTAS (Multicategoría) */}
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
                            <button onClick={() => setMostrarCarrito(false)} className="mt-6 text-[#66c0f4] text-sm font-bold hover:underline">Volver al catálogo</button>
                        </div>
                    ) : (
                        cotizacion.map((item, idx) => (
                            <div key={idx} className="flex gap-3 bg-[#1b2838] p-3 rounded-xl border border-slate-700/50 items-center hover:border-[#66c0f4]/30 transition-colors">
                                <img src={item.imagen ? `${API_URL}${item.imagen}` : "https://via.placeholder.com/100"} className="w-14 h-14 object-cover rounded-lg bg-black/20" />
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

                {/* Footer */}
                <div className="p-5 bg-[#1b2838] border-t border-slate-700 rounded-b-2xl">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-slate-400 font-medium">Total Estimado:</span>
                        <span className="text-2xl font-black text-white">${totalCotizacion.toFixed(2)}</span>
                    </div>
                    <a 
                        href={cotizacion.length > 0 ? `https://wa.me/${WHATSAPP_NUMBER}?text=${generarMensajeWhatsApp()}` : '#'}
                        target={cotizacion.length > 0 ? "_blank" : "_self"}
                        rel="noopener noreferrer"
                        className={`block w-full py-3.5 rounded-xl font-bold text-center flex items-center justify-center gap-2 transition-all shadow-lg ${cotizacion.length > 0 ? 'bg-green-600 hover:bg-green-500 text-white shadow-green-900/30 hover:scale-[1.02] cursor-pointer' : 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-50'}`}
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

// Tarjeta Grande - Corregida para mostrar MULTIPLES categorías
function ProductCard({ product, onVerDetalles, onAgregar, badge, getCategoriaNombre }) {
  const imagenUrl = product.imagen ? `${API_URL}${product.imagen}` : "https://placehold.co/400x300/1b2838/66c0f4?text=Sin+Imagen";
  
  return (
    <div className="group bg-[#16202d] rounded-2xl overflow-hidden border border-slate-700/50 hover:border-[#66c0f4]/40 transition-all duration-300 flex flex-col h-full shadow-lg">
      <div className="relative aspect-[16/10] overflow-hidden bg-black/20">
        <img src={imagenUrl} alt={product.nombre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100" />
        <div className="absolute top-4 left-4 bg-[#1b2838]/90 text-[#66c0f4] px-3 py-1 rounded-lg font-bold text-[10px] md:text-xs shadow-xl border border-[#66c0f4]/20">
            {getCategoriaNombre(product)}
        </div>
        <div className="absolute top-4 right-4 bg-black/60 text-white px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 backdrop-blur-md border border-white/10">
            <Trophy size={10} className="text-[#66c0f4]" /> {badge || 'Top'}
        </div>
      </div>
      <div className="p-4 md:p-6 flex flex-col flex-1">
        <h3 className="text-lg md:text-xl font-bold text-white mb-2 line-clamp-1">{product.nombre}</h3>
        <p className="text-slate-400 text-xs mb-4 line-clamp-2 h-8">{product.descripcion || "Sin descripción disponible"}</p>
        <div className="flex items-center justify-between mt-auto">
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

// Tarjeta Pequeña - Corregida para mostrar MULTIPLES categorías
function ProductCardSmall({ product, getCategoriaNombre }) {
  const imagenUrl = product.imagen ? `${API_URL}${product.imagen}` : "https://placehold.co/200/1b2838/66c0f4?text=Producto";
  
  return (
    <div className="group cursor-pointer">
      <div className="relative aspect-square rounded-xl md:rounded-2xl overflow-hidden bg-[#16202d] border border-slate-800 mb-2 md:mb-3 group-hover:border-[#66c0f4]/30 transition-all">
        <img src={imagenUrl} alt={product.nombre} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-transform duration-500" />
        <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-[8px] md:text-[10px] text-[#66c0f4] font-bold uppercase tracking-wider border border-white/10 truncate max-w-[90%]">
            {getCategoriaNombre(product)}
        </div>
      </div>
      <h4 className="text-slate-300 font-bold text-xs md:text-sm truncate group-hover:text-white transition-colors">{product.nombre}</h4>
      <div className="flex items-center gap-2 mt-1"><span className="text-white font-black text-xs md:text-sm">${product.precio_venta}</span></div>
    </div>
  );
}