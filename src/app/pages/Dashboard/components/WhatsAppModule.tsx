import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { QRCodeSVG } from 'qrcode.react';
import EmojiPicker, { Theme } from 'emoji-picker-react';
import { 
  Search, PlusCircle, Loader2, ArrowLeft, MoreVertical, Send, 
  Paperclip, Smile, X, Image as ImageIcon, Sticker, Cloud, 
  Phone, Archive, Settings, User, CheckCheck, Edit2, Trash2, 
  Mic, Music, BarChart2, MessageCircle, Menu, Video,
  FileText, FileSpreadsheet, File as FileIcon, FileBadge,
  Headphones, Download, ExternalLink, ChevronUp, Info,
  Image as ImageIcon2, Film, FileAudio, File, Star,
  Calendar, Clock, AtSign, Hash, Shield, Globe,
  ChevronDown, ChevronLeft, ChevronRight
} from 'lucide-react';

const SOCKET_URL = "http://localhost:3001";
let socket: Socket; 

export function WhatsAppModule() {
  // --- ESTADOS DE DATOS ---
  const [whatsappConnected, setWhatsappConnected] = useState(false);
  const [qrCode, setQrCode] = useState(""); 
  const [loadingMessage, setLoadingMessage] = useState("Iniciando conexión...");
  const [chats, setChats] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]); 
  const [savedStickers, setSavedStickers] = useState<string[]>([]);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [contactInfo, setContactInfo] = useState<any>(null);
  
  // --- ESTADOS DE UI ---
  const [inputText, setInputText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewArchived, setViewArchived] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showStickerLibrary, setShowStickerLibrary] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [editingMsg, setEditingMsg] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [showFilePreview, setShowFilePreview] = useState(false);
  const [mediaFilter, setMediaFilter] = useState<string>('all'); // all, images, videos, audios, docs
  
  // --- ESTADOS DE CARGA ---
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingContact, setLoadingContact] = useState(false);
  
  // --- REFS Y CONFIG ---
  const messagesCache = useRef<{ [key: string]: any[] }>({});
  const hasMoreCache = useRef<{ [key: string]: boolean }>({});
  const contactInfoCache = useRef<{ [key: string]: any }>({});
  const selectedChatRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [wallpaper, setWallpaper] = useState("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png");

  useEffect(() => { 
    selectedChatRef.current = selectedChat; 
    if (selectedChat) {
      loadContactInfo(selectedChat.id);
    }
  }, [selectedChat]);

  // Scroll automático
  useEffect(() => { 
    if (messagesEndRef.current && !loadingMore && !loadingHistory) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" }); 
    }
  }, [messages.length, loadingMore, loadingHistory]);

  // -------------------------------------------------------------------------
  // 🔌 LÓGICA DE SOCKETS
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!socket) {
      console.log("🔌 Creando nueva conexión socket...");
      socket = io(SOCKET_URL, { 
        transports: ['websocket'], 
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000
      });
    }

    const onConnect = () => {
      console.log("✅ Socket conectado exitosamente");
      setLoadingMessage("Conectado al servidor...");
    };

    const onConnectError = (error: any) => {
      console.error("❌ Error de conexión:", error);
      setLoadingMessage("Error de conexión");
    };

    const onQr = (qr: string) => { 
      console.log("📱 QR recibido");
      setQrCode(qr); 
      setWhatsappConnected(false); 
      setLoadingMessage("Escanea el QR con WhatsApp"); 
    };

    const onStatus = (msg: string) => { 
      console.log("📢 Status:", msg);
      setLoadingMessage(msg); 
      setQrCode(""); 
    };

    const onAllChats = (data: any[]) => { 
      console.log("💬 Chats recibidos:", data?.length);
      setChats(data || []); 
      setWhatsappConnected(true); 
      setLoadingMessage(""); 
    };

    const onStickers = (stickers: string[]) => {
      console.log("🎨 Stickers recibidos:", stickers?.length);
      setSavedStickers(stickers || []);
    };

    const onContactInfo = (data: any) => {
      console.log("👤 Información de contacto recibida:", data);
      if (data.chatId === selectedChatRef.current?.id) {
        setContactInfo(data.info);
        contactInfoCache.current[data.chatId] = data.info;
        setLoadingContact(false);
      }
    };

    const onChatHistory = (data: any) => {
      console.log("📜 HISTORIAL RECIBIDO:", data);
      
      if (data.messages && Array.isArray(data.messages)) {
        messagesCache.current[data.chatId] = data.messages;
        hasMoreCache.current[data.chatId] = data.hasMore === true;
        
        if (selectedChatRef.current?.id === data.chatId) {
          console.log("✅ Actualizando mensajes en UI:", data.messages.length);
          console.log("📊 ¿Hay más mensajes?", data.hasMore);
          setMessages(data.messages);
          setHasMoreMessages(data.hasMore === true);
          setLoadingHistory(false);
        }
      } else {
        console.warn("⚠️ Datos de historial inválidos:", data);
        setLoadingHistory(false);
      }
    };

    const onMoreChatHistory = (data: any) => {
      console.log("📜 MÁS MENSAJES RECIBIDOS:", data);
      
      if (data.messages && Array.isArray(data.messages) && data.messages.length > 0) {
        const currentMsgs = messagesCache.current[data.chatId] || [];
        
        const newMessages = data.messages.filter(
          (newMsg: any) => !currentMsgs.some((existing: any) => existing.id === newMsg.id)
        );
        
        console.log("Mensajes nuevos sin duplicados:", newMessages.length);
        console.log("📊 ¿Hay más mensajes después de estos?", data.hasMore);
        
        const merged = [...newMessages, ...currentMsgs];
        messagesCache.current[data.chatId] = merged;
        hasMoreCache.current[data.chatId] = data.hasMore === true;

        if (selectedChatRef.current && data.chatId === selectedChatRef.current.id) {
          const container = chatContainerRef.current;
          const oldHeight = container?.scrollHeight || 0;
          const oldScrollTop = container?.scrollTop || 0;
          
          setMessages(merged);
          setHasMoreMessages(data.hasMore === true);
          
          setTimeout(() => {
            if (container) {
              const newHeight = container.scrollHeight;
              const newMessagesHeight = newHeight - oldHeight;
              container.scrollTop = oldScrollTop + newMessagesHeight;
            }
            setLoadingMore(false);
          }, 10);
        }
      } else {
        console.log("No hay más mensajes, ocultando botón");
        setHasMoreMessages(false);
        setLoadingMore(false);
      }
    };

    const onNewMsg = (data: any) => {
      console.log("📨 NUEVO MENSAJE RECIBIDO:", data);
      
      const newMsg = { ...data.msg, id: data.msg.id || data.msg._id || `msg_${Date.now()}` };
      
      const current = messagesCache.current[data.chatId] || [];
      
      const tempIndex = current.findIndex((m: any) => m.isTemp === true && m.tempId === data.tempId);
      let updated;
      
      if (tempIndex !== -1) {
        console.log("Reemplazando mensaje temporal en índice:", tempIndex);
        updated = [...current];
        updated[tempIndex] = { ...newMsg, isTemp: false };
      } else {
        if (!current.some((m: any) => m.id === newMsg.id)) {
          updated = [...current, newMsg];
        } else {
          updated = current;
        }
      }
      
      messagesCache.current[data.chatId] = updated;
      
      if (selectedChatRef.current?.id === data.chatId) {
        console.log("Actualizando UI con nuevo mensaje");
        setMessages(updated);
      }

      setChats(prev => prev.map(chat => {
        if (chat.id === data.chatId) {
          let lastMsgText = '';
          if (newMsg.text) lastMsgText = newMsg.text;
          else if (newMsg.type === 'image') lastMsgText = '📷 Imagen';
          else if (newMsg.type === 'video') lastMsgText = '🎥 Video';
          else if (newMsg.type === 'audio') lastMsgText = '🎵 Audio';
          else if (newMsg.type === 'sticker') lastMsgText = '🎨 Sticker';
          else if (newMsg.type === 'document') lastMsgText = '📄 Documento';
          else lastMsgText = '💬 Mensaje';
          
          return { 
            ...chat, 
            lastMsg: lastMsgText,
            time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) 
          };
        }
        return chat;
      }));
    };

    const onMessageDeleted = (data: any) => {
      console.log("🗑️ Mensaje eliminado:", data);
      const current = messagesCache.current[data.chatId] || [];
      const updated = current.filter((m: any) => m.id !== data.messageId && m._id !== data.messageId);
      messagesCache.current[data.chatId] = updated;
      
      if (selectedChatRef.current?.id === data.chatId) {
        setMessages(updated);
      }
    };

    const onMessageEdited = (data: any) => {
      console.log("✏️ Mensaje editado:", data);
      const current = messagesCache.current[data.chatId] || [];
      const updated = current.map((m: any) => 
        (m.id === data.messageId || m._id === data.messageId) ? { ...m, text: data.newText } : m
      );
      messagesCache.current[data.chatId] = updated;
      
      if (selectedChatRef.current?.id === data.chatId) {
        setMessages(updated);
      }
    };

    const onMessageAck = (data: any) => {
      console.log("✅ Mensaje entregado:", data);
      const current = messagesCache.current[data.chatId] || [];
      const updated = current.map((m: any) => 
        (m.id === data.messageId || m.tempId === data.tempId) ? { ...m, ack: data.ack, isTemp: false } : m
      );
      messagesCache.current[data.chatId] = updated;
      
      if (selectedChatRef.current?.id === data.chatId) {
        setMessages(updated);
      }
    };

    socket.on('connect', onConnect);
    socket.on('connect_error', onConnectError);
    socket.on('qr', onQr);
    socket.on('status', onStatus);
    socket.on('all_chats', onAllChats);
    socket.on('sticker_library', onStickers);
    socket.on('contact_info', onContactInfo);
    socket.on('chat_history', onChatHistory);
    socket.on('more_chat_history', onMoreChatHistory);
    socket.on('new_message', onNewMsg);
    socket.on('message_deleted', onMessageDeleted);
    socket.on('message_edited', onMessageEdited);
    socket.on('message_ack', onMessageAck);

    return () => {
      socket.off('connect', onConnect);
      socket.off('connect_error', onConnectError);
      socket.off('qr', onQr);
      socket.off('status', onStatus);
      socket.off('all_chats', onAllChats);
      socket.off('sticker_library', onStickers);
      socket.off('contact_info', onContactInfo);
      socket.off('chat_history', onChatHistory);
      socket.off('more_chat_history', onMoreChatHistory);
      socket.off('new_message', onNewMsg);
      socket.off('message_deleted', onMessageDeleted);
      socket.off('message_edited', onMessageEdited);
      socket.off('message_ack', onMessageAck);
    };
  }, []);

  // -------------------------------------------------------------------------
  // 🎮 FUNCIONES PARA CARGAR INFORMACIÓN
  // -------------------------------------------------------------------------
  const loadContactInfo = (chatId: string) => {
    if (contactInfoCache.current[chatId]) {
      setContactInfo(contactInfoCache.current[chatId]);
      return;
    }
    
    setLoadingContact(true);
    socket?.emit('get_contact_info', { chatId });
  };

  // -------------------------------------------------------------------------
  // 🎮 FUNCIONES PARA FILTRAR MEDIOS
  // -------------------------------------------------------------------------
  const getContactMedia = () => {
    if (!messagesCache.current[selectedChat?.id]) return {
      images: [],
      videos: [],
      audios: [],
      documents: [],
      all: []
    };
    
    const allMessages = messagesCache.current[selectedChat.id];
    
    return {
      images: allMessages.filter(m => m.type === 'image' && m.media),
      videos: allMessages.filter(m => m.type === 'video' && m.media),
      audios: allMessages.filter(m => m.type === 'audio' && m.media),
      documents: allMessages.filter(m => (m.type === 'document' || m.type === 'other') && m.media),
      all: allMessages.filter(m => m.media && m.type !== 'sticker')
    };
  };

  // -------------------------------------------------------------------------
  // 🎮 FUNCIONES PARA DETECTAR TIPO DE ARCHIVO
  // -------------------------------------------------------------------------
  const getFileIcon = (fileName: string, mimeType?: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    
    if (mimeType?.startsWith('image/')) return <ImageIcon size={24} className="text-purple-400" />;
    if (mimeType?.startsWith('video/')) return <Video size={24} className="text-red-400" />;
    if (mimeType?.startsWith('audio/')) return <Music size={24} className="text-green-400" />;
    
    switch(ext) {
      case 'pdf': return <FileBadge size={24} className="text-red-500" />;
      case 'doc':
      case 'docx': return <FileText size={24} className="text-blue-400" />;
      case 'xls':
      case 'xlsx': return <FileSpreadsheet size={24} className="text-green-500" />;
      case 'ppt':
      case 'pptx': return <FileIcon size={24} className="text-orange-500" />;
      case 'txt': return <FileText size={24} className="text-gray-400" />;
      case 'zip':
      case 'rar':
      case '7z': return <FileIcon size={24} className="text-yellow-500" />;
      default: return <FileIcon size={24} className="text-slate-400" />;
    }
  };

  // -------------------------------------------------------------------------
  // 🎮 HANDLERS
  // -------------------------------------------------------------------------
  const handleSelectChat = (chat: any) => {
    console.log("📱 Seleccionando chat:", chat.id, chat.name);
    setSelectedChat(chat);
    setShowContactInfo(false);
    setMobileMenuOpen(false);
    setShowAttachMenu(false); 
    setShowEmojiPicker(false); 
    setShowStickerLibrary(false);
    setEditingMsg(null);
    setInputText("");
    
    if (messagesCache.current[chat.id] && messagesCache.current[chat.id].length > 0) {
      console.log("📜 Usando caché:", messagesCache.current[chat.id].length, "mensajes");
      console.log("📊 ¿Hay más mensajes en caché?", hasMoreCache.current[chat.id]);
      setMessages(messagesCache.current[chat.id]);
      setHasMoreMessages(hasMoreCache.current[chat.id] !== false);
      setLoadingHistory(false);
    } else {
      console.log("📜 Solicitando historial para:", chat.id);
      setMessages([]);
      setHasMoreMessages(true);
      setLoadingHistory(true);
      
      socket?.emit('fetch_chat_history', chat.id);
    }
  };

  const handleLoadMore = () => {
    if (messages.length > 0 && selectedChat && !loadingMore && hasMoreMessages) {
      console.log("📜 Cargando más mensajes ANTERIORES...");
      console.log("Mensajes actuales:", messages.length);
      console.log("hasMoreMessages:", hasMoreMessages);
      
      setLoadingMore(true);
      const oldestMsg = messages[0];
      console.log("Mensaje más antiguo:", oldestMsg);
      
      socket?.emit('fetch_more_messages', { 
        chatId: selectedChat.id, 
        lastMsgId: oldestMsg.serializedId || oldestMsg.id || oldestMsg._id 
      });
    }
  };

  const handleSendMessage = () => {
    if (!inputText.trim() || !selectedChat) return;
    
    console.log("📤 Enviando mensaje:", inputText);
    
    if (editingMsg) {
      socket?.emit('edit_message', { 
        chatId: selectedChat.id, 
        messageId: editingMsg.id || editingMsg._id,
        serializedId: editingMsg.serializedId, 
        newText: inputText 
      });
      setEditingMsg(null);
    } else {
      const tempId = "temp_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
      const tempMsg = { 
        id: tempId, 
        tempId: tempId,
        serializedId: "",
        text: inputText, 
        fromMe: true, 
        time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}), 
        ack: 0, 
        isTemp: true, 
        type: 'chat' 
      };
      
      setMessages(prev => [...prev, tempMsg]);
      
      const currentCache = messagesCache.current[selectedChat.id] || [];
      messagesCache.current[selectedChat.id] = [...currentCache, tempMsg];
      
      socket?.emit('send_message', { 
        chatId: selectedChat.id, 
        text: inputText,
        tempId: tempId
      });
    }
    
    setInputText(""); 
    setShowEmojiPicker(false);
  };

  const handleFileUpload = (type: string) => {
    if (!selectedChat) return;
    
    const input = document.createElement('input');
    input.type = 'file';
    
    switch(type) {
      case 'image':
        input.accept = "image/*";
        break;
      case 'video':
        input.accept = "video/*";
        break;
      case 'audio':
        input.accept = "audio/*";
        break;
      case 'document':
        input.accept = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.7z";
        break;
      case 'sticker':
        input.accept = "image/*";
        break;
    }
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        processFile(file, type);
      }
    };
    
    input.click();
  };

  const processFile = (file: File, type: string) => {
    console.log("📁 Procesando archivo:", file.name, type);
    
    const reader = new FileReader();
    const tempId = "temp_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
    
    reader.onload = (evt) => {
      const base64Data = evt.target?.result;
      
      let fileType = 'document';
      if (file.type.startsWith('image/')) fileType = 'image';
      else if (file.type.startsWith('video/')) fileType = 'video';
      else if (file.type.startsWith('audio/')) fileType = 'audio';
      
      if (type === 'sticker') fileType = 'sticker';
      
      const tempMsg = {
        id: tempId,
        tempId: tempId,
        fromMe: true,
        time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}),
        ack: 0,
        isTemp: true,
        type: fileType,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        uploading: true,
        caption: inputText || undefined
      };
      
      if (type === 'sticker' && base64Data) {
        tempMsg.media = base64Data as string;
      }
      
      setMessages(prev => [...prev, tempMsg]);
      
      socket?.emit('send_media', { 
        chatId: selectedChat.id, 
        fileData: base64Data, 
        fileName: file.name,
        fileType: file.type,
        caption: inputText,
        isSticker: type === 'sticker',
        tempId: tempId
      });
      
      setShowAttachMenu(false);
      setInputText("");
    };
    
    reader.readAsDataURL(file);
  };

  const handleSaveSticker = (media: string) => { 
    console.log("💾 Guardando sticker...");
    socket?.emit('save_sticker_to_server', { media }); 
    alert("✅ Sticker guardado en la nube"); 
  };
  
  const handleSendSavedSticker = (mediaData: string) => {
    if(!selectedChat) return;
    
    const tempId = "temp_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
    const tempMsg = {
      id: tempId,
      tempId: tempId,
      fromMe: true,
      time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}),
      ack: 0,
      isTemp: true,
      type: 'sticker',
      media: mediaData,
      uploading: true
    };
    
    setMessages(prev => [...prev, tempMsg]);
    
    socket?.emit('send_media', { 
      chatId: selectedChat.id, 
      fileData: mediaData, 
      fileName: 'sticker.webp', 
      caption: '', 
      isSticker: true,
      tempId: tempId
    });
    
    setShowAttachMenu(false); 
    setShowStickerLibrary(false);
  };

  const handleSendContact = () => { 
    const number = prompt("Número de teléfono (ej: 5215512345678):"); 
    if(number && selectedChat) { 
      socket?.emit('send_contact', { 
        chatId: selectedChat.id, 
        contactNumber: number 
      }); 
      setShowAttachMenu(false); 
    } 
  };

  const handleDelete = (msg: any) => {
    if(selectedChat && confirm("¿Eliminar este mensaje?")) { 
      socket?.emit('delete_message', { 
        chatId: selectedChat.id, 
        messageId: msg.id || msg._id,
        serializedId: msg.serializedId 
      }); 
    } 
  };

  const filteredChats = (chats || []).filter(chat => {
    const match = (chat.name || "").toLowerCase().includes(searchTerm.toLowerCase());
    const archive = viewArchived ? chat.isArchived : !chat.isArchived;
    return match && archive;
  });

  const handleNewChat = () => {
    if (searchTerm && !isNaN(Number(searchTerm))) {
      const tempId = `521${searchTerm}@c.us`;
      const tempChat = { 
        id: tempId, 
        name: searchTerm, 
        lastMsg: '', 
        time: '', 
        unread: 0, 
        avatar: '', 
        isArchived: false, 
        isGroup: false 
      };
      if (!chats.find(c => c.id === tempId)) {
        setChats(prev => [tempChat, ...prev]);
      }
      handleSelectChat(tempChat);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Desconocido';
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const contactMedia = getContactMedia();

  return (
    <div className="flex h-full w-full overflow-hidden bg-slate-950 font-sans">
      {/* Botón menú móvil */}
      <button 
        onClick={() => setMobileMenuOpen(true)} 
        className="md:hidden fixed top-4 left-4 z-30 p-2 bg-slate-900 rounded-lg border border-slate-800 shadow-lg"
      >
        <Menu size={20} />
      </button>

      {/* PANEL IZQUIERDO: CHATS */}
      <div className={`fixed md:static inset-y-0 left-0 z-40 flex flex-col bg-slate-900 border-r border-slate-800 w-full md:w-[350px] shrink-0 transform transition-transform duration-200 ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <div className="h-16 border-b border-slate-800 flex items-center px-4 justify-between shrink-0">
          <h2 className="font-bold text-lg text-white flex items-center gap-2">
            {viewArchived ? "Archivados" : "WhatsApp Pro"}
          </h2>
          <div className="flex gap-1">
            <button 
              onClick={() => setViewArchived(!viewArchived)} 
              className={`p-2 rounded-lg ${viewArchived ? 'bg-green-600 text-white' : 'hover:bg-slate-800 text-slate-400'}`}
              title={viewArchived ? "Ver chats" : "Ver archivados"}
            >
              <Archive size={18}/>
            </button>
            <button 
              onClick={() => setShowSettings(true)} 
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400"
              title="Configuración"
            >
              <Settings size={18}/>
            </button>
            <button 
              onClick={() => setMobileMenuOpen(false)} 
              className="md:hidden p-2 rounded-lg hover:bg-slate-800 text-slate-400"
            >
              <X size={18}/>
            </button>
          </div>
        </div>
        
        <div className="p-3">
          <div className="bg-slate-800 border border-slate-700 rounded-lg flex items-center px-3 py-2">
            <Search size={16} className="text-slate-400"/>
            <input 
              className="bg-transparent ml-2 outline-none text-sm text-white w-full" 
              placeholder="Buscar chat o número..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
            />
            {searchTerm && !filteredChats.length && (
              <button onClick={handleNewChat} className="text-blue-400" title="Nuevo chat">
                <PlusCircle size={18}/>
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          {!whatsappConnected ? (
            <div className="text-center mt-10 p-4">
              {qrCode ? (
                <div className="bg-white p-2 inline-block rounded-lg">
                  <QRCodeSVG value={qrCode} size={160}/>
                </div>
              ) : (
                <Loader2 className="animate-spin inline text-blue-500" size={32}/>
              )}
              <p className="text-xs text-slate-400 mt-4">{loadingMessage}</p>
            </div>
          ) : filteredChats.length === 0 ? (
            <div className="text-center mt-10 text-slate-500 text-sm">
              {viewArchived ? "No hay chats archivados" : "No hay chats disponibles"}
            </div>
          ) : (
            filteredChats.map(chat => (
              <div 
                key={chat.id} 
                onClick={() => handleSelectChat(chat)} 
                className={`p-3 mb-1 rounded-xl cursor-pointer flex items-center gap-3 transition-all ${
                  selectedChat?.id === chat.id ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center font-bold text-white text-lg shrink-0 overflow-hidden">
                  {chat.avatar ? (
                    <img src={chat.avatar} className="w-full h-full rounded-full object-cover"/>
                  ) : (
                    (chat.name || "U")[0].toUpperCase()
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-white truncate">{chat.name}</span>
                    <span className="text-[10px] text-slate-400">{chat.time}</span>
                  </div>
                  <p className="text-xs text-slate-400 truncate flex items-center gap-1">
                    {chat.isGroup && <User size={10} />}
                    {chat.lastMsg}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* PANEL DERECHO: CONVERSACIÓN */}
      <div className={`flex-1 flex flex-col relative ${!selectedChat ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
        {selectedChat ? (
          <>
            {/* Header del chat con botón de información */}
            <div className="h-16 bg-slate-900/50 backdrop-blur-md border-b border-slate-800 flex items-center px-4 gap-3 z-10 shrink-0">
              <button onClick={() => setSelectedChat(null)} className="md:hidden text-white">
                <ArrowLeft/>
              </button>
              <div 
                className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center font-bold text-white overflow-hidden cursor-pointer"
                onClick={() => setShowContactInfo(!showContactInfo)}
              >
                {selectedChat.avatar ? (
                  <img src={selectedChat.avatar} className="w-full h-full object-cover"/>
                ) : (
                  selectedChat.name[0].toUpperCase()
                )}
              </div>
              <div 
                className="flex-1 min-w-0 cursor-pointer"
                onClick={() => setShowContactInfo(!showContactInfo)}
              >
                <span className="font-bold text-white block truncate">{selectedChat.name}</span>
                {selectedChat.isGroup && (
                  <span className="text-[10px] text-blue-400 font-bold uppercase">Grupo</span>
                )}
              </div>
              <button 
                onClick={() => setShowContactInfo(!showContactInfo)}
                className={`p-2 rounded-full transition-colors ${showContactInfo ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                title="Información del contacto"
              >
                <Info size={20}/>
              </button>
              <MoreVertical className="text-slate-400"/>
            </div>

            {/* Panel de información del contacto */}
            {showContactInfo && (
              <div className="absolute right-0 top-16 bottom-0 w-80 bg-slate-900 border-l border-slate-800 z-20 overflow-y-auto custom-scrollbar animate-in slide-in-from-right">
                <div className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-white">Información</h3>
                    <button 
                      onClick={() => setShowContactInfo(false)}
                      className="p-1 hover:bg-slate-800 rounded-lg text-slate-400"
                    >
                      <X size={18}/>
                    </button>
                  </div>

                  {/* Avatar y nombre */}
                  <div className="flex flex-col items-center mb-6">
                    <div className="w-24 h-24 bg-slate-700 rounded-full flex items-center justify-center font-bold text-white text-3xl mb-3 overflow-hidden">
                      {selectedChat.avatar ? (
                        <img src={selectedChat.avatar} className="w-full h-full object-cover"/>
                      ) : (
                        selectedChat.name[0].toUpperCase()
                      )}
                    </div>
                    <h4 className="font-bold text-white text-lg">{selectedChat.name}</h4>
                    {selectedChat.isGroup ? (
                      <span className="text-xs bg-blue-600/20 text-blue-400 px-2 py-1 rounded-full mt-1">Grupo</span>
                    ) : (
                      <span className="text-xs bg-green-600/20 text-green-400 px-2 py-1 rounded-full mt-1">Contacto</span>
                    )}
                  </div>

                  {/* Información de contacto */}
                  {contactInfo && !selectedChat.isGroup && (
                    <div className="space-y-3 mb-6">
                      <div className="bg-slate-800 rounded-lg p-3">
                        <div className="flex items-center gap-3 text-sm">
                          <Phone size={16} className="text-blue-400"/>
                          <span className="text-slate-300">{contactInfo.phone || 'No disponible'}</span>
                        </div>
                      </div>
                      <div className="bg-slate-800 rounded-lg p-3">
                        <div className="flex items-center gap-3 text-sm">
                          <AtSign size={16} className="text-purple-400"/>
                          <span className="text-slate-300">{contactInfo.pushname || 'No disponible'}</span>
                        </div>
                      </div>
                      <div className="bg-slate-800 rounded-lg p-3">
                        <div className="flex items-center gap-3 text-sm">
                          <Shield size={16} className="text-green-400"/>
                          <span className="text-slate-300">
                            {contactInfo.isBusiness ? 'Cuenta de negocio' : 'Cuenta personal'}
                          </span>
                        </div>
                      </div>
                      {contactInfo.business && (
                        <div className="bg-slate-800 rounded-lg p-3">
                          <div className="flex items-center gap-3 text-sm">
                            <Globe size={16} className="text-yellow-400"/>
                            <span className="text-slate-300">{contactInfo.business}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Estadísticas del chat */}
                  <div className="mb-6">
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Estadísticas</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-slate-800 rounded-lg p-3 text-center">
                        <div className="text-xl font-bold text-white">{messages.length}</div>
                        <div className="text-xs text-slate-400">Mensajes</div>
                      </div>
                      <div className="bg-slate-800 rounded-lg p-3 text-center">
                        <div className="text-xl font-bold text-white">
                          {contactMedia.images.length + contactMedia.videos.length + contactMedia.audios.length + contactMedia.documents.length}
                        </div>
                        <div className="text-xs text-slate-400">Archivos</div>
                      </div>
                    </div>
                  </div>

                  {/* Filtros de medios */}
                  <div className="mb-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Multimedia</h4>
                    <div className="flex gap-1 overflow-x-auto pb-2">
                      <button
                        onClick={() => setMediaFilter('all')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                          mediaFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        Todos ({contactMedia.all.length})
                      </button>
                      <button
                        onClick={() => setMediaFilter('images')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
                          mediaFilter === 'images' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        <ImageIcon2 size={12}/> Imágenes ({contactMedia.images.length})
                      </button>
                      <button
                        onClick={() => setMediaFilter('videos')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
                          mediaFilter === 'videos' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        <Film size={12}/> Videos ({contactMedia.videos.length})
                      </button>
                      <button
                        onClick={() => setMediaFilter('audios')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
                          mediaFilter === 'audios' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        <FileAudio size={12}/> Audios ({contactMedia.audios.length})
                      </button>
                      <button
                        onClick={() => setMediaFilter('documents')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
                          mediaFilter === 'documents' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        <File size={12}/> Docs ({contactMedia.documents.length})
                      </button>
                    </div>
                  </div>

                  {/* Grid de medios filtrados */}
                  <div className="grid grid-cols-3 gap-2">
                    {mediaFilter === 'all' && contactMedia.all.map((msg, idx) => (
                      <div 
                        key={idx}
                        className="aspect-square bg-slate-800 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => {
                          setSelectedFile({ url: msg.media, type: msg.type, name: msg.fileName || 'archivo' });
                          setShowFilePreview(true);
                        }}
                      >
                        {msg.type === 'image' && (
                          <img src={msg.media} className="w-full h-full object-cover"/>
                        )}
                        {msg.type === 'video' && (
                          <div className="relative w-full h-full">
                            <video src={msg.media} className="w-full h-full object-cover"/>
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                              <Film size={24} className="text-white"/>
                            </div>
                          </div>
                        )}
                        {msg.type === 'audio' && (
                          <div className="w-full h-full flex items-center justify-center bg-slate-700">
                            <Headphones size={24} className="text-green-400"/>
                          </div>
                        )}
                        {msg.type === 'document' && (
                          <div className="w-full h-full flex items-center justify-center bg-slate-700">
                            {getFileIcon(msg.fileName || 'documento.pdf', msg.mimeType)}
                          </div>
                        )}
                      </div>
                    ))}

                    {mediaFilter === 'images' && contactMedia.images.map((msg, idx) => (
                      <div 
                        key={idx}
                        className="aspect-square bg-slate-800 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => {
                          setSelectedFile({ url: msg.media, type: 'image', name: msg.fileName || 'imagen.jpg' });
                          setShowFilePreview(true);
                        }}
                      >
                        <img src={msg.media} className="w-full h-full object-cover"/>
                      </div>
                    ))}

                    {mediaFilter === 'videos' && contactMedia.videos.map((msg, idx) => (
                      <div 
                        key={idx}
                        className="aspect-square bg-slate-800 rounded-lg overflow-hidden cursor-pointer relative group"
                        onClick={() => {
                          setSelectedFile({ url: msg.media, type: 'video', name: msg.fileName || 'video.mp4' });
                          setShowFilePreview(true);
                        }}
                      >
                        <video src={msg.media} className="w-full h-full object-cover"/>
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Film size={24} className="text-white"/>
                        </div>
                      </div>
                    ))}

                    {mediaFilter === 'audios' && contactMedia.audios.map((msg, idx) => (
                      <div 
                        key={idx}
                        className="aspect-square bg-slate-800 rounded-lg overflow-hidden cursor-pointer flex flex-col items-center justify-center p-2 hover:bg-slate-700 transition-colors"
                        onClick={() => {
                          setSelectedFile({ url: msg.media, type: 'audio', name: msg.fileName || 'audio.mp3' });
                          setShowFilePreview(true);
                        }}
                      >
                        <Headphones size={32} className="text-green-400 mb-1"/>
                        <p className="text-xs text-slate-300 truncate w-full text-center">{msg.fileName || 'Audio'}</p>
                      </div>
                    ))}

                    {mediaFilter === 'documents' && contactMedia.documents.map((msg, idx) => (
                      <div 
                        key={idx}
                        className="aspect-square bg-slate-800 rounded-lg overflow-hidden cursor-pointer flex flex-col items-center justify-center p-2 hover:bg-slate-700 transition-colors"
                        onClick={() => {
                          window.open(msg.media, '_blank');
                        }}
                      >
                        {getFileIcon(msg.fileName || 'documento.pdf', msg.mimeType)}
                        <p className="text-xs text-slate-300 truncate w-full text-center mt-1">{msg.fileName || 'Documento'}</p>
                      </div>
                    ))}

                    {((mediaFilter === 'all' && contactMedia.all.length === 0) ||
                      (mediaFilter === 'images' && contactMedia.images.length === 0) ||
                      (mediaFilter === 'videos' && contactMedia.videos.length === 0) ||
                      (mediaFilter === 'audios' && contactMedia.audios.length === 0) ||
                      (mediaFilter === 'documents' && contactMedia.documents.length === 0)) && (
                      <div className="col-span-3 text-center text-slate-500 py-8">
                        No hay {mediaFilter === 'all' ? 'archivos' : 
                               mediaFilter === 'images' ? 'imágenes' :
                               mediaFilter === 'videos' ? 'videos' :
                               mediaFilter === 'audios' ? 'audios' : 'documentos'} 
                        en este chat
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Área de mensajes */}
            <div 
              ref={chatContainerRef} 
              className={`flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar relative ${
                showContactInfo ? 'mr-80' : ''
              }`}
              style={{ 
                backgroundImage: `linear-gradient(rgba(15,23,42,0.9), rgba(15,23,42,0.9)), url(${wallpaper})`, 
                backgroundSize: 'cover' 
              }}
            >
              {/* Botón para cargar mensajes ANTERIORES - AHORA EN LA PARTE SUPERIOR Y MÁS VISIBLE */}
              {hasMoreMessages && messages.length > 0 && (
                <div className="sticky top-2 z-20 flex justify-center mb-4">
                  <button 
                    onClick={handleLoadMore} 
                    disabled={loadingMore}
                    className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-8 py-3 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-900/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-blue-400 animate-pulse"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="animate-spin" size={18}/>
                        Cargando mensajes antiguos...
                      </>
                    ) : (
                      <>
                        <ChevronUp size={18} />
                        <span className="mr-1">📜</span>
                        VER MENSAJES ANTERIORES
                      </>
                    )}
                  </button>
                </div>
              )}
              
              {loadingHistory && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 z-30">
                  <div className="text-center bg-slate-900 p-6 rounded-2xl shadow-2xl border border-slate-800">
                    <Loader2 className="animate-spin text-blue-500 mx-auto" size={48}/>
                    <p className="text-sm text-slate-400 mt-4 font-medium">Cargando historial...</p>
                  </div>
                </div>
              )}
              
              {messages.length === 0 && !loadingHistory && (
                <div className="flex flex-col items-center justify-center h-full text-slate-500">
                  <MessageCircle size={64} className="opacity-20 mb-4"/>
                  <p className="text-lg font-medium text-slate-400">No hay mensajes</p>
                  <p className="text-sm opacity-50">Envía el primer mensaje</p>
                </div>
              )}
              
              {messages.map((msg, i) => (
                <div key={msg.id || i} className={`flex ${msg.fromMe ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-1`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl shadow-sm text-sm relative group ${
                    msg.fromMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-slate-800 text-slate-100 rounded-tl-none'
                  } ${msg.uploading ? 'opacity-70' : ''}`}>
                    {/* Autor en grupos */}
                    {!msg.fromMe && selectedChat.isGroup && msg.author && (
                      <div 
                        onClick={() => handleJumpToPrivate(msg.author, msg.authorName)} 
                        className="text-[10px] font-bold text-orange-400 mb-1 cursor-pointer hover:underline flex items-center gap-1 w-fit"
                      >
                        {msg.authorName || "Usuario"} 
                        <ArrowLeft size={8} className="rotate-180"/>
                      </div>
                    )}
                    
                    {/* IMAGEN */}
                    {msg.type === 'image' && msg.media && (
                      <div className="mb-2 rounded-lg overflow-hidden border border-white/10">
                        <img 
                          src={msg.media} 
                          className="w-full h-auto max-h-80 object-contain cursor-pointer hover:opacity-90 transition-opacity"
                          onClick={() => {
                            setSelectedFile({ url: msg.media, type: 'image', name: msg.fileName || 'imagen.jpg' });
                            setShowFilePreview(true);
                          }}
                          alt="imagen"
                        />
                        {msg.caption && <p className="p-2 text-sm">{msg.caption}</p>}
                      </div>
                    )}
                    
                    {/* VIDEO */}
                    {msg.type === 'video' && msg.media && (
                      <div className="mb-2 rounded-lg overflow-hidden border border-white/10">
                        <video 
                          src={msg.media} 
                          controls 
                          className="w-full h-auto max-h-80"
                          preload="metadata"
                        >
                          Tu navegador no soporta el elemento de video.
                        </video>
                        {msg.caption && <p className="p-2 text-sm">{msg.caption}</p>}
                      </div>
                    )}
                    
                    {/* AUDIO */}
                    {msg.type === 'audio' && msg.media && (
                      <div className="mb-2 p-3 bg-slate-700/50 rounded-lg">
                        <div className="flex items-center gap-3 mb-2">
                          <Headphones size={20} className="text-green-400" />
                          <span className="text-xs font-medium truncate flex-1">{msg.fileName || 'Audio'}</span>
                        </div>
                        <audio 
                          src={msg.media} 
                          controls 
                          className="w-full h-8"
                          preload="metadata"
                        />
                        {msg.caption && <p className="mt-2 text-sm">{msg.caption}</p>}
                      </div>
                    )}
                    
                    {/* STICKER */}
                    {msg.type === 'sticker' && msg.media && (
                      <div className="relative group/sticker mb-1 flex justify-center">
                        <img 
                          src={msg.media} 
                          className="w-40 h-40 object-contain hover:scale-105 transition-transform"
                          style={{ imageRendering: 'pixelated' }}
                          alt="sticker"
                        />
                        {!msg.fromMe && (
                          <button 
                            onClick={() => handleSaveSticker(msg.media)} 
                            className="absolute bottom-1 right-1 p-1.5 bg-black/60 rounded-full opacity-0 group-hover/sticker:opacity-100 text-yellow-400 transition-opacity hover:bg-black/80"
                            title="Guardar sticker"
                          >
                            <Cloud size={14}/>
                          </button>
                        )}
                      </div>
                    )}
                    
                    {/* DOCUMENTOS */}
                    {(msg.type === 'document' || msg.type === 'other') && msg.media && (
                      <div className="mb-2 p-3 bg-slate-700/50 rounded-lg border border-slate-600">
                        <div className="flex items-start gap-3">
                          <div className="shrink-0">
                            {getFileIcon(msg.fileName || 'documento.pdf', msg.mimeType)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate" title={msg.fileName}>
                              {msg.fileName || 'Documento'}
                            </p>
                            {msg.fileSize && (
                              <p className="text-xs text-slate-400 mt-0.5">
                                {formatFileSize(msg.fileSize)}
                              </p>
                            )}
                            <div className="flex gap-2 mt-2">
                              <button
                                onClick={() => window.open(msg.media, '_blank')}
                                className="text-xs bg-slate-600 hover:bg-slate-500 px-2 py-1 rounded flex items-center gap-1"
                              >
                                <ExternalLink size={12} />
                                Ver
                              </button>
                              <button
                                onClick={() => {
                                  const link = document.createElement('a');
                                  link.href = msg.media;
                                  link.download = msg.fileName || 'documento';
                                  link.click();
                                }}
                                className="text-xs bg-blue-600 hover:bg-blue-500 px-2 py-1 rounded flex items-center gap-1"
                              >
                                <Download size={12} />
                                Descargar
                              </button>
                            </div>
                          </div>
                        </div>
                        {msg.caption && <p className="mt-2 text-sm border-t border-slate-600 pt-2">{msg.caption}</p>}
                      </div>
                    )}
                    
                    {/* TEXTO */}
                    {msg.type === 'chat' && msg.text && (
                      <p className="whitespace-pre-wrap leading-relaxed break-words">{msg.text}</p>
                    )}
                    
                    {/* Indicador de subida */}
                    {msg.uploading && (
                      <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                        <Loader2 className="animate-spin text-white" size={24}/>
                      </div>
                    )}
                    
                    {/* Time y estado */}
                    <div className="flex justify-end items-center gap-1 mt-1 opacity-50 text-[10px]">
                      {msg.time} 
                      {msg.fromMe && !msg.isTemp && (
                        <CheckCheck size={12} className={msg.ack === 3 ? "text-cyan-300" : ""}/>
                      )}
                      {msg.isTemp && !msg.uploading && <Loader2 size={10} className="animate-spin ml-1"/>}
                    </div>

                    {/* Botones de acción */}
                    {msg.fromMe && !msg.isTemp && (
                      <div className="absolute -top-3 right-0 hidden group-hover:flex bg-slate-900 border border-slate-700 rounded-lg p-1 gap-1 shadow-xl z-10">
                        {msg.type === 'chat' && (
                          <button 
                            onClick={() => { 
                              setEditingMsg(msg); 
                              setInputText(msg.text); 
                            }} 
                            className="p-1 hover:bg-slate-800 rounded text-blue-400"
                            title="Editar"
                          >
                            <Edit2 size={12}/>
                          </button>
                        )}
                        <button 
                          onClick={() => handleDelete(msg)} 
                          className="p-1 hover:bg-slate-800 rounded text-red-400"
                          title="Eliminar"
                        >
                          <Trash2 size={12}/>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef}/>
            </div>

            {/* INPUT AREA - se ajusta cuando el panel de info está abierto */}
            <div className={`p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2 relative shrink-0 ${
              showContactInfo ? 'md:mr-80' : ''
            }`}>
              {/* Emoji Picker */}
              {showEmojiPicker && (
                <div className="absolute bottom-20 left-0 z-50 shadow-2xl rounded-xl overflow-hidden">
                  <EmojiPicker 
                    theme={Theme.DARK} 
                    onEmojiClick={(e) => setInputText(p => p + e.emoji)}
                    width={300}
                    height={400}
                  />
                </div>
              )}
              
              {/* Menú de adjuntos */}
              {showAttachMenu && (
                <div className="absolute bottom-20 left-4 bg-slate-800 p-2 rounded-xl border border-slate-700 shadow-2xl z-50 animate-in slide-in-from-bottom-2 min-w-[250px]">
                  {showStickerLibrary ? (
                    <div className="max-h-96 overflow-y-auto">
                      <div className="flex justify-between items-center p-2 border-b border-slate-700 mb-2">
                        <span className="text-sm font-bold text-yellow-400">Mis Stickers</span>
                        <button 
                          onClick={() => setShowStickerLibrary(false)} 
                          className="text-xs text-blue-400 hover:underline"
                        >
                          Volver
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2 p-2">
                        {savedStickers.length === 0 ? (
                          <div className="col-span-3 text-center text-xs text-slate-500 p-4">
                            No hay stickers guardados<br/>
                            Guarda stickers con el icono ☁️
                          </div>
                        ) : (
                          savedStickers.map((s, i) => (
                            <img 
                              key={i} 
                              src={s} 
                              className="w-20 h-20 object-contain cursor-pointer hover:scale-110 transition-transform bg-slate-700/30 rounded-lg p-1 border border-slate-600" 
                              onClick={() => handleSendSavedSticker(s)}
                              alt="sticker"
                            />
                          ))
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400 px-2 py-1 font-bold">ENVIAR ARCHIVO</p>
                      
                      <button 
                        onClick={() => handleFileUpload('image')}
                        className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded-lg cursor-pointer text-sm w-full text-left transition-colors"
                      >
                        <ImageIcon size={18} className="text-purple-400"/> 
                        <span className="flex-1">Imagen</span>
                      </button>
                      
                      <button 
                        onClick={() => handleFileUpload('video')}
                        className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded-lg cursor-pointer text-sm w-full text-left transition-colors"
                      >
                        <Video size={18} className="text-red-400"/> 
                        <span className="flex-1">Video</span>
                      </button>
                      
                      <button 
                        onClick={() => handleFileUpload('audio')}
                        className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded-lg cursor-pointer text-sm w-full text-left transition-colors"
                      >
                        <Mic size={18} className="text-green-400"/> 
                        <span className="flex-1">Audio</span>
                      </button>
                      
                      <button 
                        onClick={() => handleFileUpload('document')}
                        className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded-lg cursor-pointer text-sm w-full text-left transition-colors"
                      >
                        <FileText size={18} className="text-blue-400"/> 
                        <span className="flex-1">Documento</span>
                      </button>
                      
                      <div className="border-t border-slate-700 my-1"></div>
                      
                      <button 
                        onClick={() => handleFileUpload('sticker')}
                        className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded-lg cursor-pointer text-sm w-full text-left transition-colors"
                      >
                        <Sticker size={18} className="text-green-400"/> 
                        <span className="flex-1">Crear Sticker</span>
                      </button>
                      
                      <button 
                        onClick={() => setShowStickerLibrary(true)} 
                        className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded-lg text-sm w-full text-left transition-colors"
                      >
                        <Cloud size={18} className="text-yellow-400"/> 
                        <span className="flex-1">Mis Stickers</span>
                      </button>
                      
                      <button 
                        onClick={handleSendContact} 
                        className="flex items-center gap-3 p-2 hover:bg-slate-700 rounded-lg text-sm w-full text-left transition-colors"
                      >
                        <Phone size={18} className="text-blue-400"/> 
                        <span className="flex-1">Contacto</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
              
              <button 
                onClick={() => {
                  setShowEmojiPicker(!showEmojiPicker);
                  setShowAttachMenu(false);
                  setShowStickerLibrary(false);
                }} 
                className={`p-2 rounded-full transition-colors ${
                  showEmojiPicker ? 'text-yellow-400 bg-slate-800' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Smile size={20}/>
              </button>
              
              <button 
                onClick={() => {
                  setShowAttachMenu(!showAttachMenu);
                  setShowEmojiPicker(false);
                  setShowStickerLibrary(false);
                }} 
                className={`p-2 rounded-full transition-colors ${
                  showAttachMenu ? 'text-blue-400 bg-slate-800' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Paperclip size={20}/>
              </button>
              
              <div className="flex-1 relative">
                {editingMsg && (
                  <div className="absolute -top-8 left-0 bg-blue-600 text-white text-[10px] px-3 py-1 rounded-t-lg flex items-center gap-2 font-bold z-10">
                    EDITANDO
                    <X 
                      size={12} 
                      className="cursor-pointer hover:bg-blue-700 rounded" 
                      onClick={() => {
                        setEditingMsg(null);
                        setInputText("");
                      }}
                    />
                  </div>
                )}
                <input 
                  className="w-full bg-slate-800 text-white rounded-full px-4 py-2.5 outline-none border border-slate-700 focus:border-blue-500 text-sm placeholder-slate-500" 
                  placeholder={editingMsg ? "Editar mensaje..." : "Escribe un mensaje..."} 
                  value={inputText} 
                  onChange={e => setInputText(e.target.value)} 
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                />
              </div>
              
              <button 
                onClick={handleSendMessage} 
                className="bg-blue-600 text-white p-2.5 rounded-full hover:bg-blue-500 shadow-lg active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
                disabled={!inputText.trim() && !editingMsg}
              >
                <Send size={20}/>
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center text-slate-600 select-none">
            <MessageCircle size={80} className="opacity-10 mb-4"/>
            <h3 className="text-lg font-bold text-slate-400">WhatsApp Central</h3>
            <p className="text-sm opacity-50">Selecciona un chat de la lista izquierda</p>
          </div>
        )}
      </div>
      
      {/* MODAL PREVISUALIZACIÓN DE ARCHIVO */}
      {showFilePreview && selectedFile && (
        <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4" onClick={() => setShowFilePreview(false)}>
          <div className="relative max-w-4xl max-h-full" onClick={e => e.stopPropagation()}>
            <button 
              onClick={() => setShowFilePreview(false)}
              className="absolute -top-10 right-0 text-white hover:text-slate-300 p-2"
            >
              <X size={24}/>
            </button>
            {selectedFile.type === 'image' ? (
              <img src={selectedFile.url} className="max-w-full max-h-[90vh] object-contain" alt="preview"/>
            ) : selectedFile.type === 'video' ? (
              <video src={selectedFile.url} controls className="max-w-full max-h-[90vh]" autoPlay/>
            ) : selectedFile.type === 'audio' ? (
              <div className="bg-slate-900 p-8 rounded-2xl">
                <Headphones size={64} className="text-green-400 mx-auto mb-4"/>
                <p className="text-white text-center mb-4">{selectedFile.name}</p>
                <audio src={selectedFile.url} controls className="w-full"/>
              </div>
            ) : (
              <iframe src={selectedFile.url} className="w-full h-[90vh] bg-white rounded-lg"/>
            )}
          </div>
        </div>
      )}
      
      {/* MODAL AJUSTES */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-xl text-white">Ajustes</h3>
              <X 
                className="text-slate-500 cursor-pointer hover:text-white transition-colors" 
                onClick={() => setShowSettings(false)}
              />
            </div>
            
            <label className="text-[10px] font-bold text-slate-500 uppercase mb-2 block">
              Fondo de pantalla (URL)
            </label>
            <input 
              className="w-full bg-slate-800 border border-slate-700 p-3 rounded-xl text-white outline-none focus:border-blue-500 mb-6" 
              value={wallpaper} 
              onChange={e => setWallpaper(e.target.value)}
              placeholder="https://ejemplo.com/fondo.jpg"
            />
            
            <button 
              onClick={() => setShowSettings(false)} 
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition-colors"
            >
              Guardar cambios
            </button>
          </div>
        </div>
      )}
    </div>
  );
}