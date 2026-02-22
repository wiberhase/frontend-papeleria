import { useState, useMemo } from 'react';
import { Package, Edit2, Trash2, Image as ImageIcon, X, Plus, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL;
const API_URL = `${BASE_URL}/api`; 

const topCategorias = [
  { label: "OFERTAS", color: "bg-red-600" },
  { label: "IMPRESIÓN", color: "bg-blue-600" }, 
  { label: "ARTE", color: "bg-green-600" }, 
  { label: "TECNOLOGÍA", color: "bg-purple-600" },
  { label: "ESCOLAR", color: "bg-yellow-600" },
  { label: "OFICINA", color: "bg-slate-600" },
];

export function ProductManagerView({ products, onRefresh }: { products: any[], onRefresh: () => void }) {
  const [newProd, setNewProd] = useState({ name: '', price: '', cost: '', stock: '', sku: '' });
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [localSearch, setLocalSearch] = useState("");
  const [toast, setToast] = useState({ show: false, msg: '', type: 'success' as 'success' | 'error' });

  // --- LÓGICA DE CATEGORÍAS ---
  const getCategoriasArray = (p: any): string[] => {
    if (p.categories && Array.isArray(p.categories) && p.categories.length > 0) {
      return p.categories.map((c: any) => c.nombre || c.name || '').filter(Boolean);
    }
    const raw = p.category || p.categoria || '';
    if (typeof raw === 'string' && raw.trim() !== '' && raw !== 'General') {
      return raw.split(',').map(t => t.trim());
    }
    return [];
  };

  const getCategoriaNombre = (p: any) => {
    const list = getCategoriasArray(p);
    return list.length > 0 ? list.join(' + ').toUpperCase() : "GENERAL";
  };

  const showNotification = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3000);
  };

  const displayedProducts = useMemo(() => {
    if (localSearch.trim() !== "") {
      return products.filter(p => 
        p.name.toLowerCase().includes(localSearch.toLowerCase()) || 
        (p.sku && p.sku.toLowerCase().includes(localSearch.toLowerCase()))
      );
    }
    return [...products].sort((a, b) => b.id - a.id).slice(0, 5);
  }, [products, localSearch]);

  const handleSave = async () => {
    if (!newProd.name || !newProd.price) {
        showNotification("Campos incompletos", 'error');
        return;
    }
    setIsSaving(true);
    const formData = new FormData();
    formData.append('nombre', newProd.name);
    formData.append('categoria', tags.length > 0 ? tags.join(',') : 'General');
    formData.append('precio_venta', newProd.price);
    formData.append('precio_compra', newProd.cost || '0');
    formData.append('stock', newProd.stock || '0');
    formData.append('sku', newProd.sku || '');
    if (imageFile) formData.append('imagen', imageFile);

    try {
      if (editingId) {
        formData.append('_method', 'PUT'); 
        await axios.post(`${API_URL}/productos/${editingId}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await axios.post(`${API_URL}/productos`, formData);
      }
      onRefresh();
      cancelEditing();
      showNotification("Operación finalizada");
    } catch (e) {
      showNotification("Error en el proceso", 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const startEditing = (p: any) => {
    setEditingId(p.id);
    setNewProd({ name: p.name, price: p.price.toString(), cost: p.cost.toString(), stock: p.stock.toString(), sku: p.sku });
    setTags(getCategoriasArray(p));
    setImagePreview(p.imagen);
    setImageFile(null);
    if (window.innerWidth < 1024) document.getElementById('product-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setNewProd({ name: '', price: '', cost: '', stock: '', sku: '' });
    setTags([]);
    setImagePreview(null);
    setImageFile(null);
  };

  const addTag = (tagLabel?: string) => { 
    const tagToAdd = (tagLabel || currentTag).trim().toUpperCase();
    if(tagToAdd && !tags.includes(tagToAdd)) { 
      setTags([...tags, tagToAdd]); 
      setCurrentTag(""); 
    } 
  };

  const removeTag = (t: string) => setTags(tags.filter(tag => tag !== t));

  return (
    /* 🚀 Cambio Clave: h-full y overflow-hidden para bloquear el scroll de la página principal en PC */
    <div className="flex flex-col lg:flex-row w-full h-full lg:overflow-hidden bg-slate-950 p-4 md:p-6 gap-6">
      
      {/* TOAST */}
      <div className={`fixed top-6 right-6 z-[200] flex items-center gap-3 px-6 py-4 rounded-2xl border backdrop-blur-xl shadow-2xl transition-all duration-500 transform ${toast.show ? 'translate-y-0 opacity-100' : '-translate-y-12 opacity-0 pointer-events-none'} ${toast.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
        {toast.type === 'success' ? <CheckCircle2 size={18}/> : <AlertCircle size={18}/>}
        <span className="font-black text-[10px] uppercase tracking-widest">{toast.msg}</span>
      </div>

      {/* --- COLUMNA IZQUIERDA: LISTADO --- */}
      <div className="flex-1 flex flex-col min-h-0">
         <div className="mb-4 shrink-0">
            <div className="bg-slate-900/50 border border-white/5 rounded-3xl p-4">
              <input type="text" placeholder="Localizar artículo..." className="w-full bg-slate-950/50 border border-white/10 rounded-2xl px-5 py-3 text-sm text-white outline-none focus:border-blue-500 transition-all" value={localSearch} onChange={(e) => setLocalSearch(e.target.value)}/>
            </div>
         </div>

         {/* Contenedor de tarjetas con scroll propio */}
         <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2 pb-20">
            {displayedProducts.map(p => (
              <div key={p.id} className="bg-slate-900/40 border border-white/5 rounded-[2.5rem] p-5 flex flex-col sm:flex-row items-center gap-6 hover:bg-slate-900/60 transition-all group shadow-xl border-l-4 border-l-blue-600/50">
                <div className="w-full sm:w-32 h-32 bg-slate-800 rounded-[2rem] overflow-hidden shrink-0 border border-white/5 shadow-inner">
                  {p.imagen ? <img src={p.imagen} className="w-full h-full object-cover" alt="" /> : <Package className="p-8 w-full h-full text-slate-700"/>}
                </div>
                <div className="flex-1 text-center sm:text-left min-w-0 w-full">
                  <h2 className="text-xl font-black text-white uppercase truncate tracking-tighter">{p.name}</h2>
                  <div className="mt-2">
                    <span className="inline-block text-[8px] font-black bg-blue-600/10 text-blue-400 px-3 py-1 rounded-full uppercase border border-blue-500/20">
                        {getCategoriaNombre(p)}
                    </span>
                  </div>
                </div>
                <div className="flex gap-4 sm:gap-6 bg-slate-950/50 p-4 rounded-3xl border border-white/5 w-full sm:w-auto justify-around">
                   <div className="text-center font-black"><p className="text-[7px] text-slate-600 uppercase mb-1">Precio</p><p className="text-green-400 text-xl">${p.price}</p></div>
                   <div className="text-center font-black"><p className="text-[7px] text-slate-600 uppercase mb-1">Stock</p><p className={`text-xl font-black ${p.stock < 5 ? 'text-red-500 animate-pulse' : 'text-slate-200'}`}>{p.stock}</p></div>
                </div>
                <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
                   <button onClick={() => startEditing(p)} className="flex-1 p-3 bg-slate-800 rounded-xl text-white hover:bg-blue-600 transition-all active:scale-90"><Edit2 size={16}/></button>
                   <button onClick={async () => { if(confirm("¿Eliminar?")) { await axios.delete(`${API_URL}/productos/${p.id}`); onRefresh(); showNotification("Eliminado", 'error'); } }} className="flex-1 p-3 bg-slate-800 rounded-xl text-white hover:bg-red-600 transition-all active:scale-90"><Trash2 size={16}/></button>
                </div>
              </div>
            ))}
         </div>
      </div>

      {/* --- COLUMNA DERECHA: FORMULARIO --- */}
      {/* 🚀 Cambio Clave: flex-col h-full permite que los botones se queden siempre abajo */}
      <div id="product-form" className="w-full lg:w-[400px] bg-slate-900 border border-white/5 rounded-[3rem] flex flex-col shadow-2xl border-t-4 border-t-blue-600 overflow-hidden lg:h-full shrink-0">
         
         {/* Título Fijo */}
         <div className="p-6 border-b border-white/5 shrink-0 bg-slate-900">
            <h3 className="font-black text-white text-lg uppercase italic tracking-widest">{editingId ? "Actualizar" : "Nuevo Ítem"}</h3>
         </div>
         
         {/* Contenido con Scroll Propio */}
         <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-slate-900/30">
            <div className="h-36 bg-slate-950 rounded-[2rem] border-2 border-dashed border-white/10 flex items-center justify-center cursor-pointer relative overflow-hidden group shrink-0" onClick={() => document.getElementById('upl')?.click()}>
               {imagePreview ? <img src={imagePreview} className="w-full h-full object-cover" alt="" /> : <ImageIcon className="text-slate-800 group-hover:text-blue-500 transition-colors" size={32}/>}
               <input id="upl" type="file" hidden accept="image/*" onChange={e => { if(e.target.files?.[0]) { setImageFile(e.target.files[0]); setImagePreview(URL.createObjectURL(e.target.files[0])); } }}/>
            </div>
            
            <div className="space-y-2">
               <p className="text-[8px] font-black text-slate-500 uppercase px-2">Descripción</p>
               <input className="w-full bg-slate-950 p-4 rounded-2xl text-white font-bold outline-none border border-white/5 text-sm uppercase focus:border-blue-500/50" placeholder="Descripción del producto" value={newProd.name} onChange={e => setNewProd({...newProd, name: e.target.value})}/>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
               <div className="space-y-2">
                  <p className="text-[8px] font-black text-slate-500 uppercase px-2">Precio</p>
                  <input type="number" className="w-full bg-slate-950 p-4 rounded-2xl text-white outline-none border border-white/5 font-black text-center text-lg" placeholder="0.00" value={newProd.price} onChange={e => setNewProd({...newProd, price: e.target.value})}/>
               </div>
               <div className="space-y-2">
                  <p className="text-[8px] font-black text-slate-500 uppercase px-2">Existencia</p>
                  <input type="number" className="w-full bg-slate-950 p-4 rounded-2xl text-white outline-none border border-white/5 font-black text-center text-lg" placeholder="0" value={newProd.stock} onChange={e => setNewProd({...newProd, stock: e.target.value})}/>
               </div>
            </div>

            <div className="bg-slate-950 p-5 rounded-[2rem] border border-white/5 space-y-4">
                <p className="text-[8px] font-black text-slate-500 uppercase px-1 tracking-widest">Categorías Rápidas</p>
                <div className="grid grid-cols-3 gap-2">
                  {topCategorias.map((cat) => (
                    <button key={cat.label} onClick={() => addTag(cat.label)} className={`py-3 rounded-xl text-[7px] font-black text-white uppercase transition-all active:scale-95 ${cat.color} hover:brightness-110 shadow-lg`}>
                      {cat.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 min-h-[20px] pt-2">
                   {tags.map((t, i) => (
                     <span key={i} className="bg-blue-600 text-white text-[8px] px-2 py-1 rounded-lg flex items-center gap-1 font-black uppercase">
                        {t} <X size={10} className="cursor-pointer" onClick={() => removeTag(t)}/>
                     </span>
                   ))}
                </div>
                <div className="flex gap-2">
                   <input className="bg-transparent outline-none text-[10px] text-white flex-1 font-bold uppercase" placeholder="Otra..." value={currentTag} onChange={e => setCurrentTag(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTag()}/>
                   <button onClick={() => addTag()} className="text-blue-500"><Plus size={18}/></button>
                </div>
            </div>
         </div>

         {/* Botones de Acción Fijos al Final del Panel Derecho */}
         <div className="p-6 bg-slate-900 border-t border-white/5 shrink-0 flex gap-3">
            {editingId && <button onClick={cancelEditing} className="flex-1 bg-slate-800 text-slate-400 py-4 rounded-2xl font-bold text-xs uppercase hover:bg-slate-700 transition-colors">Cerrar</button>}
            <button onClick={handleSave} disabled={isSaving} className="flex-[2] bg-blue-600 py-4 rounded-2xl font-black text-white text-[10px] uppercase shadow-2xl active:scale-95 disabled:opacity-40 transition-all hover:bg-blue-500">
              {isSaving ? "Cargando..." : (editingId ? "Guardar Cambios" : "Finalizar Registro")}
            </button>
         </div>
      </div>
    </div>
  );
}