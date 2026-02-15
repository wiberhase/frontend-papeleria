import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, ArrowLeft, ChevronRight, 
  Sparkles, Tag, Layers, Zap 
} from 'lucide-react';

// --- DATOS (Mismos que el Header para consistencia) ---
const topCategorias = [
  { id: 1, label: "OFERTAS", img: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600&q=80", color: "from-red-600 to-orange-500", icon: <Tag/> },
  { id: 2, label: "IMPRESIÓN", img: "https://images.unsplash.com/photo-1562564055-71e051d33c19?w=600&q=80", color: "from-blue-600 to-cyan-500", icon: <Layers/> },
  { id: 3, label: "ARTE Y DISEÑO", img: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&q=80", color: "from-green-600 to-emerald-500", icon: <Sparkles/> },
  { id: 4, label: "TECNOLOGÍA", img: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80", color: "from-purple-600 to-pink-500", icon: <Zap/> },
];

const listaGeneros = [
  { titulo: "Escolar y Oficina", items: ["Cuadernos", "Bolígrafos", "Archivadores", "Calculadoras", "Mochilas", "Agendas", "Notas Adhesivas", "Organizadores"] },
  { titulo: "Tecnología", items: ["Periféricos", "Almacenamiento", "Cables", "Audio", "Gaming", "Mousepads", "Teclados", "Webcams"] },
  { titulo: "Impresión y Papel", items: ["Papel Bond", "Cartulinas", "Fotocopiado", "Gran Formato", "Plotter", "Tinta Continua", "Láser", "Fotográfico"] },
  { titulo: "Arte y Manualidades", items: ["Lienzos", "Pinceles", "Pegamentos", "Hojas de Color", "Acrílicos", "Oleos", "Caballetes", "Sketchbooks"] },
];

export default function Categorias() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans selection:bg-[#66c0f4]/30 pb-24">
      
      {/* 1. HEADER DE PÁGINA (Con Botón Regresar) */}
      <div className="sticky top-0 z-30 bg-[#020617]/90 backdrop-blur-md border-b border-[#2a3f5f] px-4 py-4 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-black tracking-tight text-white">Explorar <span className="text-[#66c0f4]">Catálogo</span></h1>
        </div>

        {/* Barra de Búsqueda Grande */}
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-[#66c0f4] to-blue-600 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
          <div className="relative flex items-center bg-[#171a21] rounded-xl border border-[#2a3f5f] focus-within:border-[#66c0f4] transition-colors shadow-lg">
            <Search size={20} className="ml-4 text-gray-500" />
            <input 
              type="text" 
              placeholder="Buscar productos, marcas, categorías..." 
              className="w-full bg-transparent px-4 py-3.5 text-sm focus:outline-none text-white placeholder-gray-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 space-y-10">

        {/* 2. SECCIÓN DESTACADA (Tarjetas Grandes Estilo Steam) */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-5 w-1 bg-[#66c0f4] rounded-full" />
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Departamentos Principales</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topCategorias.map((cat) => (
              <div key={cat.id} className="group relative h-32 md:h-48 rounded-2xl overflow-hidden cursor-pointer border border-[#2a3f5f] hover:border-[#66c0f4]/50 shadow-lg transition-all hover:scale-[1.02]">
                {/* Imagen de Fondo */}
                <img 
                  src={cat.img} 
                  alt={cat.label} 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100" 
                />
                
                {/* Gradiente de Color */}
                <div className={`absolute inset-0 bg-gradient-to-r ${cat.color} mix-blend-overlay opacity-80 group-hover:opacity-60 transition-opacity`} />
                
                {/* Overlay Oscuro para texto */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Contenido */}
                <div className="absolute inset-0 flex items-center justify-between p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white shadow-xl">
                      {cat.icon}
                    </div>
                    <span className="text-xl md:text-2xl font-black text-white uppercase tracking-tight drop-shadow-lg">
                      {cat.label}
                    </span>
                  </div>
                  <ChevronRight className="text-white/50 group-hover:text-white group-hover:translate-x-1 transition-all" size={24} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. LISTADO DETALLADO (Estilo Lista Limpia) */}
        <section>
          <div className="flex items-center gap-2 mb-6 border-b border-[#2a3f5f] pb-2">
            <div className="h-5 w-1 bg-gray-600 rounded-full" />
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Todos los Géneros</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {listaGeneros.map((grupo, idx) => (
              <div key={idx} className="bg-[#171a21] p-5 rounded-2xl border border-[#2a3f5f]/50">
                <h3 className="text-[#66c0f4] font-bold text-lg mb-4 flex items-center gap-2">
                  {grupo.titulo}
                </h3>
                <ul className="space-y-2">
                  {grupo.items.map((item, i) => (
                    <li key={i}>
                      <Link 
                        to={`/search?q=${item}`} 
                        className="block px-3 py-2 -mx-3 rounded-lg text-gray-400 hover:text-white hover:bg-[#2a3f5f]/50 transition-colors text-sm font-medium flex justify-between items-center group"
                      >
                        {item}
                        <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity text-[#66c0f4]" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}