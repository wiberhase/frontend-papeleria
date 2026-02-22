import { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Tag as TagIcon, Plus, Minus, History } from 'lucide-react';

interface Props {
  cashFlow: any[];
  addTransaction: (type: string, amount: number, desc: string) => void;
}

export function CashFlowView({ cashFlow, addTransaction }: Props) {
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [type, setType] = useState('income');

  const handleAdd = () => {
    if(!amount || !desc) return;
    addTransaction(type, parseFloat(amount), desc);
    setAmount('');
    setDesc('');
    
    // En móviles, subimos al inicio para ver el nuevo registro
    if (window.innerWidth < 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const totalIncome = cashFlow.filter(c => c.type === 'income').reduce((a, b) => a + (parseFloat(b.amount) || 0), 0);
  const totalExpense = cashFlow.filter(c => c.type === 'expense').reduce((a, b) => a + (parseFloat(b.amount) || 0), 0);
  const balance = totalIncome - totalExpense;

  return (
    /* CAMBIO CLAVE: Quitamos h-full y overflow-hidden en móvil 
       para permitir el scroll natural del dispositivo.
    */
    <div className="flex flex-col lg:flex-row gap-6 md:gap-8 flex-1 p-4 md:p-6 min-h-screen lg:h-full lg:overflow-hidden animate-in fade-in duration-500 bg-slate-950">
      
      {/* --- FORMULARIO: Arriba en móvil para acceso rápido --- */}
      <div className="w-full lg:w-[350px] order-1 lg:order-2 shrink-0">
        <div className="bg-slate-900 border border-white/5 rounded-[2.5rem] md:rounded-[3rem] p-6 md:p-8 shadow-2xl border-t-4 border-t-blue-600">
          <h3 className="font-black text-white text-center mb-6 uppercase italic text-sm tracking-widest">Ajuste de Caja</h3>
          
          <div className="space-y-4">
            <div className="relative group">
              <select 
                className="w-full bg-slate-950 p-4 rounded-2xl text-white font-bold outline-none border border-white/5 appearance-none cursor-pointer" 
                value={type} 
                onChange={e => setType(e.target.value)}
              >
                <option value="income">Entrada (+)</option>
                <option value="expense">Salida (-)</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                {type === 'income' ? <ArrowUpRight size={18} className="text-blue-500"/> : <ArrowDownRight size={18} className="text-red-500"/>}
              </div>
            </div>

            <div className="relative">
                <span className="absolute left-4 top-4 text-slate-600 font-black">$</span>
                <input 
                    type="number" 
                    className="w-full bg-slate-950 p-4 pl-8 rounded-2xl text-white font-black outline-none border border-white/5 text-2xl focus:border-blue-500/50" 
                    placeholder="0.00" 
                    value={amount} 
                    onChange={e => setAmount(e.target.value)}
                />
            </div>
            
            <textarea 
                className="w-full bg-slate-950 p-4 rounded-2xl text-white font-bold outline-none border border-white/5 h-24 resize-none text-sm" 
                placeholder="Motivo del ajuste..." 
                value={desc} 
                onChange={e => setDesc(e.target.value)}
            />
            
            <button 
                onClick={handleAdd} 
                className="w-full bg-white text-slate-900 font-black py-4 rounded-2xl uppercase tracking-widest text-[10px] active:scale-95 transition-transform"
            >
              Aplicar Movimiento
            </button>
          </div>
        </div>
      </div>

      {/* --- LISTADO: Abajo en móvil, con scroll independiente en Desktop --- */}
      <div className="flex-1 space-y-6 order-2 lg:order-1 lg:overflow-y-auto lg:custom-scrollbar pb-20 lg:pb-0">
        
        {/* Tarjetas de Resumen */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <div className="bg-slate-900/60 border border-white/5 p-4 rounded-[2rem] text-center">
            <p className="text-slate-500 text-[8px] uppercase font-bold mb-1">Entradas</p>
            <p className="text-xl font-black text-blue-400">+${totalIncome.toFixed(2)}</p>
          </div>
          <div className="bg-slate-900/60 border border-white/5 p-4 rounded-[2rem] text-center">
            <p className="text-slate-500 text-[8px] uppercase font-bold mb-1">Salidas</p>
            <p className="text-xl font-black text-red-500">-${totalExpense.toFixed(2)}</p>
          </div>
          <div className="hidden md:block bg-slate-900/60 border border-white/5 p-4 rounded-[2rem] text-center">
            <p className="text-slate-500 text-[8px] uppercase font-bold mb-1">Balance</p>
            <p className={`text-xl font-black ${balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                ${balance.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Contenedor del Historial */}
        <div className="bg-slate-900/40 border border-white/5 rounded-[2.5rem] p-4 md:p-6 min-h-[400px]">
          <h4 className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
            <History size={14}/> Historial de Caja
          </h4>
          
          {cashFlow.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 opacity-20">
                <TagIcon size={40} className="mb-2" />
                <p className="text-xs font-black uppercase tracking-widest text-center">No hay registros</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cashFlow.map((c, idx) => (
                <div key={c.id || idx} className="flex justify-between items-center p-4 bg-slate-950/50 border border-white/5 rounded-2xl">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.type === 'income' ? 'bg-blue-500/10 text-blue-500' : 'bg-red-500/10 text-red-500'}`}>
                      {c.type === 'income' ? <Plus size={18}/> : <Minus size={18}/>}
                    </div>
                    <div className="truncate">
                      <p className="text-white font-bold text-xs md:text-sm truncate uppercase pr-2">{c.description}</p>
                      <p className="text-slate-600 text-[9px] font-black uppercase mt-1">
                        {c.date || 'Hoy'}
                      </p>
                    </div>
                  </div>
                  <span className={`font-black text-lg md:text-xl shrink-0 ${c.type === 'income' ? 'text-blue-400' : 'text-red-500'}`}>
                    ${parseFloat(c.amount).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}