import { Layers, RefreshCw, Menu } from 'lucide-react';

interface Props {
  currentView: string;
  setView: (view: string) => void;
  onRefresh: () => void;
  isLoading: boolean;
  // Agregamos esta prop para abrir el menú lateral en móvil
  setMobileMenuOpen?: (open: boolean) => void; 
}

export function InventoryHeader({ currentView, setView, onRefresh, isLoading, setMobileMenuOpen }: Props) {
  return (
    <header className="px-4 py-4 md:px-6 md:py-6 border-b border-white/5 bg-slate-900/40 backdrop-blur-xl shrink-0 z-40">
      <div className="flex flex-col gap-4">
        
        {/* --- FILA SUPERIOR: Logo y Botones de Acción --- */}
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-3">
            {/* Botón de Menú solo visible en Móvil */}
            <button 
              onClick={() => setMobileMenuOpen?.(true)}
              className="md:hidden p-2 bg-slate-800 text-slate-200 rounded-xl hover:bg-slate-700 transition-colors"
            >
              <Menu size={20} />
            </button>

            <div className="hidden sm:flex w-10 h-10 bg-blue-600 rounded-xl items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.3)]">
              <Layers className="text-white" size={20}/>
            </div>
            <h1 className="text-lg md:text-xl font-black text-white uppercase italic tracking-tighter">
              Orozco <span className="text-blue-500">System</span>
            </h1>
          </div>

          {/* Botón de refrescar siempre a la derecha */}
          <button 
            onClick={onRefresh} 
            className={`p-2.5 rounded-xl bg-slate-950/50 border border-white/5 text-slate-400 hover:text-white transition-all ${isLoading ? 'animate-spin' : 'active:scale-90'}`}
          >
            <RefreshCw size={18}/>
          </button>
        </div>

        {/* --- FILA INFERIOR: Navegación con Scroll Horizontal --- */}
        <nav className="w-full overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 bg-slate-950/50 p-1.5 rounded-2xl border border-white/5 w-max min-w-full md:min-w-0">
            {[
              { id: 'pos', label: 'Venta' },
              { id: 'products', label: 'Almacén' },
              { id: 'sales', label: 'Reportes' },
              { id: 'cash', label: 'Caja' }
            ].map(item => (
              <button 
                key={item.id} 
                onClick={() => setView(item.id)} 
                className={`
                  px-5 py-2.5 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest whitespace-nowrap
                  ${currentView === item.id 
                    ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' 
                    : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}
                `}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </header>
  );
}