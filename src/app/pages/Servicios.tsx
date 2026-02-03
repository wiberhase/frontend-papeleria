// src/pages/Servicios.tsx
import { 
  Printer, Monitor, PenTool, Layers, 
  Scan, Wrench, ChevronRight, CheckCircle2, 
  Zap, Sparkles 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Servicios() {
  const navigate = useNavigate();

  const servicios = [
    {
      id: 1,
      titulo: "Impresión Pro",
      desc: "Calidad láser, inyección y plotter.",
      precio: "Desde $1.00",
      icon: <Printer size={28} />,
      // Foto de Plotter / Imprenta
      img: "https://images.unsplash.com/photo-1562564055-71e051d33c19?q=80&w=600&auto=format&fit=crop", 
      features: ["Tabloide & Doble Carta", "Papel Couché & Fotográfico", "Planos Arquitectónicos", "Impresión sin bordes"],
      color: "from-cyan-500 to-blue-500",
      textColor: "text-cyan-400"
    },
    {
      id: 2,
      titulo: "Ciber Gaming",
      desc: "Equipos High-End y Fibra Óptica.",
      precio: "$15/hora",
      icon: <Monitor size={28} />,
      // Foto Setup Gamer
      img: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop", 
      features: ["Navegación Alta Velocidad", "Escáner Alta Resolución", "Paquetería Office/Adobe", "Trámites Gubernamentales"],
      color: "from-emerald-500 to-green-400",
      textColor: "text-emerald-400"
    },
    {
      id: 3,
      titulo: "Diseño Gráfico",
      desc: "Identidad visual y creatividad.",
      precio: "Cotización",
      icon: <PenTool size={28} />,
      // IMAGEN NUEVA: Diseñador trabajando en software
      img: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?q=80&w=800&auto=format&fit=crop",
      features: ["Tarjetas de Presentación", "Invitaciones Digitales", "Retoque Fotográfico", "Logotipos Vectoriales"],
      color: "from-pink-500 to-rose-400",
      textColor: "text-pink-400"
    },
    {
      id: 4,
      titulo: "Acabados",
      desc: "El toque final profesional.",
      precio: "Variado",
      icon: <Layers size={28} />,
      // Foto de Papeles / Encuadernación
      img: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=600&auto=format&fit=crop", 
      features: ["Engargolado Metálico", "Enmicado Térmico", "Corte con Guillotina", "Perforación 3 orificios"],
      color: "from-amber-500 to-yellow-400",
      textColor: "text-amber-400"
    },
    {
      id: 5,
      titulo: "Digitalización",
      desc: "Del papel a la nube.",
      precio: "Desde $2.00",
      icon: <Scan size={28} />,
      // Foto Escáner / Oficina
      img: "https://images.unsplash.com/photo-1616499370260-485b3e5ed653?q=80&w=600&auto=format&fit=crop", 
      features: ["Escaneo a PDF/JPG", "OCR (Texto editable)", "Copias Mayoreo B/N", "Ampliaciones"],
      color: "from-blue-600 to-indigo-500",
      textColor: "text-blue-400"
    },
    {
      id: 6,
      titulo: "Soporte Técnico",
      desc: "Reparación de equipos.",
      precio: "Cotización",
      icon: <Wrench size={28} />,
      // Foto Reparación Hardware
      img: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?q=80&w=800&auto=format&fit=crop",
      features: ["Limpieza de Virus", "Formateo & Windows", "Mantenimiento Físico", "Instalación de RAM/SSD"],
      color: "from-purple-600 to-violet-500",
      textColor: "text-purple-400"
    }
  ];

  return (
    <div className="min-h-screen bg-[#111827] text-white p-6 md:p-10">
      <div className="container mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-gray-800 pb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-sm font-bold mb-4 border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.2)]">
              <Zap size={16} />
              <span className="tracking-wide">SOLUCIONES INTEGRALES</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500 pb-2 leading-tight pr-2">
              Servicios Especializados
            </h1>
          </div>
          
        </div>

        {/* GRID OPTIMIZADO (Sin Lag) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {servicios.map((item) => (
            <div 
              key={item.id}
              className="group relative h-[450px] w-full rounded-3xl overflow-hidden cursor-pointer shadow-2xl hover:shadow-blue-500/10"
            >
              {/* 1. IMAGEN DE FONDO (Optimizado con will-change) */}
              <div className="absolute inset-0 bg-gray-900">
                <img 
                  src={item.img} 
                  alt={item.titulo}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 opacity-70 group-hover:opacity-40 will-change-transform"
                />
              </div>

              {/* 2. GRADIENTE ESTÁTICO (Evita repintados) */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/40 to-transparent" />

              {/* 3. CONTENIDO (Slide Up Effect - Mucho más rápido que cambiar tamaños) */}
              <div className="absolute inset-x-0 bottom-0 p-6 transform translate-y-[120px] group-hover:translate-y-0 transition-transform duration-500 ease-out will-change-transform">
                
                {/* Caja Glassmorphism */}
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-xl group-hover:bg-[#111827]/90">
                  
                  {/* Header de la tarjeta */}
                  <div className="flex justify-between items-start mb-3">
                    <div className={`
                      p-3 rounded-xl bg-gradient-to-br ${item.color} shadow-lg text-white
                      transform transition-transform duration-300 group-hover:scale-110
                    `}>
                      {item.icon}
                    </div>
                    <span className="px-3 py-1 bg-black/50 rounded-lg text-sm font-bold text-white border border-white/10">
                      {item.precio}
                    </span>
                  </div>

                  {/* Textos */}
                  <h3 className="text-2xl font-bold text-white mb-1">
                    {item.titulo}
                  </h3>
                  <p className="text-gray-300 text-sm mb-4 line-clamp-2 group-hover:line-clamp-none">
                    {item.desc}
                  </p>

                  {/* LISTA DE CARACTERÍSTICAS (Aparece con opacidad, no resize) */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                    <div className="h-px w-full bg-white/10 my-3" />
                    <ul className="space-y-2 mb-4">
                      {item.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm text-gray-300">
                          <CheckCircle2 size={14} className={item.textColor} />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    
                    <button 
                      onClick={() => navigate('/contacto')}
                      className="w-full py-2.5 rounded-lg bg-white text-black font-bold text-sm hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                    >
                      Cotizar ahora <ChevronRight size={14} />
                    </button>
                  </div>

                </div>
              </div>

              {/* Icono Sparkle (Brillito) */}
              <div className="absolute top-4 right-4 text-white/20 group-hover:text-white/60 transition-colors duration-300">
                <Sparkles size={24} />
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
}