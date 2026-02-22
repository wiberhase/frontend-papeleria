import { Receipt, CheckCircle2, TrendingUp, Calendar, Trash2 } from 'lucide-react';

interface Props {
  sales: any[];
  clearSales: () => void;
}

export function SalesHistoryView({ sales, clearSales }: Props) {
  // Cálculo de totales
  const totalVentas = sales.reduce((acc, s) => acc + (parseFloat(s.total) || 0), 0);
  const totalGanancia = sales.reduce((acc, s) => acc + (parseFloat(s.ganancia || s.profit) || 0), 0);

  return (
    <div className="flex-1 p-4 md:p-8 overflow-y-auto custom-scrollbar animate-in fade-in duration-500">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* --- HEADER DE REPORTES --- */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
          <div>
            <h3 className="text-2xl md:text-3xl font-black text-white uppercase italic tracking-tighter">
              Reporte <span className="text-blue-500">del Día</span>
            </h3>
            <p className="text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-widest mt-1">
              Orozco: Print & Net
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-3 w-full md:w-auto">
            <div className="bg-blue-600 p-4 md:px-6 md:py-3 rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.3)]">
              <p className="text-[8px] md:text-[10px] uppercase font-black text-blue-200 opacity-80">Ingresos</p>
              <p className="text-lg md:text-2xl font-black text-white">${totalVentas.toFixed(2)}</p>
            </div>
            <div className="bg-emerald-600 p-4 md:px-6 md:py-3 rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <p className="text-[8px] md:text-[10px] uppercase font-black text-emerald-200 opacity-80">Utilidad</p>
              <p className="text-lg md:text-2xl font-black text-white">${totalGanancia.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* --- LISTADO DE VENTAS --- */}
        <div className="space-y-3">
          {sales.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/20 rounded-[2.5rem] border border-dashed border-white/10">
              <div className="bg-slate-900 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="text-slate-700" size={30} />
              </div>
              <p className="text-slate-600 font-black uppercase tracking-widest text-sm">Sin movimientos registrados</p>
            </div>
          ) : (
            sales.map((s, idx) => (
              <div 
                key={s.id || idx} 
                className="bg-slate-900/40 border border-white/5 p-4 md:p-6 rounded-3xl md:rounded-[2.5rem] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 group hover:bg-slate-900 hover:border-blue-500/30 transition-all duration-300"
              >
                <div className="flex items-center gap-4 md:gap-6 w-full sm:w-auto">
                  <div className="w-12 h-12 md:w-16 md:h-16 bg-slate-950 rounded-2xl flex items-center justify-center text-blue-500 border border-white/5 shrink-0 group-hover:scale-110 transition-transform">
                    <Receipt size={window.innerWidth < 768 ? 20 : 28} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-white font-black text-lg md:text-xl truncate">
                      Venta {s.folio || `#${(s.id?.toString() || '').slice(-4)}`}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      <span className="text-slate-500 text-[9px] md:text-xs font-bold uppercase bg-black/30 px-2 py-0.5 rounded">
                        {s.time || new Date(s.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="text-blue-400 text-[9px] md:text-xs font-bold uppercase bg-blue-500/10 px-2 py-0.5 rounded">
                        {s.items || s.total_items} Items
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex sm:flex-col justify-between items-center sm:items-end w-full sm:w-auto border-t sm:border-t-0 border-white/5 pt-3 sm:pt-0">
                  <p className="text-white font-black text-xl md:text-2xl">${parseFloat(s.total).toFixed(2)}</p>
                  <p className="text-emerald-400 text-[9px] md:text-[10px] font-black uppercase flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-lg mt-1">
                    <TrendingUp size={12}/> +${parseFloat(s.ganancia || s.profit || 0).toFixed(2)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
        
        {/* --- BOTÓN DE LIMPIEZA --- */}
        {sales.length > 0 && (
          <div className="pt-6">
            <button 
              onClick={clearSales} 
              className="w-full py-4 rounded-2xl border border-white/5 text-slate-600 hover:text-red-500 hover:bg-red-500/5 hover:border-red-500/20 transition-all font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2"
            >
              <Trash2 size={14}/> Borrar registros del dispositivo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}