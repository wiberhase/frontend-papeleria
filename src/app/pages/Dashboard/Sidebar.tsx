import { Package, MessageCircle, LogOut, X } from 'lucide-react';

export function Sidebar({ activeTab, setActiveTab, mobileMenuOpen, setMobileMenuOpen, onLogout }) {
  return (
    <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 transform transition-transform duration-200 md:translate-x-0 md:static md:w-20 md:flex md:flex-col md:items-center py-4 shrink-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="px-4 md:px-0 mb-6 flex justify-between w-full">
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg">P</div>
        <button onClick={() => setMobileMenuOpen(false)} className="md:hidden"><X /></button>
      </div>
      
      <nav className="flex-1 space-y-4 px-2 w-full">
        <button 
          onClick={() => setActiveTab('inventory')} 
          className={`w-full p-3 rounded-lg flex items-center md:justify-center gap-3 transition-all ${activeTab === 'inventory' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-slate-400 hover:bg-slate-800'}`}
        >
          <Package size={24}/>
          <span className="md:hidden font-medium">POS</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('whatsapp')} 
          className={`w-full p-3 rounded-lg flex items-center md:justify-center gap-3 transition-all ${activeTab === 'whatsapp' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-slate-400 hover:bg-slate-800'}`}
        >
          <MessageCircle size={24}/>
          <span className="md:hidden font-medium">WhatsApp</span>
        </button>
      </nav>
      
      <button onClick={onLogout} className="mt-auto p-3 text-red-400 hover:bg-slate-800 rounded-lg md:mx-2">
        <LogOut size={24}/>
      </button>
    </aside>
  );
}