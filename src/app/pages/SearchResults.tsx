import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Search, ArrowLeft, Loader2, Package, 
  ShoppingBag, Trash2, Plus, Minus, X, 
  MessageCircle, ChevronRight, Trophy, Sparkles, User, AlertTriangle,
  CheckCircle2, Download, Phone
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';

// --- CONFIGURACIÓN ---
const API_URL = "http://127.0.0.1:8000";
const WHATSAPP_NUMBER = "5217203819651";

// --- ESTILOS CSS (NECESARIOS PARA LA ANIMACIÓN FLOTANTE) ---
const styles = `
  @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
  @keyframes pulse-ring { 0% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(102, 192, 244, 0.7); } 70% { transform: scale(1); opacity: 1; box-shadow: 0 0 0 20px rgba(102, 192, 244, 0); } 100% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(102, 192, 244, 0); } }
  .custom-scrollbar::-webkit-scrollbar { width: 6px; }
  .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
`;

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || ""; 

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  
  // ESTADOS COTIZACIÓN & TICKET
  const [cotizacion, setCotizacion] = useState(() => {
    const saved = localStorage.getItem('orozco_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [mostrarCarrito, setMostrarCarrito] = useState(false);
  const [ticketID, setTicketID] = useState(""); 
  const [pasoFinal, setPasoFinal] = useState(false);

  // --- PERSISTENCIA Y GENERACIÓN DE ID ---
  useEffect(() => {
    localStorage.setItem('orozco_cart', JSON.stringify(cotizacion));
    if (cotizacion.length > 0 && !ticketID) {
        setTicketID(`ORZ-${Date.now()}`);
    }
  }, [cotizacion, ticketID]);

  // --- LÓGICA DE VENCIMIENTO ---
  const ahora = new Date();
  
  // Fecha de Emisión
  const fechaImpresion = ahora.toLocaleString('es-MX', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  }).toUpperCase();

  // Fecha de Vencimiento (+24 horas)
  const vencimiento = new Date(ahora);
  vencimiento.setHours(vencimiento.getHours() + 24);
  const fechaVencimiento = vencimiento.toLocaleString('es-MX', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
  }).toUpperCase();

  // --- FUNCIÓN PARA OBTENER CATEGORÍAS (MULTICATEGORÍA) ---
const getCategoriaNombre = (prod) => {
  if (prod.categoria) {
    return prod.categoria.split(',').join(' + ').toUpperCase();
  }
  if (prod.categories && prod.categories.length > 0) {
    return prod.categories.map(c => c.nombre).join(' + ').toUpperCase();
  }
  return "GENERAL";
};

  // --- DETECTAR SI ES OFERTA ---
const esOferta = (prod) => {
  const tags = prod.categoria ? prod.categoria.toLowerCase().split(',').map(t => t.trim()) : [];
  if (prod.categories && prod.categories.length > 0) {
    return prod.categories.some(cat => cat.slug === 'ofertas') || tags.includes('ofertas');
  }
  return tags.includes('ofertas');
};


  // --- BUSQUEDA ---
  useEffect(() => {
    setLoading(true);
    axios.get(`${API_URL}/api/productos?t=${Date.now()}`)
      .then(response => {
        const queryLower = query.toLowerCase();
        
        // FILTRADO CON MULTICATEGORÍA
        const filtered = response.data.filter((p) => {
  const queryLower = query.toLowerCase().trim();
  const queryNorm = queryLower.replace(/-/g, ' '); // Maneja búsquedas con guiones
  
  // Extraemos tags individuales: "papel,lapiz" -> ["papel", "lapiz"]
  const tagsProducto = p.categoria ? p.categoria.toLowerCase().split(',').map(t => t.trim()) : [];

  // 1. Busca en el nombre del producto
  if (p.nombre && p.nombre.toLowerCase().includes(queryLower)) return true;
  
  // 2. Busca coincidencia exacta o parcial en cualquiera de las etiquetas
  const coincideTag = tagsProducto.some(tag => tag.includes(queryLower) || tag.includes(queryNorm));
  if (coincideTag) return true;
  
  // 3. Busca en categorías secundarias (si existen)
  if (p.categories && p.categories.some(cat => 
    (cat.nombre && cat.nombre.toLowerCase().includes(queryLower)) ||
    (cat.slug && cat.slug.toLowerCase().includes(queryLower))
  )) return true;
  
  return false;
});
        
        setProducts(filtered);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [query]);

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
  const tieneOfertas = cotizacion.some(item => esOferta(item));

  // --- LÓGICA DE AGRUPACIÓN PARA EL TICKET ---
  const productosAgrupados = cotizacion.reduce((groups, item) => {
    const cat = getCategoriaNombre(item).toUpperCase();
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(item);
    return groups;
  }, {});

  // --- FUNCIÓN DE DESCARGA DE TICKET ---
  const finalizarYDescargarTicket = async () => {
    try {
      const element = document.getElementById('ticket-digital-hidden');
      const canvas = await html2canvas(element, { backgroundColor: '#0b1121', scale: 3, useCORS: true });
      const link = document.createElement('a');
      link.download = `Ticket_Orozco_${ticketID}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      
      setMostrarCarrito(false);
      setPasoFinal(true); // Mostrar modal de éxito
    } catch (e) {
        console.error(e);
        alert("Error al generar el ticket visual.");
    }
  };

  return (
    <div className="min-h-screen bg-[#1b2838] text-slate-200 selection:bg-[#66c0f4]/30 relative pb-24 font-sans">
      <style>{styles}</style>

      {/* --- TICKET DIGITAL PRO (OCULTO) --- */}
      <div style={{ position: 'fixed', left: '-9999px', top: '0', zIndex: -1 }}>
        <div id="ticket-digital-hidden" style={{ 
            width: '600px', 
            backgroundColor: '#0b1121', /* Fondo más oscuro y elegante */
            color: 'white', 
            position: 'relative', 
            fontFamily: "'Inter', sans-serif", /* Tipografía limpia */
            overflow: 'hidden' 
        }}>
          
          {/* MARCA DE AGUA GIGANTE */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-30deg)',
            fontSize: '100px', fontWeight: '900', color: '#66c0f4', opacity: '0.03', pointerEvents: 'none', whiteSpace: 'nowrap', zIndex: 0
          }}>
            PRESUPUESTO
          </div>

          {/* BORDER SUPERIOR DECORATIVO */}
          <div style={{ height: '8px', width: '100%', background: 'linear-gradient(90deg, #66c0f4, #3b82f6)' }}></div>

          <div style={{ padding: '40px 50px', position: 'relative', zIndex: 10 }}>

            {/* HEADER: LOGO Y DATOS */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px' }}>
                <div>
                    <h2 style={{ fontSize: '28px', fontWeight: '900', color: 'white', margin: '0', letterSpacing: '-0.5px' }}>OROZCO</h2>
                    <h3 style={{ fontSize: '28px', fontWeight: '300', color: '#66c0f4', margin: '0', lineHeight: '0.8' }}>PRINT & NET</h3>
                    <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '10px', fontWeight: '500' }}>SOLUCIONES TECNOLÓGICAS & PAPELERÍA</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ backgroundColor: 'rgba(102, 192, 244, 0.1)', border: '1px solid #66c0f4', color: '#66c0f4', padding: '5px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', display: 'inline-block', marginBottom: '8px' }}>
                        COTIZACIÓN
                    </div>
                    <p style={{ fontSize: '12px', color: '#cbd5e1', margin: '2px 0' }}>FOLIO: <span style={{ fontWeight: 'bold', color: 'white' }}>{ticketID}</span></p>
                    <p style={{ fontSize: '12px', color: '#cbd5e1', margin: '2px 0' }}>FECHA: {fechaImpresion}</p>
                    <p style={{ fontSize: '11px', color: '#ef4444', margin: '4px 0 0 0', fontWeight: 'bold' }}>
                        VENCE: {fechaVencimiento}
                    </p>
                </div>
            </div>

            {/* TABLA DE PRODUCTOS */}
            <div style={{ marginBottom: '30px' }}>
                {/* Encabezados de Tabla */}
                <div style={{ display: 'flex', fontSize: '10px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', paddingBottom: '10px', borderBottom: '1px solid #334155', marginBottom: '15px' }}>
                    <div style={{ width: '10%' }}>CANT.</div>
                    <div style={{ width: '70%' }}>DESCRIPCIÓN / PRODUCTO</div>
                    <div style={{ width: '20%', textAlign: 'right' }}>IMPORTE</div>
                </div>

                {Object.entries(productosAgrupados).map(([categoria, items]) => (
                  <div key={categoria} style={{ marginBottom: '20px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#66c0f4', textTransform: 'uppercase', marginBottom: '5px', letterSpacing: '1px' }}>
                        {categoria}
                    </div>
                    {items.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', fontSize: '13px', padding: '8px 0', borderBottom: '1px dashed #1e293b' }}>
                        <div style={{ width: '10%', color: '#94a3b8', fontWeight: '600' }}>{item.qty}</div>
                        <div style={{ width: '70%', color: '#e2e8f0' }}>{item.nombre}</div>
                        <div style={{ width: '20%', textAlign: 'right', fontWeight: '600', color: 'white' }}>${(item.precio_venta * item.qty).toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                ))}
            </div>

            {/* SECCIÓN DE TOTALES */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                <div style={{ width: '280px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '14px', color: '#94a3b8' }}>
                        <span>Subtotal</span>
                        <span>${totalCotizacion.toFixed(2)}</span>
                    </div>
                    <div style={{ height: '2px', backgroundColor: '#66c0f4', marginBottom: '10px' }}></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#66c0f4' }}>TOTAL ESTIMADO</span>
                        <span style={{ fontSize: '32px', fontWeight: '900', color: 'white' }}>${totalCotizacion.toFixed(2)}</span>
                    </div>
                    <p style={{ fontSize: '10px', color: '#ef4444', marginTop: '8px', textAlign: 'right', fontWeight: 'bold' }}>
                        ⚠️ ESTE PRECIO EXPIRA EN 24 HORAS
                    </p>
                </div>
            </div>

            {/* FOOTER CON QR Y LEGALES */}
            <div style={{ marginTop: '50px', display: 'flex', gap: '20px', alignItems: 'center', borderTop: '1px solid #1e293b', paddingTop: '30px' }}>
                <div style={{ backgroundColor: 'white', padding: '8px', borderRadius: '8px' }}>
                    <QRCodeSVG value={ticketID} size={90} />
                </div>
                <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '12px', fontWeight: 'bold', color: 'white', marginBottom: '4px' }}>GRACIAS POR SU PREFERENCIA</p>
                    <p style={{ fontSize: '10px', color: '#94a3b8', lineHeight: '1.4' }}>
                        Este documento es una cotización informativa y no representa un comprobante fiscal. 
                        Los precios y existencias están sujetos a disponibilidad al momento de la compra en tienda.
                        <br/><span style={{ color: '#ef4444', fontWeight: 'bold' }}>Válido hasta: {fechaVencimiento}</span>.
                    </p>
                    <p style={{ fontSize: '11px', color: '#66c0f4', marginTop: '8px', fontWeight: 'bold' }}>www.orozcoprint.net</p>
                </div>
            </div>

          </div>
          <div style={{ height: '8px', width: '100%', background: '#1e293b', marginTop: '0' }}></div>
        </div>
      </div>

      {/* HEADER BUSQUEDA */}
      <div className="sticky top-0 z-30 bg-[#1b2838]/95 backdrop-blur-md border-b border-[#66c0f4]/10 px-4 py-4 shadow-xl">
        <div className="container mx-auto flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-white/10 text-[#66c0f4] transition-colors">
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Resultados para</p>
            <h1 className="text-xl md:text-2xl font-black text-white truncate italic">"{query}"</h1>
          </div>
          <Link to="/login" className="p-2 text-slate-500 hover:text-white transition-colors"><User size={20}/></Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 md:py-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-[#66c0f4]">
            <Loader2 className="w-10 h-10 animate-spin mb-4" />
            <p className="font-bold animate-pulse">Buscando coincidencias...</p>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {products.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                getCategoriaNombre={getCategoriaNombre}
                badge="Encontrado"
                onVerDetalles={() => { 
                  registrarInteraccion(product.id); 
                  setProductoSeleccionado(product); 
                }} 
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
            <h2 className="text-2xl font-bold text-white mb-2">No encontramos resultados</h2>
            <button onClick={() => navigate('/')} className="mt-4 px-6 py-3 bg-[#66c0f4] text-[#1b2838] font-bold rounded-xl transition-all hover:scale-105">
                Volver al Inicio
            </button>
          </div>
        )}
      </div>

      {/* --- BOTÓN FLOTANTE --- */}
      {!pasoFinal && (
        <button 
          onClick={() => setMostrarCarrito(true)}
          className="fixed bottom-4 right-4 md:bottom-6 md:right-6 bg-[#66c0f4] hover:bg-[#4a9bc8] text-[#1b2838] p-3 md:p-4 rounded-full shadow-2xl z-40 transition-transform hover:scale-110 flex items-center justify-center gap-2 font-bold group animate-[float_4s_infinite]"
        >
          <ShoppingBag className="w-5 h-5 md:w-6 md:h-6" />
          {cotizacion.length > 0 && (
            <span className="bg-red-500 text-white text-[10px] md:text-xs rounded-full w-5 h-5 md:w-6 md:h-6 flex items-center justify-center absolute -top-1 -right-1 md:-top-2 md:-right-2 border-2 border-[#1b2838] animate-bounce">
                {cotizacion.reduce((acc, item) => acc + item.qty, 0)}
            </span>
          )}
          <span className="hidden md:group-hover:inline max-w-0 md:group-hover:max-w-xs transition-all overflow-hidden whitespace-nowrap">Ver Cotización</span>
        </button>
      )}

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
                 <h2 className="text-2xl md:text-3xl font-black text-white mb-4 leading-tight">{productoSeleccionado.nombre}</h2>
                 <p className="text-slate-400 text-sm mb-6 flex-1 italic">
                   {productoSeleccionado.descripcion || "Disponible en inventario. Calidad garantizada."}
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

      {/* --- CARRITO (MODAL CENTRADO) --- */}
      {mostrarCarrito && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#16202d] w-full max-w-lg h-[90vh] md:h-auto md:max-h-[85vh] rounded-2xl border border-slate-700 shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 relative">
                
                <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-[#1b2838] rounded-t-2xl">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2"><ShoppingBag className="text-[#66c0f4]"/> Tu Cotización</h2>
                    <button onClick={() => setMostrarCarrito(false)} className="bg-slate-800 p-1 rounded-full hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"><X size={20} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    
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

                <div className="p-5 bg-[#1b2838] border-t border-slate-700 rounded-b-2xl">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-slate-400 font-medium">Total Estimado:</span>
                        <span className="text-2xl font-black text-white">${totalCotizacion.toFixed(2)}</span>
                    </div>
                    <button 
                        onClick={cotizacion.length > 0 ? finalizarYDescargarTicket : undefined}
                        className={`w-full py-4 rounded-2xl font-black shadow-[0_0_20px_rgba(102,192,244,0.3)] flex items-center justify-center gap-3 uppercase transition-all ${cotizacion.length > 0 ? 'bg-[#66c0f4] text-[#1b2838] hover:scale-[1.02]' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}`}
                    >
                       <Download size={22} /> Generar Ticket y Finalizar
                    </button>
                </div>
            </div>
         </div>
       )}

       {/* --- PANTALLA PASOS FINALES --- */}
       {pasoFinal && (
        <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#1b2838] custom-scrollbar">
          <div className="min-h-screen flex items-center justify-center p-4 md:p-6">
            <div className="max-w-5xl w-full text-center animate-in zoom-in-95 duration-300">
                <div className="inline-flex items-center justify-center w-16 h-16 md:w-24 md:h-24 bg-green-500/20 text-green-500 rounded-full mb-4 md:mb-6 border border-green-500/50 animate-bounce">
                    <CheckCircle2 className="w-8 h-8 md:w-12 md:h-12" />
                </div>

                <h2 className="text-3xl sm:text-4xl md:text-6xl font-black text-white mb-2 tracking-tighter uppercase leading-tight">
                    ¡Ticket Generado!
                </h2>
                <p className="text-slate-400 mb-8 md:mb-12 uppercase tracking-[0.15em] text-[10px] md:text-xs font-medium">
                    Tu pedido está casi listo, sigue estos pasos:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-12 text-left">
                   {[
                     { step: "01", title: "DESCARGA", desc: "El ticket se ha guardado en tu galería de imágenes." },
                     { step: "02", title: "WHATSAPP", desc: "Toca el botón verde para abrir nuestro chat oficial." },
                     { step: "03", title: "ENVÍA", desc: "Adjunta la imagen del ticket en el chat para confirmar." }
                   ].map((s, i) => (
                     <div key={i} className="bg-[#16202d] p-5 md:p-8 rounded-2xl md:rounded-[30px] border border-[#66c0f4]/10 relative overflow-hidden group hover:border-[#66c0f4]/30 transition-colors">
                        <div className="text-[#66c0f4] font-black text-2xl md:text-3xl mb-2 md:mb-4 opacity-80">{s.step}</div>
                        <h3 className="text-white font-black text-base md:text-lg mb-1 md:mb-2">{s.title}</h3>
                        <p className="text-slate-500 text-xs md:text-sm leading-relaxed">{s.desc}</p>
                     </div>
                   ))}
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-10 bg-[#16202d] p-6 md:p-10 rounded-3xl border border-white/5 shadow-2xl">
                    <div className="flex flex-col items-center gap-2">
                         <div className="bg-white p-3 md:p-4 rounded-2xl shadow-lg">
                            <QRCodeSVG value={`https://wa.me/${WHATSAPP_NUMBER}`} size={140} className="w-[100px] h-[100px] md:w-[140px] md:h-[140px]" />
                         </div>
                         <span className="text-[10px] text-slate-500 uppercase tracking-widest hidden md:block">Escanear</span>
                    </div>

                    <div className="hidden md:block w-px h-32 bg-slate-700/50"></div>

                    <div className="flex flex-col gap-4 w-full md:w-auto flex-1 max-w-md">
                       <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" className="w-full group flex items-center justify-center gap-3 md:gap-4 bg-[#25D366] hover:bg-[#20bd5a] text-white py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-base md:text-lg shadow-lg hover:shadow-[#25D366]/20 hover:-translate-y-1 transition-all">
                         <Phone size={24} className="group-hover:animate-pulse"/> 
                         <span>IR AL CHAT AHORA</span>
                       </a>
                       
                       <button onClick={() => setPasoFinal(false)} className="w-full py-3 text-slate-500 font-bold hover:text-white hover:bg-slate-800/50 rounded-xl transition-colors text-xs md:text-sm">
                           CERRAR VENTANA
                       </button>
                    </div>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Tarjeta de Producto con MULTICATEGORÍA - AHORA CON CLICK EN TODA LA TARJETA
function ProductCard({ product, onVerDetalles, onAgregar, badge, getCategoriaNombre }) {
  const imagenUrl = product.imagen ? `${API_URL}${product.imagen}` : "https://placehold.co/400x300/1b2838/66c0f4?text=Sin+Imagen";
  
  // Manejador para evitar que el click en el botón de agregar también active el click de la tarjeta
  const handleAgregarClick = (e) => {
    e.stopPropagation(); // Evita que el evento llegue al contenedor
    onAgregar();
  };
  
  return (
    <div 
      className="group bg-[#16202d] rounded-2xl overflow-hidden border border-slate-700/50 hover:border-[#66c0f4]/40 transition-all duration-300 flex flex-col h-full shadow-lg cursor-pointer"
      onClick={onVerDetalles} // Click en toda la tarjeta abre el modal
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-black/20">
        <img src={imagenUrl} alt={product.nombre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100" />
        <div className="absolute top-4 left-4 bg-[#1b2838]/90 text-[#66c0f4] px-3 py-1 rounded-lg font-bold text-[10px] md:text-xs shadow-xl border border-[#66c0f4]/20 uppercase">
          {getCategoriaNombre(product)}
        </div>
        <div className="absolute top-4 right-4 bg-black/60 text-white px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 backdrop-blur-md border border-white/10">
            <Trophy size={10} className="text-[#66c0f4]" /> {badge}
        </div>
      </div>
      <div className="p-4 md:p-6 flex flex-col flex-1">
        <h3 className="text-lg md:text-xl font-bold text-white mb-2 line-clamp-1">{product.nombre}</h3>
        <p className="text-slate-400 text-xs mb-4 line-clamp-2 h-8">
          {product.descripcion || "Excelente calidad garantizada para tu oficina o estudio."}
        </p>
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
          <span className="text-xl md:text-2xl font-black text-white">${product.precio_venta}</span>
          <div className="flex gap-2">
            <button 
              onClick={handleAgregarClick} 
              className="bg-slate-800 text-[#66c0f4] p-2 rounded-lg hover:bg-[#66c0f4] hover:text-[#1b2838] transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation(); // Evita doble apertura del modal
                onVerDetalles();
              }} 
              className="bg-slate-800 text-slate-300 p-2 rounded-lg hover:bg-slate-700 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}