// src/pages/Recomendaciones.tsx
import { 
  Star, Trophy, Quote, ArrowUpRight, 
  Crown, Sparkles, Zap, Gamepad2, 
  BookOpen, Monitor, Printer, Palette, Wrench 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Recomendaciones() {
  const navigate = useNavigate();

  const recomendaciones = [
    {
      id: 1,
      titulo: "Combo Gamer Pro",
      subtitulo: "Teclado Mecánico + Mouse RGB",
      razon: "La respuesta de los switches azules es adictiva. El sensor del mouse es nivel eSport.",
      precio: "$1,299",
      rating: 5,
      icon: <Gamepad2 size={24} />, 
      img: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?q=80&w=800&auto=format&fit=crop",
      badge: "MVP del Mes",
      // Cambiado a tonos Azules/Indigo
      color: "from-blue-600 to-indigo-500", 
      glow: "group-hover:shadow-blue-500/50" 
    },
    {
      id: 2,
      titulo: "Kit Universitario",
      subtitulo: "Mochila + Útiles Premium",
      razon: "Impermeable y con compartimento acolchado para laptop. Resiste el trato rudo diario.",
      precio: "$850",
      rating: 5,
      icon: <BookOpen size={24} />,
      img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop",
      badge: "Top Estudiantes",
      // Tonos Cyan/Sky
      color: "from-cyan-500 to-blue-400", 
      glow: "group-hover:shadow-cyan-500/50"
    },
    {
      id: 3,
      titulo: "Silla Ergoline X1",
      subtitulo: "Soporte Lumbar 24/7",
      razon: "Si pasas más de 6 horas sentado, tu espalda necesita esto. Malla transpirable real.",
      precio: "$2,400",
      rating: 4,
      icon: <Monitor size={24} />,
      img: "https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?q=80&w=800&auto=format&fit=crop",
      badge: "Salud & Confort",
      // Tonos Teal/Esmeralda (fríos)
      color: "from-teal-400 to-emerald-500", 
      glow: "group-hover:shadow-teal-500/50"
    },
    {
      id: 4,
      titulo: "Impresora EcoTank",
      subtitulo: "Ahorro Masivo de Tinta",
      razon: "Olvídate de los cartuchos caros. Una recarga dura meses. Ideal para tesis.",
      precio: "$4,500",
      rating: 5,
      icon: <Printer size={24} />,
      img: "https://images.unsplash.com/photo-1562564055-71e051d33c19?q=80&w=800&auto=format&fit=crop",
      badge: "Best Seller",
      // Tonos Violeta/Indigo
      color: "from-violet-500 to-indigo-500", 
      glow: "group-hover:shadow-violet-500/50"
    },
    {
      id: 5,
      titulo: "Pack Artista Pro",
      subtitulo: "Lienzos + Acrílicos",
      razon: "Pigmentos de alta densidad. Los colores no se apagan al secarse.",
      precio: "$600",
      rating: 5,
      icon: <Palette size={24} />,
      img: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=800&auto=format&fit=crop",
      badge: "Calidad Museo",
      // Tonos Fuchsia/Purple
      color: "from-fuchsia-500 to-purple-600", 
      glow: "group-hover:shadow-fuchsia-500/50"
    },
    {
      id: 6,
      titulo: "Mantenimiento VIP",
      subtitulo: "Servicio Técnico",
      razon: "Limpieza profunda y pasta térmica de plata. Tu PC volará como nueva.",
      precio: "$350",
      rating: 5,
      icon: <Wrench size={24} />,
      img: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?q=80&w=800&auto=format&fit=crop",
      badge: "Servicio Estrella",
      // Tonos Sky/Blue
      color: "from-sky-400 to-blue-600", 
      glow: "group-hover:shadow-sky-500/50"
    }
  ];

  return (
    // Base oscura igual que categorías
    <div className="min-h-screen bg-[#111827] text-white p-6 md:p-10 relative overflow-hidden font-sans">
      
      {/* 1. TEXTURA DE FONDO (Noise Effect) */}
      <div className="fixed inset-0 opacity-[0.04] pointer-events-none z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"></div>

      {/* 2. LUCES AMBIENTALES (Tonos AZULES / CYAN) */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[800px] h-[500px] bg-cyan-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto max-w-7xl relative z-10">
        
        {/* HEADER ÉPICO AZULADO */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 border-b border-gray-800 pb-8">
          <div className="max-w-2xl">
            {/* Badge Header Azul */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold tracking-[0.2em] uppercase mb-6 backdrop-blur-md shadow-[0_0_15px_rgba(34,211,238,0.2)]">
              <Crown size={14} />
              <span>Selección Oficial Orozco</span>
            </div>
            {/* Título Gradiente Blanco a Azul */}
            <h1 className="text-5xl md:text-7xl font-black text-white mb-2 tracking-tighter leading-[0.9]">
              NUESTROS
               <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-blue-500">
                {' '}FAVORITOS
              </span>
            </h1>
          </div>
          <div className="mt-6 md:mt-0 flex flex-col items-end">
             <p className="text-gray-400 text-sm md:text-base max-w-xs text-right leading-relaxed mb-4 border-r-4 border-cyan-500/50 pr-4 italic">
              "Si no lo usaríamos nosotros, <br/> no te lo vendemos a ti."
            </p>
          </div>
        </div>

        {/* GRID DE RECOMENDACIONES (Estilo Categorías Elevado) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {recomendaciones.map((item) => (
            <div 
              key={item.id}
              onClick={() => navigate('/ofertas')} 
              className="group relative h-[500px] w-full rounded-[2.5rem] overflow-hidden cursor-pointer bg-[#0f1623] shadow-2xl"
            >
              {/* IMAGEN CINEMATOGRÁFICA */}
              <div className="absolute inset-0 bg-gray-900">
                <img 
                  src={item.img} 
                  alt={item.titulo}
                  className="w-full h-full object-cover transition-transform duration-[0.8s] ease-[cubic-bezier(0.33,1,0.68,1)] group-hover:scale-110 group-hover:rotate-1 opacity-60 group-hover:opacity-100"
                />
              </div>

              {/* GRADIENTE */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/40 to-transparent transition-opacity duration-500 group-hover:opacity-90" />

              {/* BORDE INTERIOR */}
              <div className="absolute inset-0 border border-white/10 rounded-[2.5rem] group-hover:border-white/20 transition-colors z-20 pointer-events-none" />

              {/* BADGE FLOTANTE (Esquina superior derecha) */}
              <div className="absolute top-6 right-6 z-30">
                 <div className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1 shadow-xl">
                   <Trophy size={12} className="text-cyan-400" /> {item.badge}
                 </div>
              </div>

              {/* CONTENIDO FLOTANTE */}
              <div className="absolute inset-0 p-8 flex flex-col justify-end z-30">
                
                {/* ICONO DE CATEGORÍA (Cubo de cristal flotante) */}
                <div className={`
                  w-14 h-14 rounded-2xl flex items-center justify-center mb-auto
                  bg-white/10 backdrop-blur-xl border border-white/20
                  group-hover:bg-gradient-to-br ${item.color} group-hover:border-transparent
                  transition-all duration-500 ease-out shadow-2xl ${item.glow}
                  transform group-hover:translate-y-2
                `}>
                  <div className="text-white transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-12">
                    {item.icon}
                  </div>
                </div>

                {/* INFO PRINCIPAL (Siempre visible pero se mueve) */}
                <div className="relative transform transition-transform duration-500 translate-y-12 group-hover:translate-y-0">
                  
                  {/* PRECIO Y RATING */}
                  <div className="flex justify-between items-end mb-2">
                     <span className={`text-xs font-bold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r ${item.color}`}>
                       {item.subtitulo}
                     </span>
                     <div className="flex gap-0.5 text-cyan-400">
                        {[...Array(item.rating)].map((_, i) => <Star key={i} size={12} fill="currentColor" />)}
                     </div>
                  </div>

                  <h3 className="text-3xl font-bold text-white mb-2 leading-none group-hover:text-white transition-all">
                    {item.titulo}
                  </h3>
                  
                  <div className="flex items-baseline gap-2 mb-4">
                     <span className="text-2xl font-bold text-white">{item.precio}</span>
                  </div>
                  
                  {/* DESPLIEGUE: OPINIÓN DEL EXPERTO (Animación Reveal) */}
                  <div className="overflow-hidden h-0 group-hover:h-auto transition-all duration-500 ease-out opacity-0 group-hover:opacity-100">
                    
                    {/* Línea divisoria */}
                    <div className="h-px w-full bg-white/10 mb-4" />

                    <div className="relative pl-4 border-l-2 border-cyan-500 mb-6">
                      <Quote size={16} className="absolute -top-2 left-4 text-gray-500 opacity-50" />
                      <p className="text-gray-300 text-sm font-medium leading-relaxed italic">
                        "{item.razon}"
                      </p>
                    </div>

                    {/* Botón de Acción Magnético */}
                    <button className={`
                      w-full py-3 rounded-xl font-bold text-sm text-white
                      bg-gradient-to-r ${item.color} 
                      hover:shadow-lg hover:brightness-110
                      transition-all duration-300 flex items-center justify-center gap-2 group/btn
                    `}>
                      Ver Detalles 
                      <ArrowUpRight size={18} className="transition-transform group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1" />
                    </button>
                  </div>
                  
                </div>
              </div>
              
              {/* Brillo Sutil en la esquina */}
              <div className="absolute top-0 right-0 p-12 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                 <Sparkles className="text-white/30" size={50} />
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
}