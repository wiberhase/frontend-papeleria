import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/contexts/AuthContext';
import axios from 'axios';
import { io } from 'socket.io-client';
import { QRCodeSVG } from 'qrcode.react';
import EmojiPicker, { Theme } from 'emoji-picker-react';
import {
  Package, LogOut, X, MessageCircle, CheckCheck, Loader2, 
  Send, Paperclip, MoreVertical, Search, Trash2, Edit2, Settings, ArrowLeft, 
  Smile, Archive, PlusCircle, Image as ImageIcon, Menu, User, 
  BarChart2, Video, Mic, Music, File, Sticker, Phone, Cloud, Star,
  ShoppingCart, DollarSign, ClipboardList, Wallet, Package2
} from 'lucide-react';

const SOCKET_URL = "http://localhost:3001";
const API_URL = "http://127.0.0.1:8000/api";

let socket;

export function Dashboard() {
  const navigate = useNavigate();
  const { logout, isAuthenticated, token } = useAuth();
  
  // UI General
  const [activeTab, setActiveTab] = useState('whatsapp');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null); // null = Modo Crear, ID = Modo Editar

  // Estados Inventario
  const [inventoryView, setInventoryView] = useState('pos');
  const [prodSearch, setProdSearch] = useState(""); 
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [sales, setSales] = useState([]);
  const [cashFlow, setCashFlow] = useState([]);
  const [newProd, setNewProd] = useState({ name: '', price: '', cost: '', stock: '', category: 'General', sku: '' });
  const [newMove, setNewMove] = useState({ type: 'income', amount: '', desc: '', cat: 'Ventas' });

  // Estados WhatsApp
  const [whatsappConnected, setWhatsappConnected] = useState(false);
  const [qrCode, setQrCode] = useState(""); 
  const [loadingMessage, setLoadingMessage] = useState("Conectando...");
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]); 
  const messagesCache = useRef({});
  const [savedStickers, setSavedStickers] = useState([]);
  const [inputText, setInputText] = useState("");
  const [editingMsg, setEditingMsg] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showStickerLibrary, setShowStickerLibrary] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewArchived, setViewArchived] = useState(false); 
  const [showSettings, setShowSettings] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const selectedChatRef = useRef(null);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null); 
  const [wallpaper, setWallpaper] = useState("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png");

  useEffect(() => { selectedChatRef.current = selectedChat; }, [selectedChat]);

  // Scroll automático
  useEffect(() => { 
    if (messagesEndRef.current && !loadingMore) {
        messagesEndRef.current.scrollIntoView({ behavior: "smooth" }); 
    }
  }, [messages]);

  // --- CONEXIÓN A LARAVEL (CARGAR PRODUCTOS) ---
  useEffect(() => {
    if (activeTab === 'inventory') {
        fetchProducts();
    }
  }, [activeTab]);

