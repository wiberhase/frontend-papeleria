import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Sparkles, ChevronRight, LayoutGrid, Loader2, X, MessageCircle, 
  ShoppingBag, Trash2, Plus, Minus, User, Trophy, AlertTriangle, Zap,
  Fingerprint, Lock, CheckCircle2, Download, Phone
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';

// --- CONFIGURACIÓN ---
const API_URL = "http://127.0.0.1:8000";
const WHATSAPP_NUMBER = "5217203819651"; 

// --- ESTILOS CSS PERSONALIZADOS (MODO TIKTOK + INTERACTIVO) ---
const styles = `
  /* --- ANIMACIONES GLOBALES --- */
  @keyframes warpSpeed { 0% { transform: translateZ(0) rotate(0deg); } 100% { transform: translateZ(500px) rotate(0deg); } }
  @keyframes spin3D { 0% { transform: rotateX(0deg) rotateY(0deg); } 100% { transform: rotateX(360deg) rotateY(360deg); } }
  @keyframes spinFast { 0% { transform: rotateX(0deg) rotateY(0deg); } 100% { transform: rotateX(1080deg) rotateY(1080deg); } }
  @keyframes textGlow { 0%, 100% { text-shadow: 0 0 10px #66c0f4, 0 0 20px #66c0f4, 0 0 40px #00ffff; opacity: 1; } 50% { text-shadow: 0 0 5px #66c0f4, 0 0 10px #66c0f4; opacity: 0.8; } }
  @keyframes pulse-ring { 0% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(102, 192, 244, 0.7); } 70% { transform: scale(1); opacity: 1; box-shadow: 0 0 0 20px rgba(102, 192, 244, 0); } 100% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(102, 192, 244, 0); } }
  @keyframes zoomInExit { 0% { transform: scale(1); opacity: 1; filter: blur(0px); } 50% { transform: scale(1.5); opacity: 0.8; filter: blur(2px); } 100% { transform: scale(20); opacity: 0; filter: blur(10px); } }

  /* --- INTRO --- */
  .intro-scene { perspective: 1000px; overflow: hidden; background: radial-gradient(circle at center, #1b2838 0%, #000000 100%); cursor: pointer; user-select: none; }
  .intro-exiting { animation: zoomInExit 0.8s cubic-bezier(0.7, 0, 0.3, 1) forwards; }
  .warp-tunnel { position: absolute; width: 200vw; height: 200vh; top: -50vh; left: -50vw; background-image: radial-gradient(circle, rgba(102, 192, 244, 0.1) 1px, transparent 1px), radial-gradient(circle, rgba(255, 255, 255, 0.1) 1px, transparent 1px); background-size: 40px 40px, 80px 80px; transform-style: preserve-3d; animation: warpSpeed 2s linear infinite; transition: animation-duration 0.5s; }
  .intro-scene:active .warp-tunnel, .intro-exiting .warp-tunnel { animation-duration: 0.2s; }
  .cube-wrapper { position: relative; width: 100px; height: 100px; transform-style: preserve-3d; animation: spin3D 4s linear infinite; transition: transform 0.3s; }
  .intro-exiting .cube-wrapper { animation: spinFast 0.8s ease-in forwards; }
  .cube-face { position: absolute; width: 100px; height: 100px; border: 2px solid #66c0f4; background: rgba(102, 192, 244, 0.15); box-shadow: 0 0 25px rgba(102, 192, 244, 0.6) inset; display: flex; align-items: center; justify-content: center; font-size: 40px; color: white; backdrop-filter: blur(2px); }
  .face-front { transform: rotateY(0deg) translateZ(50px); } .face-back { transform: rotateY(180deg) translateZ(50px); } .face-right { transform: rotateY(90deg) translateZ(50px); } .face-left { transform: rotateY(-90deg) translateZ(50px); } .face-top { transform: rotateX(90deg) translateZ(50px); } .face-bottom { transform: rotateX(-90deg) translateZ(50px); }
  .hologram-text { font-family: 'Courier New', monospace; text-transform: uppercase; letter-spacing: 0.5em; animation: textGlow 2s ease-in-out infinite alternate; }
  .scanline-overlay { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.5) 51%); background-size: 100% 4px; z-index: 50; }
  
  /* --- APP PRINCIPAL --- */
  @keyframes gridMove { 0% { transform: perspective(500px) rotateX(60deg) translateY(0) translateZ(-100px); } 100% { transform: perspective(500px) rotateX(60deg) translateY(50px) translateZ(-100px); } }
  @keyframes glitch { 0% { transform: translate(0); } 20% { transform: translate(-2px, 2px); } 40% { transform: translate(-2px, -2px); } 60% { transform: translate(2px, 2px); } 80% { transform: translate(2px, -2px); } 100% { transform: translate(0); } }
  @keyframes reveal { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
  @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
  @keyframes gradientMove { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }
  @keyframes llenado { 0% { width: 0%; } 100% { width: 100%; } }

  .loading-bar-glitch { position: relative; overflow: hidden; background: #0f172a; border: 1px solid #334155; box-shadow: 0 0 15px rgba(102, 192, 244, 0.2); }
  .loading-fill { animation: llenado 3s ease-out forwards, gradientMove 2s linear infinite; height: 100%; background: linear-gradient(90deg, #66c0f4, #d946ef, #66c0f4); background-size: 200% 100%; }
  .cyber-grid { position: absolute; width: 200%; height: 200%; bottom: -50%; left: -50%; background-image: linear-gradient(rgba(102, 192, 244, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(102, 192, 244, 0.3) 1px, transparent 1px); background-size: 40px 40px; animation: gridMove 2s linear infinite; mask-image: linear-gradient(to top, rgba(0,0,0,1) 0%, transparent 80%); }
  .glitch-text:hover { animation: glitch 0.3s cubic-bezier(.25, .46, .45, .94) both infinite; color: #66c0f4; text-shadow: 2px 2px #ff00ff; }
  .glass-panel { background: rgba(27, 40, 56, 0.6); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.05); }
  .card-hover-effect { transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
  .card-hover-effect:hover { transform: translateY(-8px) scale(1.02); box-shadow: 0 20px 30px -10px rgba(102, 192, 244, 0.2); border-color: rgba(102, 192, 244, 0.4); }
  .custom-scrollbar::-webkit-scrollbar { width: 6px; }
  .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
`;

