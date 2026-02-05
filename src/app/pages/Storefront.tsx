import { Percent, Sparkles, ChevronRight, LayoutGrid } from 'lucide-react';
import { products } from '@/app/data/mockData';

export function Storefront() {
  // Simulamos una lista más larga de productos si tu mockData es corto
  // O simplemente usamos la lista completa disponible
  const featuredProducts = products.slice(0, 3);
  const regularProducts = products.slice(3, 13); // Aquí puedes ajustar la cantidad

  return (
    <div className="min-h-screen bg-[#1b2838] text-slate-200 selection:bg-[#66c0f4]/30">
      
      {/* Hero Banner - Compacto y Elegante */}
      <section className="relative h-[400px] flex items-center overflow-hidden border-b border-[#66c0f4]/10">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1513151233558-d860c5398176?w=1200"
            alt="Fondo"
            className="w-full h-full object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1b2838] via-[#1b2838]/80 to-transparent" />
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 bg-[#66c0f4]/10 text-[#66c0f4] px-3 py-1 rounded-md mb-4 border border-[#66c0f4]/20 text-xs font-bold tracking-tighter">
              <Sparkles className="w-3 h-3" /> PROMOCIONES DE FEBRERO
            </div>
            <h1 className="text-5xl font-black text-white mb-4 tracking-tight">
              Tu éxito comienza con un <span className="text-[#66c0f4]">buen trazo.</span>
            </h1>
            <p className="text-slate-400 text-lg mb-6">
              Equípate con las mejores marcas. Calidad profesional para estudiantes y artistas.
            </p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-6 py-12">
        
        {/* 1. SECCIÓN: DESTACADOS (Cartas Grandes) */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-6 w-1 bg-[#66c0f4] rounded-full" />
            <h2 className="text-2xl font-bold text-white uppercase tracking-wider">Lo más buscado</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* 2. SECCIÓN: CATÁLOGO EXTENDIDO (Grid de muchos productos) */}
        <section>
          <div className="flex items-center justify-between mb-8 border-b border-slate-700/50 pb-4">
            <div className="flex items-center gap-3">
              <LayoutGrid className="w-5 h-5 text-[#66c0f4]" />
              <h2 className="text-2xl font-bold text-white">Explorar Catálogo</h2>
            </div>
            <span className="text-slate-500 text-sm font-medium">{regularProducts.length} productos encontrados</span>
          </div>
          
          {/* Grid de productos múltiples: 2 en móvil, 3 en tablet, 5 en PC */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {regularProducts.map((product) => (
              <ProductCardSmall key={product.id} product={product} />
            ))}
          </div>

          {/* Botón Cargar Más - Para dar sensación de tienda grande */}
          <div className="mt-16 flex justify-center">
            <button className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition-all border border-slate-700">
              Mostrar más productos
            </button>
          </div>
        </section>

      </div>

      {/* Footer Simple y Amigable */}
      <footer className="mt-20 border-t border-slate-800 py-10 text-center">
        <p className="text-slate-500 text-sm italic">Haciendo que el arte sea accesible para todos.</p>
      </footer>
    </div>
  );
}

// CARTA GRANDE (Para destacados)
function ProductCard({ product }: { product: any }) {
  const finalPrice = product.discount 
    ? Math.floor(product.price * (1 - product.discount / 100)) 
    : product.price;

  return (
    <div className="group bg-[#16202d] rounded-2xl overflow-hidden border border-slate-700/50 hover:border-[#66c0f4]/40 transition-all duration-300">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100"
        />
        {product.discount && (
          <div className="absolute top-4 left-4 bg-[#66c0f4] text-[#171a21] px-3 py-1 rounded-lg font-black text-xs shadow-xl">
            OFERTA -{product.discount}%
          </div>
        )}
      </div>
      <div className="p-6">
        <div className="text-[#66c0f4] text-[10px] font-black uppercase tracking-widest mb-1 opacity-80">{product.category}</div>
        <h3 className="text-xl font-bold text-white mb-4 line-clamp-1">{product.name}</h3>
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            {product.discount && <span className="text-slate-500 line-through text-xs font-medium">${product.price}</span>}
            <span className="text-2xl font-black text-white">${finalPrice}</span>
          </div>
          <span className="bg-slate-800 text-slate-300 p-2 rounded-lg group-hover:bg-[#66c0f4] group-hover:text-[#171a21] transition-colors">
            <ChevronRight className="w-5 h-5" />
          </span>
        </div>
      </div>
    </div>
  );
}

// CARTA PEQUEÑA (Para el catálogo masivo)
function ProductCardSmall({ product }: { product: any }) {
  const finalPrice = product.discount 
    ? Math.floor(product.price * (1 - product.discount / 100)) 
    : product.price;

  return (
    <div className="group cursor-pointer">
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#16202d] border border-slate-800 mb-3 group-hover:border-[#66c0f4]/30 transition-all">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-transform duration-500"
        />
        {product.isNew && (
          <div className="absolute bottom-2 left-2 bg-blue-500 text-white text-[9px] font-bold px-2 py-0.5 rounded uppercase">
            Nuevo
          </div>
        )}
      </div>
      <h4 className="text-slate-300 font-bold text-sm truncate group-hover:text-white transition-colors">{product.name}</h4>
      <div className="flex items-center gap-2 mt-1">
        <span className="text-white font-black text-sm">${finalPrice}</span>
        {product.discount && (
          <span className="text-[#66c0f4] text-[10px] font-bold">-{product.discount}%</span>
        )}
      </div>
    </div>
  );
}