const fetchProducts = async () => {
    try {
        const res = await axios.get(`${API_URL}/productos`);
        const mappedProducts = res.data.map((p) => ({
            id: p.id.toString(),
            name: p.nombre,
            price: parseFloat(p.precio_venta),
            cost: parseFloat(p.precio_compra || '0'),
            stock: p.stock,
            category: p.categoria || 'General',
            sku: p.sku || '',
            // CORRECCIÓN: Agregamos el dominio de Laravel para que se vea la foto
            imagen: p.imagen ? `http://127.0.0.1:8000${p.imagen}` : null 
        }));
        setProducts(mappedProducts);
    } catch (error) {
        console.error("Error cargando productos:", error);
    }
  };

  const startEditing = (product) => {
    setEditingId(product.id); // Activamos modo edición
    setNewProd({
        name: product.name,
        price: product.price,
        cost: product.cost,
        stock: product.stock,
        category: product.category,
        sku: product.sku || ''
    });
    setImageFile(null); // Reseteamos el archivo
  };

  const cancelEditing = () => {
    setEditingId(null);
    setNewProd({ name: '', price: '', cost: '', stock: '', category: 'General', sku: '' });
    setImageFile(null);
  }

  // --- LÓGICA WHATSAPP (SOCKETS) ---
  useEffect(() => {
    if (activeTab === 'whatsapp') {
      if (!socket || !socket.connected) {
          socket = io(SOCKET_URL, { transports: ['websocket'], reconnection: true });
      }
      
      const onConnect = () => setLoadingMessage("Autenticando...");
      const onQr = (qr) => { setQrCode(qr); setWhatsappConnected(false); setLoadingMessage("Escanea el QR"); };
      const onStatus = (msg) => { setLoadingMessage(msg); setQrCode(""); };
      const onAllChats = (data) => { setChats(data || []); setWhatsappConnected(true); setLoadingMessage(""); };
      const onStickers = (stickers) => setSavedStickers(stickers);

      const onChatHistory = (data) => {
          messagesCache.current[data.chatId] = data.messages;
          if (selectedChatRef.current && data.chatId === selectedChatRef.current.id) { 
              setMessages(data.messages); 
              setLoadingHistory(false); 
          }
      };

      const onMoreChatHistory = (data) => {
          if (data.messages.length > 0) {
              const currentMsgs = messagesCache.current[data.chatId] || [];
              const container = chatContainerRef.current;
              const prevHeight = container ? container.scrollHeight : 0;

              const merged = [...data.messages, ...currentMsgs].filter((v,i,a)=>a.findIndex(v2=>(v2.id===v.id))===i);
              messagesCache.current[data.chatId] = merged;

              if (selectedChatRef.current && data.chatId === selectedChatRef.current.id) {
                  setMessages(merged);
                  setTimeout(() => {
                      if(container) container.scrollTop = container.scrollHeight - prevHeight;
                      setLoadingMore(false);
                  }, 0);
              } else { setLoadingMore(false); }
          } else { setLoadingMore(false); }
      };

      const onNewMsg = (data) => {
          const current = messagesCache.current[data.chatId] || [];
          const tempIdx = current.findIndex(m => m.isTemp && m.text === data.msg.text);
          let updated = tempIdx !== -1 ? [...current] : [...current, data.msg];
          if(tempIdx !== -1) updated[tempIdx] = data.msg; 
          else if(current.find(m => m.id === data.msg.id)) return;
          
          messagesCache.current[data.chatId] = updated;
          if (selectedChatRef.current && data.chatId === selectedChatRef.current.id) setMessages(updated);
      };

      socket.on('connect', onConnect);
      socket.on('qr', onQr);
      socket.on('status', onStatus);
      socket.on('all_chats', onAllChats);
      socket.on('sticker_library', onStickers);
      socket.on('chat_history', onChatHistory);
      socket.on('more_chat_history', onMoreChatHistory);
      socket.on('new_message_incoming', onNewMsg);

      return () => {
         socket?.off('connect', onConnect);
         socket?.off('qr', onQr);
         socket?.off('status', onStatus);
         socket?.off('all_chats', onAllChats);
         socket?.off('sticker_library', onStickers);
         socket?.off('chat_history', onChatHistory);
         socket?.off('more_chat_history', onMoreChatHistory);
         socket?.off('new_message_incoming', onNewMsg);
      };
    }
  }, [activeTab]);

  // --- HANDLERS WHATSAPP ---
  const handleLogout = () => { socket?.disconnect(); socket = null; logout(); navigate('/'); };
  const handleSaveSticker = (mediaData) => { socket?.emit('save_sticker_to_server', mediaData); alert("Guardado ☁️"); };
  const handleSendSavedSticker = (mediaData) => { if(!selectedChat) return; socket?.emit('send_media', { chatId: selectedChat.id, fileData: mediaData, fileName: 'sticker.webp', caption: '', isSticker: true }); setShowAttachMenu(false); setShowStickerLibrary(false); };
  const filteredChats = (chats || []).filter(chat => { const match = (chat.name || "").toLowerCase().includes(searchTerm.toLowerCase()); const archive = viewArchived ? chat.isArchived : !chat.isArchived; return match && archive; });
  const handleSelectChat = (chat) => { setSelectedChat(chat); setMobileMenuOpen(false); setShowAttachMenu(false); setShowEmojiPicker(false); setShowStickerLibrary(false); if (messagesCache.current[chat.id]) { setMessages(messagesCache.current[chat.id]); setLoadingHistory(false); } else { setMessages([]); setLoadingHistory(true); socket?.emit('fetch_chat_history', chat.id); } };
  const handleLoadMore = () => { if (messages.length > 0 && selectedChat) { setLoadingMore(true); const oldestMsg = messages[0]; socket?.emit('fetch_more_messages', { chatId: selectedChat.id, lastMsgId: oldestMsg.serializedId }); } };
  const handleSendMessage = () => { if (!inputText.trim() || !selectedChat) return; if (editingMsg) { socket?.emit('edit_message', { chatId: selectedChat.id, serializedId: editingMsg.serializedId, newText: inputText }); setMessages(prev => prev.map(m => m.id === editingMsg.id ? { ...m, text: inputText } : m)); setEditingMsg(null); } else { const tempMsg = { id: "temp_" + Date.now(), serializedId: "", text: inputText, fromMe: true, time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}), ack: 0, isTemp: true, type: 'chat' }; const updated = [...messages, tempMsg]; setMessages(updated); messagesCache.current[selectedChat.id] = updated; socket?.emit('send_message', { chatId: selectedChat.id, text: inputText }); } setInputText(""); setShowEmojiPicker(false); };
  
  const handleFileUpload = (e, asSticker = false) => { 
      if (e.target.files && e.target.files[0] && selectedChat) { 
          const file = e.target.files[0]; 
          const reader = new FileReader(); 
          reader.onload = function(evt) { 
              const base64 = evt.target?.result; 
              socket?.emit('send_media', { chatId: selectedChat.id, fileData: base64, fileName: file.name, caption: inputText, isSticker: asSticker }); 
              setShowAttachMenu(false); 
              setInputText(""); 
          }; 
          reader.readAsDataURL(file); 
      } 
  };

  const handleSendContact = () => { const number = prompt("Número:"); if(number && selectedChat) { socket?.emit('send_contact', { chatId: selectedChat.id, contactNumber: number }); setShowAttachMenu(false); } }
  const handleJumpToPrivate = (authorId, authorName) => { if (!authorId) return; const existingChat = chats.find(c => c.id === authorId); if (existingChat) { handleSelectChat(existingChat); } else { const tempChat = { id: authorId, name: authorName || authorId.split('@')[0], avatar: '', lastMsg: '', time: '', unread: 0, isArchived: false, isGroup: false }; setChats(prev => [tempChat, ...prev]); handleSelectChat(tempChat); } };
  const handleNewChat = () => { if(searchTerm && !isNaN(Number(searchTerm))) { const tempId = `521${searchTerm}@c.us`; const tempChat = { id: tempId, name: searchTerm, lastMsg: '', time: '', unread: 0, avatar: '', isArchived: false, isGroup: false }; if (!chats.find(c => c.id === tempId)) setChats(prev => [tempChat, ...prev]); handleSelectChat(tempChat); socket?.emit('check_number', `521${searchTerm}`); } };
  const handleDelete = (msg) => { if(selectedChat && confirm("¿Borrar?")) { socket?.emit('delete_message', { chatId: selectedChat.id, serializedId: msg.serializedId }); setMessages(prev => prev.filter(m => m.id !== msg.id)); } };

  // --- LÓGICA INVENTARIO ---
  const getFinalPrice = (product) => (product.discount && product.discount > 0) ? product.price * (1 - product.discount / 100) : product.price;

  // 1. GUARDAR / EDITAR PRODUCTO
  const handleSaveProduct = async () => { 
    if(!newProd.name || !newProd.price) return; 
    
    try {
        const formData = new FormData();
        formData.append('nombre', newProd.name);
        formData.append('categoria', newProd.category);
        formData.append('precio_venta', newProd.price);
        formData.append('precio_compra', newProd.cost || '0');
        formData.append('stock', newProd.stock);
        if(newProd.sku) formData.append('sku', newProd.sku);
        
        if (imageFile) {
            formData.append('imagen', imageFile);
        }

       if (editingId) {
            // --- MODO EDICIÓN (SOLUCIÓN DEFINITIVA) ---
            // 1. Quitamos esta línea (ya no la necesitamos):
            // formData.append('_method', 'PUT'); 
            
            // 2. Cambiamos la URL para apuntar a la ruta especial
            await axios.post(`${API_URL}/productos/update/${editingId}`, formData);
            
            alert("Producto Actualizado Correctamente ✅");
        } else {
            // --- MODO CREACIÓN (Se queda igual) ---
            await axios.post(`${API_URL}/productos`, formData);
            alert("Producto Creado ✅");
        }
        fetchProducts(); 
        cancelEditing(); 

    } catch (error) {
        console.error("Error:", error);
        alert("Error al guardar.");
    }
  };

  // 2. BORRAR PRODUCTO
  const handleDeleteProduct = async (id) => { 
    if(confirm("¿Eliminar de la base de datos?")) {
        try {
            await axios.delete(`${API_URL}/productos/${id}`);
            setProducts(products.filter(p => p.id !== id));
        } catch (error) {
           console.error("Error borrando", error);
           setProducts(products.filter(p => p.id !== id));
        }
    } 
  };

  const addToCart = (product) => { if(product.stock <= 0) return; const existing = cart.find(c => c.product.id === product.id); if (existing) { if(existing.qty >= product.stock) { alert("Stock límite"); return; } setCart(cart.map(c => c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c)); } else { setCart([...cart, { product, qty: 1 }]); } };
  const removeFromCart = (productId) => setCart(cart.filter(item => item.product.id !== productId));
  const updateCartQty = (productId, newQty) => { if (newQty < 1) { removeFromCart(productId); return; } const prod = products.find(p => p.id === productId); if (prod && newQty > prod.stock) return; setCart(cart.map(item => item.product.id === productId ? { ...item, qty: newQty } : item)); };

  const handleCheckout = () => { const total = cart.reduce((acc, item) => acc + (getFinalPrice(item.product) * item.qty), 0); const cost = cart.reduce((acc, item) => acc + (item.product.cost * item.qty), 0); const profit = total - cost; if (total === 0) return; const updatedProducts = products.map(p => { const item = cart.find(c => c.product.id === p.id); return item ? { ...p, stock: p.stock - item.qty } : p; }); setProducts(updatedProducts); const now = new Date(); const newSale = { id: Date.now().toString(), total, cost, profit, date: now.toLocaleDateString(), time: now.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}), items: cart.reduce((a,b) => a + b.qty, 0), method: 'Efectivo' }; setSales([newSale, ...sales]); const newCashEntry = { id: 'CF-' + Date.now(), type: 'income', amount: total, description: `Venta #${newSale.id.slice(-4)}`, date: newSale.date, category: 'Venta POS' }; setCashFlow([newCashEntry, ...cashFlow]); setCart([]); alert(`✅ Venta: $${total.toFixed(2)}`); };

  const handleAddTransaction = () => { if (!newMove.amount || !newMove.desc) return; setCashFlow([{ id: Date.now().toString(), type: newMove.type, amount: Number(newMove.amount), description: newMove.desc, date: new Date().toLocaleDateString(), category: newMove.cat }, ...cashFlow]); setNewMove({ ...newMove, amount: '', desc: '' }); };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(prodSearch.toLowerCase()) || p.sku?.toLowerCase().includes(prodSearch.toLowerCase()));
  const totalIncome = cashFlow.filter(c => c.type === 'income').reduce((a,b) => a + b.amount, 0);
  const totalExpense = cashFlow.filter(c => c.type === 'expense').reduce((a,b) => a + b.amount, 0);

  if (!isAuthenticated) { navigate('/login'); return null; }

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-100 overflow-hidden font-sans">
      
      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 transform transition-transform duration-200 md:translate-x-0 md:static md:w-20 md:flex md:flex-col md:items-center py-4 shrink-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="px-4 md:px-0 mb-6 flex justify-between w-full"><div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg">P</div><button onClick={() => setMobileMenuOpen(false)} className="md:hidden"><X /></button></div>
          <nav className="flex-1 space-y-4 px-2 w-full">
             <button onClick={() => setActiveTab('inventory')} className={`w-full p-3 rounded-lg flex items-center md:justify-center gap-3 transition-all ${activeTab === 'inventory' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-slate-400 hover:bg-slate-800'}`}><Package size={24}/><span className="md:hidden font-medium">POS</span></button>
             <button onClick={() => setActiveTab('whatsapp')} className={`w-full p-3 rounded-lg flex items-center md:justify-center gap-3 transition-all ${activeTab === 'whatsapp' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-slate-400 hover:bg-slate-800'}`}><MessageCircle size={24}/><span className="md:hidden font-medium">WhatsApp</span></button>
          </nav>
          <button onClick={handleLogout} className="mt-auto p-3 text-red-400 hover:bg-slate-800 rounded-lg md:mx-2"><LogOut size={24}/></button>
      </aside>

      {/* MAIN */}
      <main className="flex-1 flex flex-col min-w-0 h-full relative bg-slate-950">
         <div className="md:hidden h-14 bg-slate-900 border-b border-slate-800 flex items-center px-4 justify-between shrink-0"><button onClick={() => setMobileMenuOpen(true)}><Menu/></button><span className="font-bold">Panel</span><div className="w-6"/></div>

         {activeTab === 'whatsapp' ? (
             /* --- INTERFAZ WHATSAPP --- */
             <div className="flex flex-1 overflow-hidden relative">
                 <div className={`flex flex-col border-r border-slate-800 bg-slate-900 z-10 h-full transition-all ${selectedChat ? 'hidden md:flex md:w-[350px] md:shrink-0' : 'flex w-full md:w-[350px] md:shrink-0'}`}>
                     <div className={`h-16 border-b border-slate-800 flex items-center px-4 justify-between shrink-0 ${viewArchived ? 'bg-green-900/10' : ''}`}>
                         <h2 className="font-bold text-lg flex items-center gap-2">{viewArchived ? "Archivados" : "Chats"}</h2>
                         <div className="flex gap-2"><button onClick={() => setViewArchived(!viewArchived)} className={`p-2 rounded-lg transition-colors ${viewArchived ? 'bg-green-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><Archive size={18}/></button><button onClick={() => setShowSettings(true)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-800"><Settings size={18}/></button></div>
                     </div>
                     <div className="p-3 shrink-0"><div className="bg-slate-800 border border-slate-700 rounded-lg flex items-center px-3 py-2"><Search size={16} className="text-slate-400 mr-2"/><input className="bg-transparent w-full text-sm text-white outline-none" placeholder="Buscar..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}/>{searchTerm && !filteredChats.length && <button onClick={handleNewChat} className="text-blue-400 ml-2"><PlusCircle size={18}/></button>}</div></div>
                     <div className="flex-1 overflow-y-auto p-2 min-h-0 custom-scrollbar">
                        {!whatsappConnected ? ( <div className="text-center mt-10 p-4">{qrCode ? <div className="bg-white p-2 inline-block rounded"><QRCodeSVG value={qrCode} size={150}/></div> : <Loader2 className="animate-spin inline text-blue-500 mb-2"/>}<p className="text-sm text-slate-400 mt-2">{loadingMessage}</p></div> ) : ( filteredChats.length === 0 ? <div className="text-center mt-10 text-slate-500 text-sm">{viewArchived ? "No hay chats archivados" : "No hay chats"}</div> : filteredChats.map(chat => ( <div key={chat.id} onClick={() => handleSelectChat(chat)} className={`p-3 mb-1 rounded-lg cursor-pointer flex items-center gap-3 ${selectedChat?.id === chat.id ? 'bg-blue-600' : 'hover:bg-slate-800'}`}> <div className="w-10 h-10 bg-slate-700 rounded-full shrink-0 overflow-hidden relative">{chat.avatar ? <img loading="lazy" src={chat.avatar} className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center font-bold">{chat.name.charAt(0)}</div>}</div> <div className="flex-1 min-w-0"><div className="flex justify-between"><span className="font-bold truncate text-sm">{chat.name}</span><span className="text-xs opacity-70">{chat.time}</span></div><p className="text-xs opacity-60 truncate flex items-center gap-1">{chat.isGroup && <User size={10} />}{chat.lastMsg}</p></div> </div> )) )}
                     </div>
                 </div>
                 <div className={`flex flex-col bg-slate-950 h-full z-20 ${selectedChat ? 'flex fixed inset-0 md:static md:flex-1 md:min-w-0' : 'hidden md:flex md:flex-1 md:items-center md:justify-center'}`}>
                     {selectedChat ? (
                         <>
                             <div className="h-16 bg-slate-900 border-b border-slate-800 flex items-center px-4 gap-3 shrink-0"><button onClick={() => setSelectedChat(null)} className="md:hidden"><ArrowLeft/></button><div className="w-9 h-9 bg-slate-700 rounded-full overflow-hidden shrink-0">{selectedChat.avatar ? <img src={selectedChat.avatar} className="w-full h-full object-cover"/> : null}</div><div className="flex-1 min-w-0"><span className="font-bold truncate block">{selectedChat.name}</span>{selectedChat.isGroup && <span className="text-xs text-slate-400">Grupo</span>}</div><MoreVertical className="text-slate-400"/></div>
                             
                             <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3 relative min-h-0 custom-scrollbar" style={{ backgroundImage: `linear-gradient(rgba(15,23,42,0.9), rgba(15,23,42,0.9)), url(${wallpaper})`, backgroundSize: 'cover' }}>
                                 {/* BOTÓN PAGINACIÓN FUNCIONAL */}
                                 {messages.length >= 50 && ( <div className="flex justify-center pb-2"><button onClick={handleLoadMore} disabled={loadingMore} className="bg-slate-800/80 backdrop-blur-md text-slate-300 px-4 py-1.5 rounded-full text-xs hover:bg-slate-700 flex items-center gap-2 border border-slate-700 transition-colors">{loadingMore ? <Loader2 className="animate-spin" size={12}/> : "Cargar mensajes anteriores"}</button></div> )}
                                 {loadingHistory && <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-50 backdrop-blur-sm"><Loader2 className="animate-spin text-blue-500 w-8 h-8"/></div>}
                                 {messages.map((msg, i) => (
                                     <div key={i} className={`flex ${msg.fromMe ? 'justify-end' : 'justify-start'}`}>
                                         <div className={`max-w-[85%] p-2 rounded-lg text-sm break-words relative group shadow-sm ${msg.fromMe ? 'bg-blue-600 rounded-tr-none' : 'bg-slate-800 rounded-tl-none'}`}>
                                             {!msg.fromMe && selectedChat.isGroup && msg.author && ( <div onClick={() => handleJumpToPrivate(msg.author, msg.authorName)} className="text-[11px] font-bold text-orange-400 mb-1 cursor-pointer hover:underline flex items-center gap-1 w-fit">{msg.authorName || "Usuario"} <ArrowLeft size={8} className="rotate-180"/></div> )}
                                             {msg.type === 'poll_creation' && msg.poll && ( <div className="bg-black/20 p-2 rounded mb-1 min-w-[200px]"><div className="flex items-center gap-2 mb-2 font-bold text-sm text-yellow-200"><BarChart2 size={16}/> {msg.poll.name}</div><ul className="space-y-1">{msg.poll.options.map((opt, idx) => (<li key={idx} className="bg-white/10 p-2 rounded text-xs border border-white/5">{opt.name}</li>))}</ul></div> )}
                                             {(msg.type === 'image') && msg.media && <div className="mb-1 rounded-lg overflow-hidden border border-white/10"><img src={msg.media} className="w-full h-auto max-h-[300px] object-cover"/></div>}
                                             {msg.type === 'video' && msg.media && <div className="mb-1 rounded-lg overflow-hidden border border-white/10"><video src={msg.media} controls className="w-full h-auto max-h-[300px]"/></div>}
                                             {msg.type === 'sticker' && msg.media && ( <div className="mb-1 relative group/sticker"><img src={msg.media} className="w-28 h-auto object-contain drop-shadow-md"/><button onClick={() => handleSaveSticker(msg.media!)} className="absolute bottom-0 right-0 bg-black/50 p-1 rounded-full text-yellow-400 opacity-0 group-hover/sticker:opacity-100 transition-opacity" title="Guardar"><Cloud size={12} fill="currentColor"/></button></div> )}
                                             {(msg.type === 'ptt' || msg.type === 'audio') && msg.media && ( <div className="flex items-center gap-2 bg-black/20 p-2 rounded mb-1 min-w-[200px]">{msg.type === 'ptt' ? <Mic className="text-green-400" size={20}/> : <Music className="text-purple-400" size={20}/>}<audio src={msg.media} controls className="h-8 w-full accent-green-500"/></div> )}
                                             {msg.text && <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>}
                                             <div className="text-[10px] opacity-70 text-right mt-1 flex justify-end gap-1 items-center">{msg.time}{msg.fromMe && <CheckCheck size={12} className={msg.ack === 3 ? "text-blue-300" : "text-white/50"}/>}</div>
                                             {msg.fromMe && ( <div className="absolute -top-3 right-0 hidden group-hover:flex bg-slate-900 border border-slate-700 rounded-lg p-1 gap-1 shadow-xl z-10"><button onClick={() => { setEditingMsg(msg); setInputText(msg.text); }} className="p-1 hover:bg-slate-800 rounded text-blue-400"><Edit2 size={12}/></button><button onClick={() => handleDelete(msg)} className="p-1 hover:bg-slate-800 rounded text-red-400"><Trash2 size={12}/></button></div> )}
                                         </div>
                                     </div>
                                 ))}
                                 <div ref={messagesEndRef}></div>
                             </div>
                             
                             <div className="p-3 bg-slate-900 shrink-0 flex gap-2 border-t border-slate-800 relative z-40">
                                 {showEmojiPicker && <div className="absolute bottom-16 left-0 shadow-2xl rounded-xl overflow-hidden z-50"><EmojiPicker theme={Theme.DARK} onEmojiClick={(e) => setInputText(prev => prev + e.emoji)} /></div>}
                                 {showAttachMenu && ( <div className="absolute bottom-16 left-12 bg-slate-800 border border-slate-700 rounded-xl p-2 shadow-2xl flex flex-col gap-2 z-50 w-56 animate-in slide-in-from-bottom-5"> {showStickerLibrary ? ( <div className="max-h-60 overflow-y-auto grid grid-cols-3 gap-2 p-1"> <div className="col-span-3 flex justify-between text-xs text-slate-400 border-b border-slate-700 pb-1 mb-1"><span>Stickers en Nube</span><button onClick={() => setShowStickerLibrary(false)}>Volver</button></div> {savedStickers.length === 0 && <span className="col-span-3 text-center text-xs p-2 text-slate-500">Guarda stickers con el icono de nube ☁️</span>} {savedStickers.map((s, i) => <img key={i} src={s} className="w-full h-auto cursor-pointer hover:scale-110 transition-transform bg-slate-700/30 rounded p-1" onClick={() => handleSendSavedSticker(s)}/>)} </div> ) : ( <> <label className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded cursor-pointer text-sm"><ImageIcon size={18} className="text-purple-400"/> Imagen <input type="file" accept="image/*" hidden onChange={(e) => handleFileUpload(e, false)} /></label> <label className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded cursor-pointer text-sm"><Sticker size={18} className="text-green-400"/> Crear Sticker <input type="file" accept="image/*" hidden onChange={(e) => handleFileUpload(e, true)} /></label> <button onClick={() => setShowStickerLibrary(true)} className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded cursor-pointer text-sm w-full text-left"><Cloud size={18} className="text-yellow-400"/> Mis Stickers</button> <button onClick={handleSendContact} className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded cursor-pointer text-sm w-full text-left"><Phone size={18} className="text-blue-400"/> Contacto</button> </> )} </div> )}
                                 <button onClick={() => {setShowEmojiPicker(!showEmojiPicker); setShowAttachMenu(false)}} className={`p-2 transition-colors ${showEmojiPicker ? 'text-yellow-400' : 'text-slate-400 hover:text-white'}`}><Smile/></button>
                                 <button onClick={() => {setShowAttachMenu(!showAttachMenu); setShowEmojiPicker(false); setShowStickerLibrary(false)}} className={`p-2 transition-colors ${showAttachMenu ? 'text-blue-400 bg-slate-800 rounded-full' : 'text-slate-400 hover:text-white'}`}><Paperclip/></button>
                                 <div className="flex-1 relative"> {editingMsg && <div className="absolute -top-6 left-0 right-0 text-xs text-blue-400 font-bold flex justify-between bg-slate-900/90 px-2 py-1 rounded"><span>Editando...</span> <button onClick={() => {setEditingMsg(null); setInputText("")}}><X size={12}/></button></div>} <input className="w-full bg-slate-800 border border-slate-700 rounded-full px-4 py-2 text-white outline-none focus:border-blue-500 transition-colors" placeholder="Escribe un mensaje..." value={inputText} onChange={e => setInputText(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMessage()}/> </div>
                                 <button onClick={handleSendMessage} className="bg-blue-600 p-2 rounded-full text-white shrink-0 hover:bg-blue-500 transition-colors shadow-lg"><Send size={18}/></button>
                             </div>
                         </>
                     ) : ( <div className="text-center text-slate-500"><MessageCircle size={64} className="mx-auto mb-4 opacity-20"/><p className="text-lg font-medium">WhatsApp Pro</p><p className="text-sm opacity-60">Selecciona un chat</p></div> )}
                 </div>
             </div>
         ) : (
             /* --- INTERFAZ INVENTARIO (MEJORADA Y DETALLADA) --- */
             <div className="flex flex-1 flex-col h-full bg-slate-950 p-6 overflow-hidden">
                 
                 {/* Navegación Inventario */}
                 <div className="flex gap-4 mb-6 border-b border-slate-800 pb-4 shrink-0 overflow-x-auto">
                     <button onClick={() => setInventoryView('pos')} className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${inventoryView === 'pos' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'}`}><ShoppingCart size={18}/> Punto de Venta</button>
                     <button onClick={() => setInventoryView('products')} className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${inventoryView === 'products' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'}`}><Package2 size={18}/> Productos</button>
                     <button onClick={() => setInventoryView('sales')} className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${inventoryView === 'sales' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'}`}><DollarSign size={18}/> Ventas</button>
                     <button onClick={() => setInventoryView('cash')} className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${inventoryView === 'cash' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'}`}><Wallet size={18}/> Corte Caja</button>
                 </div>

                 {/* VISTA 1: POS (Punto de Venta) */}
                 {inventoryView === 'pos' && (
                     <div className="flex flex-col md:flex-row flex-1 gap-6 overflow-hidden">
                         <div className="flex-1 flex flex-col overflow-hidden">
                             {/* Buscador POS */}
                             <div className="mb-4 relative">
                                 <Search className="absolute left-3 top-3 text-slate-500" size={20}/>
                                 <input className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 text-white outline-none focus:border-blue-500" placeholder="Buscar producto (nombre o SKU)..." value={prodSearch} onChange={e => setProdSearch(e.target.value)}/>
                             </div>
                             {/* Grid Productos */}
                             <div className="flex-1 overflow-y-auto grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-1 custom-scrollbar">
                                 {filteredProducts.map(p => (
                                     <div key={p.id} onClick={() => p.stock > 0 && addToCart(p)} className={`bg-slate-900 border border-slate-800 p-4 rounded-xl cursor-pointer hover:border-blue-500 transition-all flex flex-col relative group ${p.stock <= 0 ? 'opacity-50' : ''}`}>
                                         {p.stock <= 0 && <span className="absolute top-2 right-2 bg-red-500/20 text-red-400 text-xs font-bold px-2 py-1 rounded">AGOTADO</span>}
                                         {p.stock > 0 && p.stock <= 3 && <span className="absolute top-2 right-2 bg-yellow-500/20 text-yellow-400 text-xs font-bold px-2 py-1 rounded">POCO STOCK</span>}
                                         <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center mb-3 group-hover:bg-blue-900/20"><Package className="text-blue-400"/></div>
                                         <h4 className="font-bold text-white truncate w-full" title={p.name}>{p.name}</h4>
                                         <div className="flex justify-between items-center mt-2">
                                             <span className="text-green-400 font-bold">${getFinalPrice(p)}</span>
                                             <span className="text-xs text-slate-500">Stock: {p.stock}</span>
                                         </div>
                                     </div>
                                 ))}
                             </div>
                         </div>
                         {/* Carrito */}
                         <div className="w-full md:w-80 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col h-1/2 md:h-auto shrink-0 shadow-xl">
                             <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg flex items-center gap-2"><ShoppingCart className="text-blue-400"/> Carrito ({cart.length})</h3><button onClick={() => setCart([])} className="text-xs text-red-400 hover:underline">Vaciar</button></div>
                             <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                                 {cart.length === 0 ? <div className="text-center text-slate-500 py-10 opacity-50"><ShoppingCart size={40} className="mx-auto mb-2"/><p>Carrito vacío</p></div> : cart.map((item, i) => (
                                     <div key={i} className="bg-slate-800 p-3 rounded-lg flex justify-between items-center text-sm border border-slate-700">
                                         <div className="flex-1 min-w-0 mr-2"><p className="font-bold truncate">{item.product.name}</p><p className="text-xs text-slate-400">${getFinalPrice(item.product)} x {item.qty}</p></div>
                                         <div className="flex items-center gap-2">
                                             <button onClick={() => updateCartQty(item.product.id, item.qty - 1)} className="w-6 h-6 bg-slate-700 rounded hover:bg-slate-600 flex items-center justify-center">-</button>
                                             <span className="font-bold w-4 text-center">{item.qty}</span>
                                             <button onClick={() => updateCartQty(item.product.id, item.qty + 1)} disabled={item.qty >= item.product.stock} className="w-6 h-6 bg-slate-700 rounded hover:bg-slate-600 flex items-center justify-center">+</button>
                                         </div>
                                         <button onClick={() => removeFromCart(item.product.id)} className="ml-2 text-red-400"><Trash2 size={14}/></button>
                                     </div>
                                 ))}
                             </div>
                             <div className="border-t border-slate-700 pt-4 mt-2">
                                 <div className="flex justify-between text-xl font-bold mb-4"><span>Total</span><span className="text-green-400">${cart.reduce((a,b)=>a+(getFinalPrice(b.product)*b.qty),0).toFixed(2)}</span></div>
                                 <button onClick={handleCheckout} className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-bold transition-colors shadow-lg shadow-blue-600/20">Cobrar</button>
                             </div>
                         </div>
                     </div>
                 )}

                 {/* VISTA 2: PRODUCTOS */}
                 {inventoryView === 'products' && (
                     <div className="flex flex-col md:flex-row gap-6 flex-1 overflow-hidden">
                         <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-6 overflow-hidden flex flex-col">
                             <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><ClipboardList size={20}/> Inventario Actual</h3>
                             <div className="overflow-y-auto flex-1 custom-scrollbar">
                                 <table className="w-full text-sm text-left">
    <thead className="text-slate-400 border-b border-slate-700 sticky top-0 bg-slate-900">
        <tr>
            <th className="pb-3 pl-2">Img</th> {/* <--- NUEVA COLUMNA HEADER */}
            <th className="pb-3">Nombre</th>
            <th className="pb-3">Costo</th>
            <th className="pb-3">Precio</th>
            <th className="pb-3">Stock</th>
            <th className="pb-3 text-right">Acción</th>
        </tr>
    </thead>
    <tbody className="divide-y divide-slate-800">
        {products.map(p => (
            <tr key={p.id} className="hover:bg-slate-800/50">
                {/* --- NUEVA CELDA DE IMAGEN --- */}
                <td className="py-3 pl-2">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-800 border border-slate-700">
                        {p.imagen ? (
                            <img src={p.imagen} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-500">
                                <ImageIcon size={16} />
                            </div>
                        )}
                    </div>
                </td>
                
                {/* Resto de datos */}
                <td className="py-3 font-medium">{p.name}</td>
                <td className="py-3 text-slate-400">${p.cost}</td>
                <td className="py-3 text-green-400 font-bold">${p.price}</td>
                <td className="py-3">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${p.stock < 5 ? 'bg-red-500/20 text-red-400' : 'bg-slate-800 text-slate-300'}`}>
                        {p.stock}
                    </span>
                </td>
                <td className="py-3 text-right flex justify-end gap-2">
                    <button 
                        onClick={() => startEditing(p)} 
                        className="text-blue-400 hover:bg-blue-500/10 p-2 rounded transition-colors"
                        title="Editar"
                    >
                        <Edit2 size={16}/>
                    </button>

                    <button 
                        onClick={() => handleDeleteProduct(p.id)} 
                        className="text-red-400 hover:bg-red-500/10 p-2 rounded transition-colors"
                        title="Eliminar"
                    >
                        <Trash2 size={16}/>
                    </button>
                </td>
            </tr>
        ))}
    </tbody>
</table>
                             </div>
                         </div>
                         
                         <div className="w-full md:w-80 bg-slate-900 border border-slate-800 rounded-xl p-6 h-fit shrink-0">
                            {/* TÍTULO DINÁMICO */}
                            <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-blue-400">
                                {editingId ? <Edit2 size={20}/> : <PlusCircle size={20}/>} 
                                {editingId ? "Editar Producto" : "Nuevo Producto"}
                            </h3>
                            
                            <div className="space-y-3">
                                {/* Nombre */}
                                <div className="space-y-1">
                                    <label className="text-xs text-slate-400 uppercase font-bold">Nombre</label>
                                    <input className="w-full bg-slate-800 border border-slate-700 p-2 rounded text-white outline-none focus:border-blue-500" value={newProd.name} onChange={e => setNewProd({ ...newProd, name: e.target.value })} />
                                </div>

                                {/* SKU */}
                                <div className="space-y-1">
                                    <label className="text-xs text-slate-400 uppercase font-bold">SKU (Opcional)</label>
                                    <input className="w-full bg-slate-800 border border-slate-700 p-2 rounded text-white outline-none focus:border-blue-500" value={newProd.sku} onChange={e => setNewProd({ ...newProd, sku: e.target.value })} />
                                </div>

                                {/* Costo y Precio */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-xs text-slate-400 uppercase font-bold">Costo</label>
                                        <input className="w-full bg-slate-800 border border-slate-700 p-2 rounded text-white outline-none focus:border-blue-500" type="number" value={newProd.cost} onChange={e => setNewProd({ ...newProd, cost: e.target.value })} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs text-slate-400 uppercase font-bold">Precio</label>
                                        <input className="w-full bg-slate-800 border border-slate-700 p-2 rounded text-white outline-none focus:border-blue-500" type="number" value={newProd.price} onChange={e => setNewProd({ ...newProd, price: e.target.value })} />
                                    </div>
                                </div>

                                {/* Stock */}
                                <div className="space-y-1">
                                    <label className="text-xs text-slate-400 uppercase font-bold">Stock Inicial</label>
                                    <input className="w-full bg-slate-800 border border-slate-700 p-2 rounded text-white outline-none focus:border-blue-500" type="number" value={newProd.stock} onChange={e => setNewProd({ ...newProd, stock: e.target.value })} />
                                </div>

                                {/* INPUT DE IMAGEN */}
                                <div className="space-y-1">
                                    <label className="text-xs text-slate-400 uppercase font-bold">
                                        {editingId ? "Cambiar Imagen (Opcional)" : "Imagen del Producto"}
                                    </label>
                                    <label className="flex items-center justify-center w-full h-20 border-2 border-dashed border-slate-700 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-slate-800 transition-all">
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            {imageFile ? (
                                                <p className="text-sm text-green-400 font-bold truncate px-2">{imageFile.name}</p>
                                            ) : (
                                                <>
                                                    <ImageIcon className="w-6 h-6 text-slate-400 mb-1" />
                                                    <p className="text-xs text-slate-500">Click para subir foto</p>
                                                </>
                                            )}
                                        </div>
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={(e) => {
                                                if (e.target.files && e.target.files[0]) {
                                                    setImageFile(e.target.files[0]);
                                                }
                                            }}
                                        />
                                    </label>
                                </div>

                                {/* BOTONES DE ACCIÓN */}
                                <div className="flex gap-2 mt-2">
                                    {editingId && (
                                        <button 
                                            onClick={cancelEditing} 
                                            className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2 rounded"
                                        >
                                            Cancelar
                                        </button>
                                    )}
                                    <button 
                                        onClick={handleSaveProduct} 
                                        className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded shadow-lg shadow-blue-600/20"
                                    >
                                        {editingId ? "Actualizar" : "Guardar"}
                                    </button>
                                </div>
                            </div>
                        </div>
                     </div>
                 )}

                 {/* VISTA 3: HISTORIAL VENTAS */}
                 {inventoryView === 'sales' && (
                     <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-6 overflow-y-auto">
                         <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><DollarSign size={20}/> Historial de Ventas</h3>
                         {sales.length === 0 ? <p className="text-slate-500 text-center py-10">No hay ventas registradas hoy.</p> : (
                             <table className="w-full text-sm text-left">
                                 <thead className="text-slate-400 border-b border-slate-700"><tr><th className="pb-3">Hora</th><th className="pb-3">Items</th><th className="pb-3">Total</th><th className="pb-3">Ganancia</th></tr></thead>
                                 <tbody className="divide-y divide-slate-800">
                                     {sales.map(s => (
                                         <tr key={s.id} className="hover:bg-slate-800/50">
                                             <td className="py-3 text-slate-300">{s.time} <span className="text-xs text-slate-500 ml-2">{s.date}</span></td>
                                             <td className="py-3">{s.items}</td>
                                             <td className="py-3 text-green-400 font-bold">${s.total.toFixed(2)}</td>
                                             <td className="py-3 text-blue-400">+${s.profit.toFixed(2)}</td>
                                         </tr>
                                     ))}
                                 </tbody>
                             </table>
                         )}
                     </div>
                 )}

                 {/* VISTA 4: CORTE DE CAJA */}
                 {inventoryView === 'cash' && (
                     <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
                         {/* Resumen */}
                         <div className="flex-1 space-y-6">
                             <div className="grid grid-cols-3 gap-4">
                                 <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center"><div className="text-slate-400 text-xs uppercase font-bold mb-1">Ingresos</div><div className="text-2xl font-bold text-green-400">${totalIncome.toFixed(2)}</div></div>
                                 <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center"><div className="text-slate-400 text-xs uppercase font-bold mb-1">Egresos</div><div className="text-2xl font-bold text-red-400">${totalExpense.toFixed(2)}</div></div>
                                 <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center"><div className="text-slate-400 text-xs uppercase font-bold mb-1">Neto</div><div className={`text-2xl font-bold ${(totalIncome - totalExpense) >= 0 ? 'text-blue-400' : 'text-red-400'}`}>${(totalIncome - totalExpense).toFixed(2)}</div></div>
                             </div>
                             <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex-1 overflow-y-auto">
                                 <h3 className="font-bold mb-4">Movimientos</h3>
                                 {cashFlow.length === 0 ? <p className="text-center text-slate-500">Sin movimientos</p> : cashFlow.map(c => (
                                     <div key={c.id} className="flex justify-between py-2 border-b border-slate-800 last:border-0">
                                         <div><div className="font-medium">{c.description}</div><div className="text-xs text-slate-500">{c.category} • {c.date}</div></div>
                                         <div className={`font-bold ${c.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>{c.type === 'income' ? '+' : '-'}${c.amount}</div>
                                     </div>
                                 ))}
                             </div>
                         </div>
                         {/* Formulario Movimiento Manual */}
                         <div className="w-full md:w-72 bg-slate-900 border border-slate-800 rounded-xl p-5 h-fit">
                             <h3 className="font-bold mb-4">Registrar Movimiento</h3>
                             <div className="space-y-3">
                                 <div className="flex gap-2">
                                     <select className="bg-slate-800 border border-slate-700 rounded text-sm text-white p-2 w-1/3" value={newMove.type} onChange={e => setNewMove({...newMove, type: e.target.value})}><option value="income">Ingreso</option><option value="expense">Gasto</option></select>
                                     <input className="bg-slate-800 border border-slate-700 rounded text-sm text-white p-2 w-2/3" placeholder="Monto" type="number" value={newMove.amount} onChange={e => setNewMove({...newMove, amount: e.target.value})}/>
                                 </div>
                                 <input className="w-full bg-slate-800 border border-slate-700 p-2 rounded text-white text-sm" placeholder="Descripción" value={newMove.desc} onChange={e => setNewMove({...newMove, desc: e.target.value})}/>
                                 <select className="w-full bg-slate-800 border border-slate-700 p-2 rounded text-white text-sm" value={newMove.cat} onChange={e => setNewMove({...newMove, cat: e.target.value})}><option>Ventas</option><option>Servicios</option><option>Sueldos</option><option>Otros</option></select>
                                 <button onClick={handleAddTransaction} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded mt-2">Registrar</button>
                             </div>
                         </div>
                     </div>
                 )}
             </div>
         )}
         
         {showSettings && (
             <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
                 <div className="bg-slate-900 p-6 rounded-xl w-full max-w-sm border border-slate-700 shadow-2xl">
                     <div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold">Ajustes</h3><button onClick={() => setShowSettings(false)}><X/></button></div>
                     <input className="w-full bg-slate-800 border border-slate-700 p-3 rounded-lg mb-4 text-white outline-none" placeholder="URL Fondo" value={wallpaper} onChange={e => setWallpaper(e.target.value)}/>
                     <button onClick={() => setShowSettings(false)} className="w-full bg-blue-600 py-3 rounded-lg font-bold">Guardar</button>
                 </div>
             </div>
         )}
      </main>
    </div>
  );
}