export function Storefront() {
  // 1. ESTADOS
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  
  // ESTADOS INTRO
  const [mostrarIntro, setMostrarIntro] = useState(() => !sessionStorage.getItem('orozco_intro_viewed'));
  const [exitingIntro, setExitingIntro] = useState(false);

  // ESTADOS APP
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  
  // ESTADOS COTIZACIÓN & TICKET
  const [cotizacion, setCotizacion] = useState(() => {
    const saved = localStorage.getItem('orozco_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [mostrarCarrito, setMostrarCarrito] = useState(false);
  const [ticketID, setTicketID] = useState(""); 
  const [pasoFinal, setPasoFinal] = useState(false);

  // Guardar en LocalStorage y Generar ID de ticket si no existe
  useEffect(() => {
    localStorage.setItem('orozco_cart', JSON.stringify(cotizacion));
    if (cotizacion.length > 0 && !ticketID) {
        setTicketID(`ORZ-${Date.now()}`);
    }
  }, [cotizacion, ticketID]);

  // 2. EFECTO DE CARGA
  useEffect(() => {
    axios.get(`${API_URL}/api/productos?t=${Date.now()}`)
      .then(response => {
        const productosFrescos = response.data.sort((a, b) => (b.clicks || 0) - (a.clicks || 0));
        setProductos(productosFrescos);
        
        setCotizacion(prevCart => {
            return prevCart.map(itemViejo => {
                const itemNuevo = productosFrescos.find(p => p.id === itemViejo.id);
                if (itemNuevo) return { ...itemNuevo, qty: itemViejo.qty };
                return itemViejo;
            });
        });

        setCargando(false);

        // Si la intro está activa, programamos el cierre automático
        if (mostrarIntro) {
          setTimeout(() => {
              handleEnterApp();
          }, 8000);
        }
      })
      .catch(error => {
        console.error("Error:", error);
        setCargando(false);
        setMostrarIntro(false);
      });
  }, []);

  // FUNCIÓN PARA ENTRAR A LA APP
  const handleEnterApp = () => {
    if (exitingIntro) return;
    setExitingIntro(true);
    sessionStorage.setItem('orozco_intro_viewed', 'true');
    setTimeout(() => {
        setMostrarIntro(false);
    }, 750);
  };

  // --- HELPER FUNCTIONS ---
// --- FUNCIÓN PARA OBTENER CATEGORÍAS (CORREGIDA: MULTICATEGORÍA) ---
const getCategoriaNombre = (prod) => {
  if (prod.categoria) {
    // Convierte "papeleria,regalos" en "PAPELERIA + REGALOS"
    return prod.categoria.split(',').join(' + ').toUpperCase();
  }
  if (prod.categories && prod.categories.length > 0) {
    return prod.categories.map(c => c.nombre).join(' + ').toUpperCase();
  }
  return "GENERAL";
};
  
  const getVisuals = (index) => {
    const styles = [{ badge: "Más Buscado" }, { badge: "Tendencia" }, { badge: "Popular" }, { badge: "Premium" }, { badge: "Nuevo" }, { badge: "Top" }];
    return styles[index % styles.length];
  };

  const featuredProducts = productos.slice(0, 3);
  const regularProducts = productos.slice(3);

  // --- INTERACCIONES ---
  const registrarInteraccion = async (id) => { try { await axios.post(`${API_URL}/api/productos/${id}/click`); } catch (error) {} };
  const verDetallesProducto = (producto) => { registrarInteraccion(producto.id); setProductoSeleccionado(producto); };
  
  const agregarACotizacion = (producto) => {
    registrarInteraccion(producto.id); 
    const existe = cotizacion.find(item => item.id === producto.id);
    if (existe) {
      if (existe.qty + 1 > producto.stock) { alert(`Solo tenemos ${producto.stock} unidades.`); return; }
      setCotizacion(cotizacion.map(item => item.id === producto.id ? { ...producto, qty: item.qty + 1 } : item));
    } else {
      if (producto.stock < 1) { alert("Agotado"); return; }
      setCotizacion([...cotizacion, { ...producto, qty: 1 }]);
    }
    setProductoSeleccionado(null); setMostrarCarrito(true); 
  };

  const restarDeCotizacion = (producto) => {
    const existe = cotizacion.find(item => item.id === producto.id);
    if (existe.qty === 1) { setCotizacion(cotizacion.filter(p => p.id !== producto.id)); } 
    else { setCotizacion(cotizacion.map(item => item.id === producto.id ? { ...item, qty: item.qty - 1 } : item)); }
  };

  const eliminarDeCotizacion = (id) => { setCotizacion(cotizacion.filter(p => p.id !== id)); };
  
  // --- LÓGICA DE AGRUPACIÓN PARA EL TICKET ---
  const productosAgrupados = cotizacion.reduce((groups, item) => {
    const cat = getCategoriaNombre(item).toUpperCase();
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(item);
    return groups;
  }, {});

  const totalCotizacion = cotizacion.reduce((acc, curr) => acc + (parseFloat(curr.precio_venta) * curr.qty), 0);
 const tieneOfertas = cotizacion.some(item => {
  const tags = item.categoria ? item.categoria.toLowerCase() : "";
  const categoriesArray = item.categories ? item.categories.some(c => c.slug === 'ofertas') : false;
  return tags.includes('ofertas') || categoriesArray;
});
  // --- FUNCIÓN DE DESCARGA DE TICKET ---
  const finalizarYDescargarTicket = async () => {
    try {
      const element = document.getElementById('ticket-digital-hidden');
      const canvas = await html2canvas(element, { backgroundColor: '#1b2838', scale: 3, useCORS: true });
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


  // ==========================================================
  // RENDERIZADO: INTRODUCCIÓN INTERACTIVA
  // ==========================================================
  if (mostrarIntro) {
    return (
      <div 
        onClick={handleEnterApp}
        className={`fixed inset-0 z-[100] intro-scene flex flex-col items-center justify-center text-white px-4 transition-all duration-300 ${exitingIntro ? 'intro-exiting' : ''}`}
      >
        <style>{styles}</style>
        
        <div className="warp-tunnel"></div>
        <div className="scanline-overlay"></div>

        <div className="cube-wrapper mb-8 md:mb-12">
            <div className="cube-face face-front"><Fingerprint size={50}/></div>
            <div className="cube-face face-back"><Fingerprint size={50}/></div>
            <div className="cube-face face-right"><Lock size={40}/></div>
            <div className="cube-face face-left"><Lock size={40}/></div>
            <div className="cube-face face-top"><Zap size={40}/></div>
            <div className="cube-face face-bottom"><Sparkles size={40}/></div>
        </div>

        <div className="z-10 text-center relative w-full max-w-4xl mx-auto">
           <h1 className="text-4xl sm:text-6xl md:text-8xl font-black hologram-text mb-2 glitch-text cursor-default break-words">
             OROZCO
           </h1>
           <p className="text-[#66c0f4] text-[10px] md:text-sm tracking-[0.4em] md:tracking-[0.8em] uppercase font-bold mb-12">
             SYSTEM ONLINE V2.0
           </p>

           <div className="w-64 md:w-80 h-2 loading-bar-glitch rounded-full mx-auto">
             <div className="h-full w-full loading-fill origin-left animate-[width_3s_ease-out_forwards]"></div>
           </div>
           
           <div className="mt-4 flex flex-col md:flex-row items-center justify-center gap-2 md:gap-4 text-[#66c0f4]/60 font-mono text-[10px]">
             <span>[ CARGANDO RECURSOS ]</span>
             <span className="hidden md:inline">-</span>
             <span>[ SINCRONIZANDO DB ]</span>
             <span className="hidden md:inline">-</span>
             <span>[ INICIANDO... ]</span>
           </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // RENDERIZADO: APP PRINCIPAL
  // ==========================================================
  return (
    <div className="min-h-screen bg-[#1b2838] text-slate-200 selection:bg-[#66c0f4]/30 relative pb-24 font-sans animate-[reveal_1s_ease-out]">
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
                    
                    {/* --- IMPLEMENTACIÓN: FECHA DE VENCIMIENTO --- */}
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
                    {/* Título de Categoría sutil */}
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
                    <p style={{ fontSize: '10px', color: '#64748b', marginTop: '5px', textAlign: 'right' }}>*IVA incluido donde aplique</p>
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
                        {/* --- IMPLEMENTACIÓN: FECHA EN TEXTO LEGAL --- */}
                        <br/><span style={{ color: '#ef4444', fontWeight: 'bold' }}>Válido hasta: {fechaVencimiento}</span>.
                    </p>
                    <p style={{ fontSize: '11px', color: '#66c0f4', marginTop: '8px', fontWeight: 'bold' }}>www.orozcoprint.net</p>
                </div>
            </div>

          </div>
          
          {/* BARRA INFERIOR DECORATIVA */}
          <div style={{ height: '8px', width: '100%', background: '#1e293b', marginTop: '0' }}></div>
        </div>
      </div>

      {/* BACKGROUND PARTICLES */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-10">
         <div className="absolute top-20 left-20 text-[#66c0f4] animate-[float_6s_infinite]"><Zap size={40}/></div>
         <div className="absolute bottom-40 right-20 text-white animate-[float_8s_infinite]"><Sparkles size={30}/></div>
      </div>
      
      {/* HERO SECTION */}
      <section className="relative h-[350px] md:h-[400px] flex items-center overflow-hidden border-b border-[#66c0f4]/10 group">
        <div className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1513151233558-d860c5398176?w=1200" alt="Fondo" className="w-full h-full object-cover opacity-20 transition-transform duration-[10s] group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1b2838] via-[#1b2838]/80 to-transparent" />
        </div>
        <Link to="/login" className="absolute top-4 right-4 md:top-6 md:right-6 z-20 flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-[10px] md:text-xs uppercase font-bold tracking-widest bg-black/20 px-3 py-1.5 md:px-4 md:py-2 rounded-full backdrop-blur-sm border border-white/5 hover:border-[#66c0f4]/50 hover:bg-[#66c0f4]/10">
            <User size={14} /> <span className="hidden sm:inline">Acceso Staff</span>
        </Link>
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-xl animate-[reveal_1s_ease-out_0.2s_both]">
            <div className="inline-flex items-center gap-2 bg-[#66c0f4]/10 text-[#66c0f4] px-3 py-1 rounded-md mb-4 border border-[#66c0f4]/20 text-[10px] md:text-xs font-bold tracking-tighter shadow-[0_0_15px_rgba(102,192,244,0.2)]">
              <Sparkles className="w-3 h-3" /> LO MÁS POPULAR
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-white mb-3 md:mb-4 tracking-tight leading-tight drop-shadow-lg">
              Tu éxito comienza con un <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#66c0f4] to-cyan-100">buen trazo.</span>
            </h1>
            <p className="text-slate-400 text-sm md:text-lg mb-6">Arma tu lista de útiles y obtén el mejor precio por paquete.</p>
          </div>
        </div>
      </section>

      {/* PRODUCT GRID */}
      <div className="container mx-auto px-4 md:px-6 py-8 md:py-12 relative z-10">
        {productos.length > 0 ? (
          <section className="mb-12 md:mb-16">
            <div className="flex items-center gap-3 mb-6 md:mb-8">
              <div className="h-6 w-1 bg-[#66c0f4] rounded-full shadow-[0_0_10px_#66c0f4]" />
              <h2 className="text-xl md:text-2xl font-bold text-white uppercase tracking-wider">Tendencias</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {featuredProducts.map((product, index) => {
                 const style = getVisuals(index);
                 return (
                    <div key={product.id} className="animate-[reveal_0.5s_ease-out_both]" style={{animationDelay: `${index * 150}ms`}}>
                        <ProductCard 
                            product={product} 
                            badge={style.badge}
                            onVerDetalles={() => verDetallesProducto(product)} 
                            onAgregar={() => agregarACotizacion(product)} 
                            getCategoriaNombre={getCategoriaNombre}
                        />
                    </div>
                 );
              })}
            </div>
          </section>
        ) : (
          <div className="text-center py-20 text-slate-500 flex flex-col items-center gap-4">
              <Loader2 className="animate-spin text-[#66c0f4]" size={30} />
              <p>Cargando catálogo...</p>
          </div>
        )}

        {regularProducts.length > 0 && (
          <section>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 md:mb-8 border-b border-slate-700/50 pb-4 gap-2">
              <div className="flex items-center gap-3">
                <LayoutGrid className="w-5 h-5 text-[#66c0f4]" />
                <h2 className="text-xl md:text-2xl font-bold text-white">Catálogo Completo</h2>
              </div>
              <span className="text-slate-500 text-xs md:text-sm font-medium bg-[#16202d] px-3 py-1 rounded-full border border-slate-700">{regularProducts.length} productos más</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-6">
              {regularProducts.map((product, i) => (
                <div key={product.id} onClick={() => verDetallesProducto(product)} className="animate-[reveal_0.5s_ease-out_both]" style={{animationDelay: `${(i * 50) + 500}ms`}}>
                    <ProductCardSmall product={product} getCategoriaNombre={getCategoriaNombre} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <footer className="mt-16 md:mt-20 border-t border-slate-800 py-8 md:py-10 text-center relative z-10 bg-[#1b2838]">
        <p className="text-slate-500 text-xs md:text-sm italic">Orozco: Print & Net - Sistema V 2.0</p>
      </footer>

      {/* BOTÓN FLOTANTE */}
      {!pasoFinal && (
        <button 
          onClick={() => setMostrarCarrito(true)}
          className="fixed bottom-4 right-4 md:bottom-6 md:right-6 bg-[#66c0f4] hover:bg-[#4a9bc8] text-[#1b2838] p-3 md:p-4 rounded-full shadow-[0_0_20px_rgba(102,192,244,0.5)] z-40 transition-all hover:scale-110 flex items-center justify-center gap-2 font-bold group animate-[float_4s_infinite]"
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

      {/* MODAL DETALLE PRODUCTO */}
      {productoSeleccionado && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-[reveal_0.2s_ease-out]">
           <div className="glass-panel w-full max-w-2xl max-h-[85vh] md:max-h-none overflow-y-auto rounded-2xl shadow-2xl relative flex flex-col md:overflow-visible">
             <button onClick={() => setProductoSeleccionado(null)} className="absolute top-3 right-3 p-2 bg-black/50 rounded-full text-white hover:bg-red-500/80 transition-colors z-20"><X size={18} /></button>
             <div className="flex flex-col md:flex-row h-full">
               <div className="w-full md:w-1/2 h-56 md:h-auto bg-black/20 flex items-center justify-center p-4 relative shrink-0">
                 <img src={productoSeleccionado.imagen ? `${API_URL}${productoSeleccionado.imagen}` : "https://placehold.co/400x300/1b2838/66c0f4?text=Sin+Imagen"} className="w-full h-full object-contain max-h-64 drop-shadow-2xl" alt={productoSeleccionado.nombre} />
               </div>
               <div className="p-6 md:p-8 md:w-1/2 flex flex-col">
                 <span className="text-[#66c0f4] text-xs font-bold uppercase tracking-wider mb-2">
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
                   <button onClick={() => agregarACotizacion(productoSeleccionado)} className="block w-full bg-[#66c0f4] hover:bg-[#4a9bc8] text-[#1b2838] font-bold py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(102,192,244,0.4)] flex items-center justify-center gap-2 hover:translate-y-[-2px]">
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
         <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-[reveal_0.2s_ease-out]">
            <div className="bg-[#16202d] w-full max-w-lg h-[90vh] md:h-auto md:max-h-[85vh] rounded-2xl border border-slate-700 shadow-2xl flex flex-col animate-[float_0.3s_ease-out] relative">
                
                {/* Header */}
                <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-[#1b2838] rounded-t-2xl">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2"><ShoppingBag className="text-[#66c0f4]"/> Tu Cotización</h2>
                    <button onClick={() => setMostrarCarrito(false)} className="bg-slate-800 p-1 rounded-full hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"><X size={20} /></button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {tieneOfertas && (
                        <div className="bg-orange-500/10 border border-orange-500/30 p-3 rounded-xl flex items-start gap-3 mb-4 animate-pulse">
                            <AlertTriangle className="text-orange-500 shrink-0" size={20} />
                            <div>
                                <h4 className="text-orange-400 font-bold text-xs uppercase">Aviso Importante</h4>
                                <p className="text-orange-300 text-xs">Incluiste productos en OFERTA. Estos precios son finales.</p>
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

 {/* --- PANTALLA PASOS FINALES (OPTIMIZADA) --- */}
      {pasoFinal && (
        <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#1b2838] custom-scrollbar">
          {/* Contenedor flexible con min-h-screen para centrar verticalmente pero permitir scroll si es necesario */}
          <div className="min-h-screen flex items-center justify-center p-4 md:p-6">
            
            <div className="max-w-5xl w-full text-center animate-[reveal_0.5s_ease-out]">
                
                {/* Ícono de éxito */}
                <div className="inline-flex items-center justify-center w-16 h-16 md:w-24 md:h-24 bg-green-500/20 text-green-500 rounded-full mb-4 md:mb-6 border border-green-500/50 animate-bounce">
                    <CheckCircle2 className="w-8 h-8 md:w-12 md:h-12" />
                </div>

                {/* Títulos */}
                <h2 className="text-3xl sm:text-4xl md:text-6xl font-black text-white mb-2 tracking-tighter uppercase leading-tight">
                    ¡Ticket Generado!
                </h2>
                <p className="text-slate-400 mb-8 md:mb-12 uppercase tracking-[0.15em] text-[10px] md:text-xs font-medium">
                    Tu pedido está casi listo, sigue estos pasos:
                </p>

                {/* Grid de Pasos */}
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

                {/* Sección de Acción (QR + Botón) */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-10 bg-[#16202d] p-6 md:p-10 rounded-3xl border border-white/5 shadow-2xl">
                    
                    {/* Contenedor QR */}
                    <div className="flex flex-col items-center gap-2">
                         <div className="bg-white p-3 md:p-4 rounded-2xl shadow-lg">
                            <QRCodeSVG value={`https://wa.me/${WHATSAPP_NUMBER}`} size={140} className="w-[100px] h-[100px] md:w-[140px] md:h-[140px]" />
                         </div>
                         <span className="text-[10px] text-slate-500 uppercase tracking-widest hidden md:block">Escanear</span>
                    </div>

                    {/* Divisor Visual (Solo Desktop) */}
                    <div className="hidden md:block w-px h-32 bg-slate-700/50"></div>

                    {/* Botones de Acción */}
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

// Tarjeta Grande - Con efecto Glass y Hover 3D
function ProductCard({ product, onVerDetalles, onAgregar, badge, getCategoriaNombre }) {
  const imagenUrl = product.imagen ? `${API_URL}${product.imagen}` : "https://placehold.co/400x300/1b2838/66c0f4?text=Sin+Imagen";
  
  return (
    <div className="group card-hover-effect bg-[#16202d] rounded-2xl overflow-hidden border border-slate-700/50 flex flex-col h-full shadow-lg relative">
      <div className="relative aspect-[16/10] overflow-hidden bg-black/20">
        <img src={imagenUrl} alt={product.nombre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100" />
        <div className="absolute top-4 left-4 glass-panel text-[#66c0f4] px-3 py-1 rounded-lg font-bold text-[10px] md:text-xs shadow-xl">
            {getCategoriaNombre(product)}
        </div>
        <div className="absolute top-4 right-4 bg-black/60 text-white px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 backdrop-blur-md border border-white/10">
            <Trophy size={10} className="text-[#66c0f4]" /> {badge || 'Top'}
        </div>
      </div>
      <div className="p-4 md:p-6 flex flex-col flex-1 relative z-10">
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

// Tarjeta Pequeña - Con Micro-interacción
function ProductCardSmall({ product, getCategoriaNombre }) {
  const imagenUrl = product.imagen ? `${API_URL}${product.imagen}` : "https://placehold.co/200/1b2838/66c0f4?text=Producto";
  
  return (
    <div className="group cursor-pointer hover:translate-y-[-5px] transition-transform duration-300">
      <div className="relative aspect-square rounded-xl md:rounded-2xl overflow-hidden bg-[#16202d] border border-slate-800 mb-2 md:mb-3 group-hover:border-[#66c0f4]/50 transition-all shadow-md group-hover:shadow-[0_0_15px_rgba(102,192,244,0.2)]">
        <img src={imagenUrl} alt={product.nombre} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-transform duration-500" />
        
        {/* --- AQUÍ ESTÁ EL CAMBIO: ETIQUETA FLOTANTE GLASS (IGUAL A TENDENCIAS) --- */}
        <div className="absolute top-2 left-2 glass-panel text-[#66c0f4] px-2 py-1 rounded-lg font-bold text-[8px] md:text-[10px] shadow-lg border border-white/10 max-w-[90%] truncate">
            {getCategoriaNombre(product)}
        </div>

      </div>
      <h4 className="text-slate-300 font-bold text-xs md:text-sm truncate group-hover:text-white transition-colors">{product.nombre}</h4>
      <div className="flex items-center gap-2 mt-1"><span className="text-white font-black text-xs md:text-sm">${product.precio_venta}</span></div>
    </div>
  );
}