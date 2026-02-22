import React from 'react';
import { useNavigate } from 'react-router-dom'; // ✅ Importamos para navegar
import { Package, MessageCircle, LogOut, X } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  onLogout: () => void;
  isMobile: boolean;
}

export function Sidebar({ 
  activeTab, 
  setActiveTab, 
  mobileMenuOpen, 
  setMobileMenuOpen, 
  onLogout,
  isMobile 
}: SidebarProps) {
  
  const navigate = useNavigate(); // ✅ Inicializamos el navegador

  // Manejo de navegación interna de pestañas
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (isMobile) {
      setMobileMenuOpen(false);
    }
  };

  // ✅ NUEVA FUNCIÓN PARA SALIR TOTALMENTE
  const handleFullLogout = () => {
    onLogout();       // Limpia el AuthContext y el Token
    navigate('/login'); // 🚀 Manda al usuario al Login manualmente
  };

  return (
    <>
      {/* 1. OVERLAY (Solo Móvil) */}
      <div 
        className={`
          fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[60] transition-opacity duration-300
          ${mobileMenuOpen && isMobile ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
          md:hidden
        `}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* 2. ASIDE CONTAINER */}
      <aside className={`
        fixed inset-y-0 left-0 z-[70] w-72 bg-slate-900 border-r border-white/5 
        transform transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
        md:static md:translate-x-0 md:w-24 md:flex md:flex-col md:items-center 
        py-8 shrink-0 shadow-2xl
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        
        {/* LOGO AREA */}
        <div className="px-8 md:px-0 mb-12 flex justify-between items-center w-full md:justify-center">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
            <div className="relative w-12 h-12 bg-slate-950 rounded-2xl flex items-center justify-center font-black text-blue-500 border border-white/10 text-xl shadow-inner">
              O
            </div>
          </div>
          
          <button onClick={() => setMobileMenuOpen(false)} className="md:hidden p-2 text-slate-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>
        
        {/* NAVEGACIÓN PRINCIPAL */}
        <nav className="flex-1 space-y-2 px-4 md:px-3 w-full">
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] mb-6 md:hidden px-4">Sistemas</p>
          
          <SidebarItem 
            icon={<Package size={22}/>} 
            label="Inventario" 
            active={activeTab === 'inventory'} 
            onClick={() => handleTabChange('inventory')}
          />
          
          {!isMobile && (
            <SidebarItem 
              icon={<MessageCircle size={22}/>} 
              label="WhatsApp" 
              active={activeTab === 'whatsapp'} 
              onClick={() => handleTabChange('whatsapp')}
            />
          )}
        </nav>
        
        {/* FOOTER: BOTÓN DE SALIDA CORREGIDO */}
        <div className="px-4 md:px-3 w-full mt-auto pt-6 border-t border-white/5">
          <button 
            onClick={handleFullLogout} // ✅ Ejecuta la limpieza y la redirección
            className="w-full group p-4 md:p-3 text-slate-500 hover:text-red-400 hover:bg-red-500/5 rounded-2xl transition-all duration-200 flex items-center gap-4 md:justify-center"
          >
            <LogOut size={22} className="group-hover:-translate-x-1 transition-transform"/>
            <span className="md:hidden font-black text-xs uppercase tracking-widest">Salir</span>
          </button>
        </div>
      </aside>
    </>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`
        w-full p-4 md:p-3 rounded-2xl flex items-center md:justify-center gap-4 transition-all duration-300 group
        ${active 
          ? 'bg-blue-600 text-white shadow-[0_10px_20px_-5px_rgba(37,99,235,0.4)]' 
          : 'text-slate-500 hover:bg-white/5 hover:text-slate-200'}
      `}
    >
      <div className={`${active ? 'scale-110' : 'group-hover:scale-110'} transition-transform duration-300`}>
        {icon}
      </div>
      <span className={`md:hidden font-black text-xs uppercase tracking-wide ${active ? 'opacity-100' : 'opacity-60'}`}>
        {label}
      </span>
    </button>
  );
}