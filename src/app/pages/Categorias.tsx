// src/pages/Categorias.tsx
import { 
  PenTool, BookOpen, Palette, Briefcase, 
  Scissors, Calculator, ChevronRight, Sparkles, 
  Ruler, LayoutGrid 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Categorias() {
  const navigate = useNavigate();

  // Datos adaptados para PAPELERÍA
  const categorias = [
    { 
      id: 1, 
      nombre: "Escritura Fina", 
      desc: "Plumas, bolígrafos y estilógrafos",
      total: "1.2k Productos",
      icon: <PenTool size={28} />,
      // Foto de plumas elegantes
      img: "https://images.unsplash.com/photo-1585336261022-680e295ce3fe?q=80&w=600&auto=format&fit=crop",
      color: "from-blue-500 to-indigo-400" // Azul Tinta
    },
    { 
      id: 2, 
      nombre: "Cuadernos & Papel", 
      desc: "Libretas, agendas y hojas bond",
      total: "2.5k Productos",
      icon: <BookOpen size={28} />,
      // Foto de libretas apiladas
      img: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=600&auto=format&fit=crop",
      color: "from-emerald-500 to-teal-400" // Verde Papel Reciclado
    },
    { 
      id: 3, 
      nombre: "Arte & Dibujo", 
      desc: "Lienzos, pinturas y pinceles",
      total: "850 Productos",
      icon: <Palette size={28} />,
      // Foto de materiales de arte coloridos
      img: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=600&auto=format&fit=crop",
      color: "from-orange-500 to-pink-500" // Gradiente Creativo
    },
    { 
      id: 4, 
      nombre: "Oficina & Archivo", 
      desc: "Organización y suministros",
      total: "600 Productos",
      icon: <Briefcase size={28} />,
      // Foto de escritorio organizado
      img: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=600&auto=format&fit=crop",
      color: "from-slate-500 to-gray-300" // Gris Ejecutivo
    },
    { 
      id: 5, 
      nombre: "Escolar & Geometría", 
      desc: "Reglas, compases y mochilas",
      total: "3.1k Productos",
      icon: <Ruler size={28} />,
      // Foto de útiles escolares
      img: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?q=80&w=600&auto=format&fit=crop",
      color: "from-yellow-400 to-amber-500" // Amarillo Escolar
    },
    { 
      id: 6, 
      nombre: "Manualidades", 
      desc: "Tijeras, pegamentos y cintas", 
      total: "900 Productos", 
      icon: <Scissors size={28} />,
      
      // AQUI ES DONDE CAMBIAS LA FOTO 👇
      img: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=600&auto=format&fit=crop", 
      
      color: "from-purple-500 to-violet-400" 
    },
  ];

  return (
    // Cambié el fondo a un Gris Oscuro Neutro (#111827) para que los colores resalten más que en el azul Steam
    <div className="min-h-screen bg-[#111827] text-white p-6 md:p-10">
      <div className="container mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 border-b border-gray-700 pb-6">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 mb-2">
              <Sparkles size={18} />
              <span className="uppercase tracking-widest text-sm font-bold">Desde bolígrafos ejecutivos hasta acuarelas profesionales. Todo lo que necesitas para crear.</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 pb-2 pr-2">
  Nuestras Categorías
</h1>
          </div>
          
        </div>

        {/* GRID DE CATEGORÍAS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categorias.map((cat) => (
            <div 
              key={cat.id}
              onClick={() => navigate('/ofertas')} 
              className="group relative h-80 rounded-2xl overflow-hidden cursor-pointer shadow-xl transform transition-all duration-300 hover:-translate-y-2"
            >
              {/* 1. IMAGEN DE FONDO */}
              <div className="absolute inset-0 bg-gray-900">
                <img 
                  src={cat.img} 
                  alt={cat.nombre}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 opacity-60 group-hover:opacity-100"
                />
              </div>

              {/* 2. OVERLAY OSCURO (Gradiente más suave para papelería) */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#1e293b]/70 to-transparent transition-opacity duration-300 group-hover:opacity-80" />

              {/* 3. BORDE NEÓN */}
              <div className={`absolute inset-0 border-2 border-transparent group-hover:border-white/20 rounded-2xl transition-all duration-300`} />
              
              {/* 4. CONTENIDO */}
              <div className="absolute inset-0 p-8 flex flex-col justify-end">
                
                {/* Icono Container */}
                <div className={`
                  w-14 h-14 rounded-xl flex items-center justify-center mb-4 
                  bg-white/10 backdrop-blur-md border border-white/10
                  group-hover:bg-gradient-to-br ${cat.color} group-hover:border-transparent
                  transition-all duration-300 shadow-lg
                `}>
                  <div className="text-white group-hover:scale-110 transition-transform duration-300">
                    {cat.icon}
                  </div>
                </div>

                {/* Textos */}
                <div className="transform transition-transform duration-300 translate-y-2 group-hover:translate-y-0">
                  <h3 className="text-3xl font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">
                    {cat.nombre}
                  </h3>
                  
                  {/* Descripción desplegable */}
                  <div className="overflow-hidden h-0 group-hover:h-auto transition-all duration-300 opacity-0 group-hover:opacity-100">
                    <p className="text-gray-300 text-sm mb-3 font-medium">
                      {cat.desc}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-2 border-t border-white/10 pt-4">
                    <span className="text-sm font-semibold text-gray-400 group-hover:text-white transition-colors">
                      {cat.total}
                    </span>
                    <div className="bg-gray-800 p-2 rounded-full group-hover:bg-white group-hover:text-black transition-all duration-300">
                      <ChevronRight size={16} />
                    </div>
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}