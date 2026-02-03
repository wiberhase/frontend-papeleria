import { Tag, Star, X, CheckCircle2, Package, Zap, ArrowRight, Boxes, Terminal, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

export default function Ofertas() {
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const ofertas = [
    { 
      id: 1, 
      titulo: "Set de Arte Profesional 48pz", 
      precioOriginal: "$850.00", 
      precioOferta: "$425.00", 
      descuento: "-50%",
      categoria: "Arte",
      descripcion: "Kit especializado para dibujo técnico y artístico. Minas de grafito de alta densidad.",
      especificaciones: ["Minas resistentes", "Madera de cedro", "Incluye esfuminos"],
      img: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600" 
    },
    { 
      id: 2, 
      titulo: "Calculadora Científica Pro", 
      precioOriginal: "$450.00", 
      precioOferta: "$299.00", 
      descuento: "-33%",
      categoria: "Electrónica",
      descripcion: "Ideal para ingeniería. Permite resolver ecuaciones complejas y estadística.",
      especificaciones: ["Pantalla alta resolución", "Funciones trigonométricas", "Célula solar"],
      img: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600"
    },
    { 
      id: 3, 
      titulo: "Pack Cuadernos Universitarios", 
      precioOriginal: "$300.00", 
      precioOferta: "$180.00", 
      descuento: "-40%",
      categoria: "Escolar",
      descripcion: "Hojas de blancura superior con microperforado para un arranque limpio.",
      especificaciones: ["Gramaje: 75g/m²", "Microperforado", "Pasta rígida"],
      img: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600"
    },
    { 
      id: 4, 
      titulo: "Mochila Ergonómica Tech", 
      precioOriginal: "$850.00", 
      precioOferta: "$499.00", 
      descuento: "-41%",
      categoria: "Accesorios",
      descripcion: "Compartimento acolchado para laptops de hasta 17 pulgadas.",
      especificaciones: ["Material Oxford", "Puerto USB externo", "Repelente al agua"],
      img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600"
    },
    { 
      id: 5, 
      titulo: "Estuche Marcadores Duales", 
      precioOriginal: "$480.00", 
      precioOferta: "$280.00", 
      descuento: "-42%",
      categoria: "Dibujo",
      descripcion: "Punta de pincel flexible y punta fina de precisión para lettering.",
      especificaciones: ["24 Colores", "Tinta base agua", "Estuche rígido"],
      img: "https://images.unsplash.com/photo-1583485088034-7160b5bb5818?w=600"
    },
    { 
      id: 6, 
      titulo: "Tinta Epson 544 Original", 
      precioOriginal: "$250.00", 
      precioOferta: "$195.00", 
      descuento: "-22%",
      categoria: "Insumos",
      descripcion: "Botellas de tinta original para sistemas EcoTank de alto rendimiento.",
      especificaciones: ["65ml por botella", "Sistema Ecofit", "Secado instantáneo"],
      img: "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600"
    },
    { 
      id: 7, 
      titulo: "Mousepad XXL Orozco Edition", 
      precioOriginal: "$350.00", 
      precioOferta: "$175.00", 
      descuento: "-50%",
      categoria: "Tecnología",
      descripcion: "Superficie de control suave. Cubre teclado y mouse completamente.",
      especificaciones: ["900x400mm", "Base antideslizante", "Bordes cosidos"],
      img: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=600"
    },
    { 
      id: 8, 
      titulo: "Set Geometría Aluminio", 
      precioOriginal: "$150.00", 
      precioOferta: "$85.00", 
      descuento: "-43%",
      categoria: "Escolar",
      descripcion: "Herramientas de medición en aluminio. Graduaciones grabadas en láser.",
      especificaciones: ["Inoxidable", "Grabado láser", "30cm + Escuadras"],
      img: "https://images.unsplash.com/photo-1598528738936-c50861ccf95f?w=600"
    },
    { 
      id: 9, 
      titulo: "Pluma Fuente Ejecutiva", 
      precioOriginal: "$600.00", 
      precioOferta: "$390.00", 
      descuento: "-35%",
      categoria: "Escritura",
      descripcion: "Elegancia y fluidez. Plumilla de acero con cartucho recargable.",
      especificaciones: ["Cuerpo metálico", "Recargable", "Punta media"],
      img: "https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=600"
    },
    { 
      id: 10, 
      titulo: "Lámpara LED Escritorio Pro", 
      precioOriginal: "$750.00", 
      precioOferta: "$375.00", 
      descuento: "-50%",
      categoria: "Oficina",
      descripcion: "Iluminación sin parpadeo. Puerto de carga USB integrado.",
      especificaciones: ["3 Modos de luz", "Control táctil", "Brazo flexible"],
      img: "https://images.unsplash.com/photo-1534073828943-f801091bb18c?w=600"
    },
    { 
      id: 11, 
      titulo: "Organizador Metálico Desk", 
      precioOriginal: "$280.00", 
      precioOferta: "$140.00", 
      descuento: "-50%",
      categoria: "Organización",
      descripcion: "Malla metálica resistente con 3 compartimentos de organización.",
      especificaciones: ["Acero reforzado", "Pintura electrostática", "Base acolchada"],
      img: "https://images.unsplash.com/photo-1594122230689-45899d9e6f69?w=600"
    },
    { 
      id: 12, 
      titulo: "Memoria USB 64GB Kingston", 
      precioOriginal: "$180.00", 
      precioOferta: "$110.00", 
      descuento: "-39%",
      categoria: "Tecnología",
      descripcion: "Seguridad para tus archivos. USB 3.2 de alta velocidad.",
      especificaciones: ["64GB Capacidad", "USB 3.2", "Cuerpo metálico"],
      img: "https://images.unsplash.com/photo-1590425713101-72948c267a18?w=600"
    },
    { 
      id: 13, 
      titulo: "Papel Fotográfico Glossy", 
      precioOriginal: "$320.00", 
      precioOferta: "$210.00", 
      descuento: "-34%",
      categoria: "Insumos",
      descripcion: "Resultados profesionales. Secado rápido y alta resistencia a la luz.",
      especificaciones: ["200g/m²", "A4 - 50 Hojas", "Brillo espejo"],
      img: "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600"
    },
    { 
      id: 14, 
      titulo: "Engrapadora Industrial", 
      precioOriginal: "$450.00", 
      precioOferta: "$315.00", 
      descuento: "-30%",
      categoria: "Oficina",
      descripcion: "Capacidad de hasta 50 hojas. Mecanismo antibloqueo.",
      especificaciones: ["Cuerpo de acero", "Carga completa", "Garantía de uso rudo"],
      img: "https://images.unsplash.com/photo-1589182337358-2cb63099350c?w=600"
    },
    { 
      id: 15, 
      titulo: "Notas Adhesivas Neón", 
      precioOriginal: "$90.00", 
      precioOferta: "$45.00", 
      descuento: "-50%",
      categoria: "Insumos",
      descripcion: "Colores intensos para pendientes. Adhesivo de alta duración.",
      especificaciones: ["400 Notas", "Colores Neón", "Reponibles"],
      img: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=600"
    },
    { 
      id: 16, 
      titulo: "Archivero Expandible Pro", 
      precioOriginal: "$380.00", 
      precioOferta: "$190.00", 
      descuento: "-50%",
      categoria: "Organización",
      descripcion: "13 divisiones con etiquetas para clasificar documentos escolares.",
      especificaciones: ["Polipropileno", "Cierre elástico", "Tamaño oficio"],
      img: "https://images.unsplash.com/photo-1595113316349-9fa4ee24f884?w=600"
    }
  ];

  return (
    <div className="min-h-screen bg-[#0b121e] text-white p-6 md:p-12 font-sans selection:bg-[#66c0f4]/30">
      
      <div className="container mx-auto max-w-6xl relative z-10">
        
        {/* ENCABEZADO */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#66c0f4] opacity-80">
              <Terminal size={14} />
              <span className="text-[9px] font-black uppercase tracking-[0.3em]">Orozco_Inventory_System</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase italic">
              OFERTAS <span className="text-[#66c0f4]">TÉCNICAS</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-xl backdrop-blur-md">
             <div className="text-right">
                <p className="text-gray-500 text-[8px] font-bold uppercase tracking-widest">Estado_Stock</p>
                <p className="text-[#beee11] text-sm font-black tracking-tight">VERIFICADO</p>
             </div>
             <div className="w-[1px] h-8 bg-white/10" />
             <Boxes className="text-[#66c0f4] w-6 h-6" />
          </div>
        </div>

        {/* GRID DE PRODUCTOS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ofertas.map((item) => (
            <div 
              key={item.id} 
              onClick={() => setSelectedProduct(item)}
              className="group relative bg-[#171a21] border border-white/5 hover:border-[#66c0f4]/50 transition-all duration-300 rounded-2xl overflow-hidden cursor-pointer flex flex-col h-full shadow-lg"
            >
              <div className="relative aspect-video overflow-hidden bg-black">
                <img 
                  src={item.img} 
                  alt={item.titulo} 
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-500 group-hover:scale-105" 
                />
                <div className="absolute top-3 right-3 bg-[#4c6b22] text-[#beee11] text-[9px] font-black px-2 py-1 rounded">
                  {item.descuento}
                </div>
              </div>

              <div className="p-6 flex flex-col flex-grow">
                <span className="text-[8px] font-black text-[#66c0f4] uppercase tracking-widest mb-1">{item.categoria}</span>
                <h2 className="text-base font-bold text-gray-200 group-hover:text-white transition-colors leading-tight mb-4 h-12 line-clamp-2">
                  {item.titulo}
                </h2>
                
                <div className="mt-auto flex items-end justify-between">
                  <div className="space-y-0.5">
                    <p className="text-gray-500 text-[9px] line-through font-medium">{item.precioOriginal}</p>
                    <p className="text-[#beee11] font-black text-xl leading-none">{item.precioOferta}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-white/5 group-hover:bg-[#66c0f4] transition-all">
                    <ArrowRight size={16} className="text-white group-hover:text-black" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm transition-all" onClick={() => setSelectedProduct(null)}>
          <div 
            className="relative w-full max-w-4xl bg-[#1b2838] border border-white/10 shadow-2xl flex flex-col md:flex-row overflow-hidden rounded-[2rem]"
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => setSelectedProduct(null)} className="absolute top-6 right-6 z-50 p-2 text-gray-500 hover:text-white transition-all">
              <X size={24} />
            </button>

            <div className="w-full md:w-1/2 bg-black">
              <img src={selectedProduct.img} className="w-full h-full object-cover" alt="Detail" />
            </div>

            <div className="w-full md:w-1/2 p-10 flex flex-col justify-between bg-gradient-to-br from-[#1b2838] to-[#0f151f]">
              <div>
                <div className="flex items-center gap-2 mb-4">
                   <ShieldCheck size={14} className="text-[#66c0f4]" />
                   <span className="text-[9px] font-black text-[#66c0f4] uppercase tracking-widest">Ficha_Técnica_ID: {selectedProduct.id}</span>
                </div>
                
                <h2 className="text-3xl font-black mb-6 uppercase tracking-tighter leading-none">{selectedProduct.titulo}</h2>
                
                <div className="space-y-6">
                  <p className="text-gray-400 text-sm leading-relaxed border-l-2 border-[#66c0f4]/20 pl-4 italic">
                    "{selectedProduct.descripcion}"
                  </p>

                  <div className="space-y-2">
                    {selectedProduct.especificaciones.map((s: string, i: number) => (
                      <div key={i} className="flex items-center gap-3 text-xs text-gray-300 bg-white/5 p-3 rounded-xl border border-white/5">
                        <CheckCircle2 size={14} className="text-[#beee11]" />
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-white/5 flex flex-col gap-4">
                <div className="flex items-end justify-between">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold text-gray-500 uppercase mb-1">Precio Sucursal</span>
                    <span className="text-[#beee11] text-4xl font-black leading-none">{selectedProduct.precioOferta}</span>
                  </div>
                  <div className="bg-[#beee11] text-black text-[10px] font-black px-3 py-1 rounded-md">
                    {selectedProduct.descuento} OFF
                  </div>
                </div>
                
                <button className="w-full py-5 bg-[#66c0f4] text-black font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-[#005a9c] hover:text-white transition-all active:scale-95 shadow-lg">
                  Consultar Disponibilidad en Tienda
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}