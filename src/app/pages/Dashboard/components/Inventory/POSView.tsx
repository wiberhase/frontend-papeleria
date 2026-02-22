import { useState } from 'react';
import { Search, Package, Plus, Minus, ShoppingCart, X, ChevronUp, CheckCircle } from 'lucide-react';

interface Props {
  products: any[];
  cart: any[];
  addToCart: (p: any) => void;
  updateQty: (id: string, qty: number) => void;
  onCheckout: () => void;
  search: string;
  setSearch: (s: string) => void;
}

export function POSView({ products, cart, addToCart, updateQty, onCheckout, search, setSearch }: Props) {
  const [showMobileCart, setShowMobileCart] = useState(false);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()))
  );

  const total = cart.reduce((a, b) => a + (b.product.price * b.qty), 0);
  const itemsCount = cart.reduce((a, b) => a + b.qty, 0);

  return (
    <div className="flex flex-1 flex-col lg:flex-row h-full overflow-hidden bg-slate-950">
      
      {/* --- ÁREA DE PRODUCTOS --- */}
      <div className="flex-1 flex flex-col overflow-hidden p-4">
        <div className="mb-4 relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18}/>
          <input 
            className="w-full bg-slate-900/80 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white outline-none focus:border-blue-500 transition-colors shadow-xl" 
            placeholder="Localizar árticulo..." 
            value={search} 
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4 custom-scrollbar pb-24 lg:pb-0">
           {filteredProducts.map(p => (
             <div 
               key={p.id} 
               onClick={() => addToCart(p)} 
               className={`group bg-slate-900/40 border border-white/5 p-3 rounded-[1.5rem] cursor-pointer active:scale-90 transition-transform relative ${p.stock <= 0 ? 'grayscale opacity-30 pointer-events-none' : ''}`}
             >
               <div className="w-full aspect-square bg-slate-800 rounded-xl mb-2 overflow-hidden relative">
                  {p.imagen ? <img src={p.imagen} className="w-full h-full object-cover" alt={p.name} /> : <Package className="w-full h-full p-6 text-slate-700"/>}
               </div>
               <h4 className="font-bold text-slate-200 truncate text-[10px] uppercase">{p.name}</h4>
               <div className="flex justify-between items-center mt-2">
                  <span className="text-white font-black text-sm">${p.price}</span>
                  <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center"><Plus size={14} className="text-white"/></div>
               </div>
             </div>
           ))}
        </div>
      </div>

      {/* --- CARRITO ESCRITORIO (Siempre visible) --- */}
      <div className="hidden lg:flex w-[350px] bg-slate-900 border-l border-white/5 p-6 flex-col shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-black text-lg text-white uppercase italic">Orden</h3>
            <span className="bg-blue-600/20 text-blue-400 text-[10px] px-2 py-1 rounded-md font-bold">{itemsCount} ITEMS</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">
            {cart.map((item, i) => (
              <CartItem key={i} item={item} updateQty={updateQty} addToCart={addToCart} />
            ))}
          </div>
          <div className="pt-4 mt-4 border-t border-white/10">
            <div className="flex justify-between text-3xl font-black text-white mb-6">
                <span className="text-sm text-slate-500 self-center uppercase">Total</span>
                <span>${total.toFixed(2)}</span>
            </div>
            <button onClick={onCheckout} disabled={cart.length === 0} className="w-full bg-blue-600 hover:bg-blue-500 py-5 rounded-2xl font-black text-white uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50">Cobrar</button>
          </div>
      </div>

      {/* --- CARRITO MÓVIL (Interacción Rápida) --- */}
      <div className={`lg:hidden fixed inset-x-0 bottom-0 z-[100] ${showMobileCart ? 'h-[70vh]' : 'h-20'} transition-all duration-200 ease-out`}>
        
        {/* Overlay simplificado */}
        {showMobileCart && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm -z-10" onClick={() => setShowMobileCart(false)} />}
        
        <div className="h-full bg-slate-900 border-t border-white/10 rounded-t-[2rem] flex flex-col shadow-2xl overflow-hidden">
          
          {/* BARRA DE ACCIÓN RÁPIDA */}
          <div className="flex items-center h-20 px-6 gap-3">
            <button 
                className="flex-1 bg-blue-600 h-12 rounded-xl flex items-center justify-between px-4 active:scale-95 transition-transform"
                onClick={onCheckout}
                disabled={cart.length === 0}
            >
                <div className="flex items-center gap-2 text-white font-black uppercase text-xs">
                    <CheckCircle size={16}/> Cobrar
                </div>
                <span className="text-white font-black">${total.toFixed(2)}</span>
            </button>
            
            <button 
                className={`w-12 h-12 rounded-xl flex items-center justify-center border border-white/10 ${showMobileCart ? 'bg-slate-800 text-white' : 'bg-slate-900 text-slate-400'}`}
                onClick={() => setShowMobileCart(!showMobileCart)}
            >
                {showMobileCart ? <X size={20}/> : <ShoppingCart size={20}/>}
            </button>
          </div>

          {/* Detalles (Solo si está abierto) */}
          {showMobileCart && (
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              <p className="text-[10px] font-black text-slate-500 uppercase px-2 mb-2 tracking-widest text-center">Detalle de la venta</p>
              {cart.map((item, i) => (
                <CartItem key={i} item={item} updateQty={updateQty} addToCart={addToCart} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CartItem({ item, updateQty, addToCart }: any) {
  return (
    <div className="flex justify-between items-center bg-slate-950/40 p-3 rounded-xl border border-white/5">
      <div className="min-w-0 flex-1">
          <p className="font-bold text-slate-100 truncate text-[10px] uppercase">{item.product.name}</p>
          <p className="text-blue-500 font-black text-[10px]">${(item.product.price * item.qty).toFixed(2)}</p>
      </div>
      <div className="flex items-center gap-3 bg-slate-900 p-1 rounded-lg ml-2">
          <button className="p-1 text-slate-500 hover:text-white" onClick={() => updateQty(item.product.id, item.qty - 1)}><Minus size={14}/></button>
          <span className="text-white w-4 text-center font-mono font-bold text-xs">{item.qty}</span>
          <button className="p-1 text-slate-500 hover:text-white" onClick={() => addToCart(item.product)}><Plus size={14}/></button>
      </div>
    </div>
  );
}