import { ShoppingCart, Percent } from 'lucide-react';
import { products } from '@/app/data/mockData';

export function Storefront() {
  return (
    <div className="min-h-screen bg-[#1b2838]">
      {/* Hero Banner - Ofertas Semanales */}
      <section className="relative h-96 bg-gradient-to-r from-[#1b2838] to-[#2a3f5f] overflow-hidden mb-8">
        <img
          src="https://images.unsplash.com/photo-1513151233558-d860c5398176?w=1200"
          alt="Ofertas Semanales"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-16">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-2 mb-4">
              <Percent className="w-8 h-8 text-[#66c0f4]" />
              <span className="text-[#66c0f4] text-xl font-semibold">
                OFERTAS SEMANALES
              </span>
            </div>
            <h1 className="text-5xl font-bold text-white mb-4">
              Útiles Premium con hasta 25% OFF
            </h1>
            <p className="text-gray-300 text-lg mb-6">
              Aprovecha nuestras ofertas especiales en productos seleccionados
            </p>
            <div className="flex items-center space-x-4">
              <div className="bg-[#66c0f4] text-[#171a21] px-6 py-3 rounded font-bold">
                -25%
              </div>
              <div className="text-3xl text-white font-bold">
                ¡Oferta Especial!
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 pb-16">
        {/* Lo más solicitado */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center">
            <div className="w-1 h-8 bg-[#66c0f4] mr-3" />
            Lo más solicitado
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Nuevos Ingresos */}
        <section>
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center">
            <div className="w-1 h-8 bg-[#66c0f4] mr-3" />
            Nuevos Ingresos
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.slice(3).map((product) => (
              <ProductCardSmall key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: typeof products[0] }) {
  return (
    <div className="bg-[#16202d] rounded-lg overflow-hidden hover:shadow-xl hover:shadow-[#66c0f4]/20 transition-all duration-300 group">
      <div className="relative overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.discount && (
          <div className="absolute top-4 right-4 bg-[#66c0f4] text-[#171a21] px-3 py-1 rounded font-bold">
            -{product.discount}%
          </div>
        )}
        {product.isNew && (
          <div className="absolute top-4 left-4 bg-[#67c1f5] text-white px-3 py-1 rounded text-sm">
            NUEVO
          </div>
        )}
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-white mb-2">{product.name}</h3>
        <p className="text-gray-400 text-sm mb-4">{product.category}</p>
        <div className="flex items-center justify-between">
          <div>
            {product.discount ? (
              <>
                <div className="text-gray-500 line-through text-sm">
                  ${product.price}
                </div>
                <div className="text-[#66c0f4] text-2xl font-bold">
                  $
                  {Math.floor(
                    product.price - (product.price * product.discount) / 100
                  )}
                </div>
              </>
            ) : (
              <div className="text-white text-2xl font-bold">
                ${product.price}
              </div>
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
}

function ProductCardSmall({ product }: { product: typeof products[0] }) {
  return (
    <div className="bg-[#16202d] rounded overflow-hidden hover:shadow-lg hover:shadow-[#66c0f4]/20 transition-all duration-300 group cursor-pointer">
      <div className="relative overflow-hidden h-40">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.discount && (
          <div className="absolute top-2 right-2 bg-[#66c0f4] text-[#171a21] px-2 py-1 rounded text-xs font-bold">
            -{product.discount}%
          </div>
        )}
        {product.isNew && (
          <div className="absolute top-2 left-2 bg-[#67c1f5] text-white px-2 py-1 rounded text-xs">
            NUEVO
          </div>
        )}
      </div>
      <div className="p-4">
        <h4 className="text-white font-semibold mb-1 truncate">
          {product.name}
        </h4>
        <p className="text-gray-400 text-xs mb-2">{product.category}</p>
        {product.discount ? (
          <div className="flex items-baseline space-x-2">
            <span className="text-gray-500 line-through text-xs">
              ${product.price}
            </span>
            <span className="text-[#66c0f4] font-bold">
              $
              {Math.floor(
                product.price - (product.price * product.discount) / 100
              )}
            </span>
          </div>
        ) : (
          <div className="text-white font-bold">${product.price}</div>
        )}
      </div>
    </div>
  );
}
