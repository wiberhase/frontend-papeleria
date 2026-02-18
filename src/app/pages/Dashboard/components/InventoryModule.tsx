import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  ShoppingCart, Package2, DollarSign, Wallet, Search, Package, 
  PlusCircle, Edit2, Image as ImageIcon, Trash2, X, Tag as TagIcon, 
  Plus, Minus, Receipt, TrendingUp, Layers, RefreshCw, AlertCircle,
  CheckCircle2, ArrowUpRight, ArrowDownRight, Filter, History
} from 'lucide-react';

const API_URL = "http://127.0.0.1:8000";
const PRESET_TAGS = ["Papelería", "Tecnología", "Oficina", "Escolar", "Regalos", "Servicios"];

export function InventoryModule() {
  // --- NAVEGACIÓN Y ESTADOS GLOBALES ---
  const [inventoryView, setInventoryView] = useState('pos');
  const [prodSearch, setProdSearch] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  
  // --- ESTADOS PARA REPORTES Y CAJA ---
  const [sales, setSales] = useState<any[]>([]);
  const [cashFlow, setCashFlow] = useState<any[]>([]);
  const [newMove, setNewMove] = useState({ type: 'income', amount: '', desc: '' });
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);

  // --- ESTADOS DEL FORMULARIO ---
  const [newProd, setNewProd] = useState({ name: '', price: '', cost: '', stock: '', sku: '' });
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // -------------------------------------------------------------------------
  // 🛰️ SINCRONIZACIÓN CON LARAVEL
  // -------------------------------------------------------------------------
  const fetchProducts = useCallback(async () => {
    setIsSyncing(true);
    try {
      const res = await axios.get(`${API_URL}/api/productos?nocache=${Date.now()}`);
      const mapped = res.data.map((p: any) => ({
        id: p.id.toString(),
        name: p.nombre,
        price: parseFloat(p.precio_venta),
        cost: parseFloat(p.precio_compra || '0'),
        stock: parseInt(p.stock),
        tags: p.categoria ? p.categoria.split(',').filter((t:string) => t.trim() !== "") : [],
        sku: p.sku || '',
        imagen: p.imagen ? `${API_URL}${p.imagen}` : null
      }));
      setProducts(mapped);
    } catch (e) {
      console.error("Error de conexión con el servidor");
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // -------------------------------------------------------------------------
  // 🛠️ GUARDADO DEFINITIVO (Soporta Fotos y Etiquetas)
  // -------------------------------------------------------------------------
  const handleSaveProduct = async () => {
    if (!newProd.name || !newProd.price) return;
    setIsSyncing(true);
    
    const formData = new FormData();
    formData.append('nombre', newProd.name);
    formData.append('categoria', tags.join(',')); // Convertimos array a string
    formData.append('precio_venta', newProd.price);
    formData.append('precio_compra', newProd.cost);
    formData.append('stock', newProd.stock);
    formData.append('sku', newProd.sku);
    
    if (imageFile) formData.append('imagen', imageFile);

    try {
      if (editingId) {
        // Truco Laravel para procesar archivos en actualizaciones (PUT simulado con POST)
        formData.append('_method', 'PUT');
        await axios.post(`${API_URL}/api/productos/${editingId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await axios.post(`${API_URL}/api/productos`, formData);
      }
      await fetchProducts(); // Forzar recarga total
      cancelEditing();
      alert("¡Sincronizado con éxito! ✅");
    } catch (e) {
      alert("Error al guardar. Revisa que Laravel esté corriendo.");
    } finally {
      setIsSyncing(false);
    }
  };

  // -------------------------------------------------------------------------
  // 🗑️ ELIMINAR PRODUCTO
  // -------------------------------------------------------------------------
  const handleDeleteProduct = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este producto?")) return;
    setIsSyncing(true);
    try {
      await axios.delete(`${API_URL}/api/productos/${id}`);
      await fetchProducts();
    } catch (e) {
      alert("Error al eliminar");
    } finally {
      setIsSyncing(false);
    }
  };

  // -------------------------------------------------------------------------
  // 🏷️ GESTIÓN DE ETIQUETAS
  // -------------------------------------------------------------------------
  const addTag = (tag: string) => {
    const clean = tag.trim().toLowerCase();
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
      setCurrentTag("");
    }
  };
  const removeTag = (t: string) => setTags(tags.filter(tag => tag !== t));

  const startEditing = (p: any) => {
    setEditingId(p.id);
    setNewProd({ name: p.name, price: p.price.toString(), cost: p.cost.toString(), stock: p.stock.toString(), sku: p.sku });
    setTags([...p.tags]);
    setImagePreview(p.imagen);
    setImageFile(null);
    setInventoryView('products');
  };

  const cancelEditing = () => {
    setEditingId(null);
    setNewProd({ name: '', price: '', cost: '', stock: '', sku: '' });
    setTags([]);
    setImagePreview(null);
    setImageFile(null);
  };

  // -------------------------------------------------------------------------
  // 💰 LÓGICA PUNTO DE VENTA (POS)
  // -------------------------------------------------------------------------
  const addToCart = (p: any) => {
    if (p.stock <= 0) return;
    const ex = cart.find(c => c.product.id === p.id);
    if (ex) setCart(cart.map(c => c.product.id === p.id ? { ...c, qty: c.qty + 1 } : c));
    else setCart([...cart, { product: p, qty: 1 }]);
  };

  const updateCartQty = (id: string, newQty: number) => {
    if (newQty < 1) return setCart(cart.filter(c => c.product.id !== id));
    setCart(cart.map(c => c.product.id === id ? { ...c, qty: newQty } : c));
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    // Crear registro de venta
    const newSale = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      items: cart.reduce((acc, item) => acc + item.qty, 0),
      total: cart.reduce((acc, item) => acc + (item.product.price * item.qty), 0),
      profit: cart.reduce((acc, item) => acc + ((item.product.price - item.product.cost) * item.qty), 0)
    };
    
    setSales([newSale, ...sales]);
    
    // Registrar en flujo de caja
    setCashFlow([{
      id: Date.now().toString(),
      type: 'income',
      amount: newSale.total,
      description: `Venta #${newSale.id.slice(-6)}`,
      category: 'Venta POS',
      date: new Date().toLocaleString()
    }, ...cashFlow]);
    
    setCart([]);
    alert("Venta registrada");
  };

  // -------------------------------------------------------------------------
  // 💰 LÓGICA DE CAJA
  // -------------------------------------------------------------------------
  const handleAddTransaction = () => {
    if (!newMove.amount || !newMove.desc) return;
    
    const transaction = {
      id: Date.now().toString(),
      type: newMove.type,
      amount: parseFloat(newMove.amount),
      description: newMove.desc,
      category: newMove.type === 'income' ? 'Ingreso Manual' : 'Gasto Manual',
      date: new Date().toLocaleString()
    };
    
    setCashFlow([transaction, ...cashFlow]);
    setNewMove({ type: 'income', amount: '', desc: '' });
  };

  // -------------------------------------------------------------------------
  // 💰 ACTUALIZAR TOTALES DE CAJA
  // -------------------------------------------------------------------------
  useEffect(() => {
    const income = cashFlow
      .filter(item => item.type === 'income')
      .reduce((acc, item) => acc + item.amount, 0);
    const expense = cashFlow
      .filter(item => item.type === 'expense')
      .reduce((acc, item) => acc + item.amount, 0);
    
    setTotalIncome(income);
    setTotalExpense(expense);
  }, [cashFlow]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(prodSearch.toLowerCase()) || 
    p.tags.some((t:any) => t.toLowerCase().includes(prodSearch.toLowerCase()))
  );

  return (
    <div className="flex flex-1 flex-col h-full bg-slate-950 overflow-hidden font-sans">
      
      {/* 🧭 HEADER NAVIGATION */}
      <header className="px-6 py-6 border-b border-white/5 bg-slate-900/20 backdrop-blur-md shrink-0">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg"><Layers className="text-white" size={20}/></div>
            <h1 className="text-xl font-black text-white uppercase italic">Orozco <span className="text-blue-500">System</span></h1>
          </div>
          <nav className="flex items-center gap-2 bg-slate-950/50 p-1 rounded-2xl border border-white/5">
            {['pos', 'products', 'sales', 'cash'].map(id => (
              <button 
                key={id} 
                onClick={() => setInventoryView(id)} 
                className={`px-6 py-2.5 rounded-xl transition-all font-bold text-[10px] uppercase tracking-widest ${inventoryView === id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {id === 'pos' ? 'Venta' : id === 'products' ? 'Almacén' : id === 'sales' ? 'Reportes' : 'Caja'}
              </button>
            ))}
            <button onClick={fetchProducts} className={`p-2 rounded-xl text-slate-500 hover:text-white ${isSyncing ? 'animate-spin' : ''}`}><RefreshCw size={16}/></button>
          </nav>
        </div>
      </header>

      {/* 🛒 VISTA 1: PUNTO DE VENTA */}
      {inventoryView === 'pos' && (
        <div className="flex flex-1 gap-6 p-6 overflow-hidden animate-in fade-in duration-500">
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="mb-6 relative group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={24}/>
              <input className="w-full bg-slate-900/50 border border-white/5 rounded-[2rem] py-6 pl-16 pr-8 text-white outline-none focus:ring-4 focus:ring-blue-600/10 transition-all text-lg shadow-inner" placeholder="Busca producto o etiqueta..." value={prodSearch} onChange={e => setProdSearch(e.target.value)}/>
            </div>
            <div className="flex-1 overflow-y-auto grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 p-1 custom-scrollbar">
              {filteredProducts.map(p => (
                <div key={p.id} onClick={() => addToCart(p)} className={`group bg-slate-900/40 border border-white/5 p-4 rounded-[2.5rem] cursor-pointer hover:bg-slate-900 transition-all active:scale-95 relative ${p.stock <= 0 ? 'grayscale opacity-30 pointer-events-none' : ''}`}>
                  <div className="w-full aspect-square bg-slate-800 rounded-[2rem] mb-4 overflow-hidden relative shadow-2xl">
                    {p.imagen ? <img src={p.imagen} className="w-full h-full object-cover transition-transform group-hover:scale-110" /> : <Package className="w-full h-full p-10 text-slate-700"/>}
                  </div>
                  <h4 className="font-bold text-slate-200 truncate text-base uppercase px-1 tracking-tighter">{p.name}</h4>
                  <div className="flex flex-wrap gap-1 px-1 h-4 overflow-hidden mt-1 opacity-50 uppercase font-black text-[7px] text-blue-500">
                    {p.tags.map((t:string, i:number)=>(<span key={i}>#{t}</span>))}
                  </div>
                  <div className="flex justify-between items-center mt-4 px-1">
                    <span className="text-white font-black text-xl">${p.price}</span>
                    <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:rotate-90 transition-transform"><Plus size={18} className="text-white"/></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Carrito POS */}
          <div className="hidden lg:flex w-[420px] bg-slate-900 border-l border-white/5 rounded-[3.5rem] p-8 flex-col shadow-2xl relative">
            <h3 className="font-black text-2xl mb-8 text-white uppercase italic tracking-tighter">Orden de Venta</h3>
            <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-2">
              {cart.map((item, i) => (
                <div key={i} className="flex justify-between items-center bg-slate-950/50 p-4 rounded-3xl border border-white/5">
                  <div className="min-w-0 flex-1">
                    <p className="font-black text-slate-100 truncate text-sm uppercase">{item.product.name}</p>
                    <p className="text-blue-500 font-black text-xs">${(item.product.price * item.qty).toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-3 ml-4 bg-slate-900 p-1.5 rounded-2xl">
                    <button onClick={() => updateCartQty(item.product.id, item.qty - 1)} className="p-1 hover:text-red-500"><Minus size={14}/></button>
                    <span className="font-mono font-bold text-xs text-white w-4 text-center">{item.qty}</span>
                    <button onClick={() => addToCart(item.product)} className="p-1 hover:text-green-500"><Plus size={14}/></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-8 mt-6 border-t border-white/10">
              <div className="flex justify-between text-4xl font-black text-white mb-8 tracking-tighter"><span>Total</span><span>${cart.reduce((a, b) => a + (b.product.price * b.qty), 0).toFixed(2)}</span></div>
              <button onClick={handleCheckout} className="w-full bg-blue-600 hover:bg-blue-500 py-6 rounded-[2.5rem] font-black text-white uppercase tracking-widest active:scale-95 shadow-2xl shadow-blue-600/20">Finalizar Cobro</button>
            </div>
          </div>
        </div>
      )}

      {/* 📦 VISTA 2: ALMACÉN (FORMULARIO CON SCROLL) */}
      {inventoryView === 'products' && (
        <div className="flex flex-col lg:flex-row gap-8 flex-1 p-6 overflow-hidden animate-in fade-in duration-500">
          <div className="flex-1 bg-slate-900/50 border border-white/5 rounded-[3.5rem] p-4 flex flex-col overflow-hidden shadow-2xl">
            <div className="overflow-y-auto flex-1 custom-scrollbar">
              <table className="w-full text-left">
                <thead className="text-slate-600 text-[9px] uppercase font-black sticky top-0 bg-slate-900/90 backdrop-blur-md py-8 z-10 tracking-[0.3em] border-b border-white/5">
                  <tr><th className="p-8">Detalle del Producto</th><th>Precio</th><th>Etiquetas</th><th>Stock</th><th className="text-right p-8">Acciones</th></tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-white/[0.02] group transition-all">
                      <td className="p-6 md:p-8">
                        <div className="flex items-center gap-6">
                          <div className="w-20 h-20 rounded-[2rem] bg-slate-800 overflow-hidden border border-white/5 shadow-2xl shrink-0 group-hover:scale-105 transition-transform">
                            {p.imagen ? <img src={p.imagen} className="w-full h-full object-cover"/> : <Package className="w-full h-full p-6 text-slate-700"/>}
                          </div>
                          <div className="font-black text-slate-100 text-base uppercase tracking-tighter truncate max-w-[200px]">{p.name}</div>
                        </div>
                      </td>
                      <td><div className="text-green-400 font-black text-lg">${p.price}</div></td>
                      <td>
                        <div className="flex flex-wrap gap-1 max-w-[150px]">
                          {p.tags.map((t:string, i:number)=>(<span key={i} className="text-[7px] font-black bg-blue-600/10 text-blue-500 px-2 py-0.5 rounded uppercase">#{t}</span>))}
                        </div>
                      </td>
                      <td><div className={`text-base font-black ${p.stock < 5 ? 'text-red-500 animate-pulse' : 'text-slate-300'}`}>{p.stock} UDS</div></td>
                      <td className="p-8 text-right">
                        <div className="flex justify-end gap-3 lg:opacity-0 group-hover:opacity-100 transition-all">
                          <button onClick={() => startEditing(p)} className="p-4 bg-slate-800 hover:bg-blue-600 text-white rounded-2xl shadow-xl transition-all"><Edit2 size={18}/></button>
                          <button onClick={() => handleDeleteProduct(p.id)} className="p-4 bg-slate-800 hover:bg-red-600 text-white rounded-2xl shadow-xl transition-all"><Trash2 size={18}/></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* FORMULARIO GESTIÓN (SCROLL INDEPENDIENTE) */}
          <div className="w-full lg:w-[480px] bg-slate-900 border border-white/5 rounded-[4rem] flex flex-col shadow-2xl overflow-hidden relative border-t-blue-600">
            <div className="p-8 pb-4 border-b border-white/5 bg-slate-900/50 backdrop-blur-md shrink-0">
               <h3 className="font-black text-white text-2xl flex items-center gap-3 uppercase tracking-tighter italic">
                {editingId ? "Editar Registro" : "Nuevo Producto"}
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-8 pt-6 space-y-8 scroll-smooth">
              {/* Imagen */}
              <div className="space-y-3">
                <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest ml-1">Imagen / Fotografía</label>
                <div className="relative group w-full h-52 rounded-[3rem] border-2 border-dashed border-white/10 bg-slate-950/50 overflow-hidden flex items-center justify-center hover:border-blue-500 cursor-pointer shadow-inner" onClick={() => document.getElementById('file-upload-el')?.click()}>
                  {imagePreview ? <img src={imagePreview} className="w-full h-full object-cover animate-in fade-in" /> : (
                    <div className="text-center group-hover:scale-110 transition-transform"><ImageIcon className="mx-auto text-slate-800 mb-2" size={54}/><p className="text-[10px] text-slate-600 font-black tracking-widest uppercase">Cargar</p></div>
                  )}
                  <input id="file-upload-el" type="file" hidden accept="image/*" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) { setImageFile(file); setImagePreview(URL.createObjectURL(file)); }
                  }} />
                </div>
              </div>

              {/* Información Básica */}
              <div className="bg-slate-950/40 p-8 rounded-[3rem] border border-white/5 space-y-6">
                <div>
                  <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest block ml-1 mb-3">Nombre del Producto</label>
                  <input className="w-full bg-transparent text-white font-black text-xl outline-none placeholder:text-slate-900 uppercase" placeholder="Ej. Lápiz 2B" value={newProd.name} onChange={e => setNewProd({ ...newProd, name: e.target.value })} />
                </div>
                <div className="pt-6 border-t border-white/5">
                  <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest block ml-1 mb-3">SKU / Código de Barras</label>
                  <input className="w-full bg-transparent text-blue-500 font-mono text-base outline-none placeholder:text-slate-900 uppercase" placeholder="---" value={newProd.sku} onChange={e => setNewProd({ ...newProd, sku: e.target.value })} />
                </div>
              </div>

              {/* Etiquetas Multi-Tags */}
              <div className="bg-slate-950/40 p-8 rounded-[3.5rem] border border-white/5 space-y-4 shadow-inner">
                <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest block ml-1">Etiquetas (Presiona Enter)</label>
                <div className="flex flex-wrap gap-2 min-h-[40px]">
                  {tags.map((tag, index) => (
                    <span key={index} className="flex items-center gap-2 bg-blue-600 text-white text-[9px] font-black px-4 py-2 rounded-xl animate-in zoom-in group/tag shadow-lg">
                      {tag.toUpperCase()}
                      <X size={12} className="cursor-pointer hover:text-black transition-colors" onClick={() => removeTag(tag)} />
                    </span>
                  ))}
                </div>
                {/* Botones de sugerencia */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                  {PRESET_TAGS.filter(t => !tags.includes(t.toLowerCase())).map((pt, i) => (
                    <button key={i} onClick={() => addTag(pt)} className="bg-slate-900 border border-white/10 text-[9px] font-bold text-slate-600 px-3 py-1.5 rounded-lg whitespace-nowrap hover:text-blue-400 transition-all">+ {pt}</button>
                  ))}
                </div>
                <div className="flex gap-3">
                  <input className="flex-1 bg-slate-900 border border-white/10 rounded-2xl px-5 h-14 text-sm text-white outline-none focus:ring-2 focus:ring-blue-600/50 font-bold" placeholder="Escribir..." value={currentTag} onChange={e => setCurrentTag(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTag(currentTag)}/>
                  <button onClick={() => addTag(currentTag)} className="w-14 h-14 bg-slate-800 rounded-2xl hover:bg-blue-600 text-white transition-all shadow-lg flex items-center justify-center shrink-0"><Plus size={24}/></button>
                </div>
              </div>

              {/* Finanzas y Stock */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950/40 p-6 rounded-[2.5rem] border border-white/5 shadow-inner">
                  <label className="text-[9px] font-black text-slate-700 uppercase block mb-2 text-center tracking-widest">P. Venta</label>
                  <input className="w-full bg-transparent text-white font-black text-3xl outline-none text-center" type="number" value={newProd.price} onChange={e => setNewProd({ ...newProd, price: e.target.value })} />
                </div>
                <div className="bg-slate-950/40 p-6 rounded-[2.5rem] border border-white/5 shadow-inner">
                  <label className="text-[9px] font-black text-slate-700 uppercase block mb-2 text-center tracking-widest">Stock</label>
                  <input className="w-full bg-transparent text-white font-black text-3xl outline-none text-center" type="number" value={newProd.stock} onChange={e => setNewProd({ ...newProd, stock: e.target.value })} />
                </div>
              </div>
            </div>

            <div className="p-10 pt-4 bg-slate-900/50 backdrop-blur-md shrink-0 border-t border-white/5">
               <div className="flex flex-col sm:flex-row gap-4">
                {editingId && <button onClick={cancelEditing} className="flex-1 bg-slate-800 py-6 rounded-[2rem] font-black text-[11px] uppercase tracking-widest text-white shadow-xl hover:bg-red-600 transition-colors">Descartar</button>}
                <button onClick={handleSaveProduct} disabled={isSyncing} className="flex-[3] bg-blue-600 hover:bg-blue-500 py-6 rounded-[2rem] font-black text-[11px] uppercase tracking-widest shadow-2xl text-white active:scale-95 disabled:opacity-30">
                  {isSyncing ? "Guardando..." : "Sincronizar Producto"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* 📊 VISTA 3: REPORTES (HISTORIAL DE VENTAS) */}
      {inventoryView === 'sales' && (
        <div className="flex-1 p-4 md:p-12 overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="max-w-5xl mx-auto space-y-8">
            
            {/* Header con Kpis Rápidos */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10">
               <div>
                  <h3 className="font-black text-4xl text-white uppercase italic tracking-tighter">Historial Comercial</h3>
                  <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.4em] mt-2 ml-1">Análisis de flujo de caja hoy</p>
               </div>
               <div className="flex gap-4 w-full md:w-auto">
                  <div className="flex-1 md:flex-none bg-slate-900 border border-white/5 px-8 py-4 rounded-3xl text-center shadow-2xl">
                    <p className="text-[8px] font-black text-slate-500 uppercase mb-1 tracking-widest">Items Vendidos</p>
                    <p className="text-2xl font-black text-white italic">{sales.reduce((acc, s) => acc + s.items, 0)}</p>
                  </div>
                  <div className="flex-1 md:flex-none bg-blue-600 px-8 py-4 rounded-3xl text-center shadow-xl shadow-blue-600/20">
                    <p className="text-[8px] font-black text-blue-200 uppercase mb-1 tracking-widest">Ingreso Bruto</p>
                    <p className="text-2xl font-black text-white italic">${sales.reduce((acc, s) => acc + s.total, 0).toFixed(2)}</p>
                  </div>
               </div>
            </div>

            {sales.length === 0 ? (
               <div className="bg-slate-900/40 border border-dashed border-white/10 rounded-[4rem] p-24 text-center opacity-30">
                 <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Receipt size={32} className="text-slate-500"/>
                 </div>
                 <p className="font-black uppercase tracking-[0.3em] text-xs text-slate-400">Esperando primera transacción...</p>
               </div>
            ) : (
              <div className="space-y-4">
                {sales.map(s => (
                  <div key={s.id} className="bg-slate-900/60 border border-white/5 p-8 rounded-[3rem] flex flex-col md:flex-row justify-between items-center gap-8 group hover:border-blue-600/30 hover:bg-slate-900 transition-all duration-300">
                    <div className="flex items-center gap-8 w-full md:w-auto">
                       <div className="w-20 h-20 bg-slate-950 rounded-[2rem] flex items-center justify-center text-blue-500 shadow-inner group-hover:rotate-12 transition-transform duration-500 border border-white/5">
                          <Receipt size={32}/>
                       </div>
                       <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-[10px] bg-slate-800 text-slate-400 px-3 py-1 rounded-full font-black uppercase tracking-widest">{s.date}</span>
                          <span className="text-[10px] text-slate-600 font-bold uppercase">{s.time}</span>
                        </div>
                        <h4 className="font-black text-2xl text-slate-100 uppercase tracking-tighter">Comprobante #{s.id.slice(-6)}</h4>
                        <div className="flex items-center gap-2 mt-2 text-blue-400 text-[10px] font-black uppercase tracking-widest">
                           <CheckCircle2 size={12}/> Venta Autorizada: {s.items} Artículos
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto bg-slate-950/50 md:bg-transparent p-6 md:p-0 rounded-[2rem] border md:border-0 border-white/5">
                      <div className="text-white font-black text-4xl tracking-tighter leading-none">${s.total.toFixed(2)}</div>
                      <div className="flex items-center gap-2 text-green-500 text-[11px] font-black uppercase mt-3 tracking-tighter">
                         Ganancia <TrendingUp size={16}/> +${s.profit.toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
                <button 
                  onClick={() => { if(confirm("¿Cerrar historial del día?")) setSales([]); }}
                  className="w-full py-6 text-slate-600 hover:text-red-500 font-black uppercase text-[10px] tracking-[0.5em] transition-colors"
                >
                  Limpiar Historial de Hoy
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 🏦 VISTA 4: FLUJO DE CAJA (CORTE) */}
      {inventoryView === 'cash' && (
        <div className="flex flex-col lg:flex-row gap-8 flex-1 p-6 md:p-12 overflow-hidden animate-in fade-in duration-500">
          <div className="flex-1 space-y-8 overflow-y-auto custom-scrollbar pr-4">
            
            {/* Status Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-slate-900 border border-white/5 p-10 rounded-[3.5rem] text-center shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><ArrowUpRight size={80}/></div>
                <div className="text-slate-600 text-[10px] font-black uppercase mb-3 tracking-[0.3em]">Entradas Totales</div>
                <div className="text-4xl font-black text-blue-400 flex items-center justify-center gap-3 tracking-tighter group-hover:scale-105 transition-transform duration-500">
                  <ArrowUpRight size={32} strokeWidth={3}/>${totalIncome.toFixed(2)}
                </div>
              </div>
              <div className="bg-slate-900 border border-white/5 p-10 rounded-[3.5rem] text-center shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><ArrowDownRight size={80}/></div>
                <div className="text-slate-600 text-[10px] font-black uppercase mb-3 tracking-[0.3em]">Salidas Totales</div>
                <div className="text-4xl font-black text-red-500 flex items-center justify-center gap-3 tracking-tighter group-hover:scale-105 transition-transform duration-500">
                  <ArrowDownRight size={32} strokeWidth={3}/>${totalExpense.toFixed(2)}
                </div>
              </div>
              <div className="bg-white p-10 rounded-[3.5rem] text-center shadow-[0_40px_80px_-15px_rgba(255,255,255,0.1)] relative overflow-hidden group active:scale-95 transition-all cursor-pointer">
                <div className="text-slate-900 text-[10px] font-black uppercase mb-3 tracking-[0.3em] opacity-40 italic">Balance Efectivo</div>
                <div className="text-5xl font-black text-slate-900 tracking-tighter group-hover:scale-110 transition-transform duration-700">${(totalIncome - totalExpense).toFixed(2)}</div>
              </div>
            </div>

            {/* Listado de Actividad */}
            <div className="bg-slate-900/50 border border-white/5 rounded-[4rem] p-10 shadow-2xl relative">
              <div className="flex items-center justify-between mb-12">
                 <h3 className="font-black text-white uppercase text-sm tracking-[0.6em] flex items-center gap-4">
                  <Filter size={20} className="text-blue-500"/> Auditoría de Caja
                 </h3>
                 <div className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">{new Date().toLocaleDateString()}</div>
              </div>
              
              <div className="space-y-4">
                {cashFlow.length === 0 ? (
                  <div className="text-center py-24 opacity-10 grayscale">
                    <History size={80} className="mx-auto"/>
                    <p className="mt-4 font-black uppercase text-sm tracking-[0.4em]">Esperando actividad...</p>
                  </div>
                ) : (
                  cashFlow.map(c => (
                    <div key={c.id} className="flex justify-between items-center py-8 border-b border-white/5 last:border-0 hover:bg-white/[0.03] px-10 rounded-[2.5rem] transition-all group">
                      <div className="flex items-center gap-8">
                        <div className={`w-4 h-4 rounded-full shadow-2xl ${c.type === 'income' ? 'bg-blue-500 shadow-blue-500/40' : 'bg-red-500 shadow-red-500/40'} group-hover:scale-150 transition-transform`}></div>
                        <div>
                          <div className="font-black text-slate-100 text-xl uppercase tracking-tighter leading-none group-hover:text-blue-400 transition-colors">{c.description}</div>
                          <div className="text-[10px] text-slate-600 font-black uppercase mt-2 tracking-widest flex items-center gap-2">
                             <TagIcon size={12}/> {c.category} <span className="opacity-20">•</span> {c.date}
                          </div>
                        </div>
                      </div>
                      <span className={`font-black text-3xl tracking-tighter ${c.type === 'income' ? 'text-blue-400' : 'text-red-500'}`}>
                        {c.type === 'income' ? '+' : '-'}${c.amount.toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          
          {/* Formulario Lateral */}
          <div className="w-full lg:w-[420px] bg-slate-900 border border-white/5 rounded-[4rem] p-10 h-fit shadow-2xl shrink-0 sticky top-0 border-t-blue-600">
            <h3 className="font-black text-white mb-10 text-center uppercase tracking-[0.4em] text-[10px] italic">Ajuste Manual de Balance</h3>
            <div className="space-y-8">
              <div className="flex gap-4 h-20">
                <select 
                  className="bg-slate-950 border border-white/10 rounded-[1.8rem] text-[10px] font-black uppercase text-white p-5 w-[45%] outline-none focus:ring-2 focus:ring-blue-600/50 transition-all"
                  value={newMove.type} 
                  onChange={e => setNewMove({...newMove, type: e.target.value})}
                >
                  <option value="income">Entrada (+)</option>
                  <option value="expense">Salida (-)</option>
                </select>
                <input 
                  className="bg-slate-950 border border-white/10 rounded-[1.8rem] text-3xl font-black text-white p-5 w-[55%] outline-none focus:ring-2 focus:ring-blue-600/50 shadow-inner" 
                  placeholder="0.00" 
                  type="number" 
                  value={newMove.amount} 
                  onChange={e => setNewMove({...newMove, amount: e.target.value})}
                />
              </div>
              <div className="bg-slate-950 border border-white/10 rounded-[2.5rem] p-8 shadow-inner">
                <label className="text-[9px] font-black text-slate-800 uppercase tracking-widest block mb-4 ml-1 italic">Concepto / Referencia</label>
                <textarea 
                  className="w-full bg-transparent text-white text-base font-bold outline-none min-h-[140px] resize-none placeholder:text-slate-900" 
                  placeholder="Escribe el motivo del movimiento..." 
                  value={newMove.desc} 
                  onChange={e => setNewMove({...newMove, desc: e.target.value})}
                />
              </div>
              <button 
                onClick={handleAddTransaction} 
                className="w-full bg-white hover:bg-blue-600 hover:text-white text-slate-950 font-black py-7 rounded-[2.5rem] transition-all shadow-xl uppercase text-[10px] tracking-[0.5em] active:scale-95 italic"
              >
                Aplicar en Balance
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 20px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3b82f6; }
      `}</style>
    </div>
  );
}