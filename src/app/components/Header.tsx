import { Search, User, Menu, X, Facebook, Instagram, Phone, QrCode } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/app/contexts/AuthContext';
import logoOrozco from '../../assets/logos.png';
import { useState } from 'react';

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-[#171a21] text-white border-b border-[#2a3f5f] sticky top-0 z-50">
      <div className="h-1 bg-gradient-to-r from-[#1b2838] via-[#66c0f4] to-[#1b2838]" />
      
      <div className="container mx-auto px-3 sm:px-4">
        <div className="flex items-center justify-between h-14 sm:h-16">
          
          {/* Logo y Botón Mobile */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-gray-300 hover:text-white p-2"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            
            <div className="relative group" onClick={() => navigate('/')}>
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur opacity-60" />
              <img 
                src={logoOrozco} 
                className="relative h-10 sm:h-12 md:h-16 w-auto object-contain cursor-pointer"
                alt="Logo"
              />
            </div>
          </div>

          {/* Navegación Desktop */}
          <nav className="hidden md:flex space-x-6 lg:space-x-8">
            <Link to="/recomendaciones" className={`transition-colors px-2 py-1 ${isActive('/recomendaciones') ? 'text-white border-b-2 border-[#66c0f4]' : 'text-gray-300 hover:text-white'}`}>Recomendaciones</Link>
            <Link to="/categorias" className={`transition-colors px-2 py-1 ${isActive('/categorias') ? 'text-white border-b-2 border-[#66c0f4]' : 'text-gray-300 hover:text-white'}`}>Categorías</Link>
            <Link to="/ofertas" className={`transition-colors px-2 py-1 ${isActive('/ofertas') ? 'text-white border-b-2 border-[#66c0f4]' : 'text-gray-300 hover:text-white'}`}>Ofertas</Link>
            <Link to="/servicios" className={`transition-colors px-2 py-1 ${isActive('/servicios') ? 'text-white border-b-2 border-[#66c0f4]' : 'text-gray-300 hover:text-white'}`}>Servicios</Link>
            <Link to="/builder" className={`transition-colors px-2 py-1 ${isActive('/builder') ? 'text-white border-b-2 border-[#66c0f4]' : 'text-gray-300 hover:text-white'}`}>Kit Builder</Link>
          </nav>

          {/* Lado Derecho: Búsqueda, Login y Redes */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            <div className="hidden md:flex items-center bg-[#1b2838] rounded overflow-hidden min-w-[150px] lg:w-48">
              <input type="text" placeholder="Buscar..." className="bg-transparent px-3 py-1.5 text-sm focus:outline-none w-full" />
              <button className="bg-[#66c0f4] px-2 py-2 hover:bg-[#5ab3e8] transition-colors">
                <Search className="w-4 h-4 text-[#171a21]" />
              </button>
            </div>

            {!isAuthenticated && (
              <button onClick={() => navigate('/login')} className="flex items-center space-x-2 bg-[#1b2838] px-3 py-1.5 rounded hover:bg-[#2a3f5f] text-sm">
                <User className="w-4 h-4" />
                <span className="hidden lg:inline">Login</span>
              </button>
            )}

            {/* --- REDES SOCIALES DINÁMICAS (DESKTOP) --- */}
            <div className="hidden lg:flex items-center space-x-3 border-l border-[#2a3f5f] pl-4">
              <Link to="/social-qr/facebook" title="QR Facebook" className="text-gray-400 hover:text-[#1877F2] transition-colors">
                <Facebook size={18} />
              </Link>
              <Link to="/social-qr/instagram" title="QR Instagram" className="text-gray-400 hover:text-[#E4405F] transition-colors">
                <Instagram size={18} />
              </Link>
              <Link to="/social-qr/whatsapp" title="QR WhatsApp" className="text-gray-400 hover:text-[#25D366] transition-colors">
                <Phone size={18} />
              </Link>
            </div>
          </div> 
        </div>

        {/* Menú Móvil */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#171a21] border-t border-[#2a3f5f] pb-4">
            <nav className="flex flex-col py-2">
              <Link to="/recomendaciones" className="px-4 py-3 text-gray-300 hover:bg-[#2a3f5f]" onClick={() => setMobileMenuOpen(false)}>Recomendaciones</Link>
              <Link to="/categorias" className="px-4 py-3 text-gray-300 hover:bg-[#2a3f5f]" onClick={() => setMobileMenuOpen(false)}>Categorías</Link>
              <Link to="/ofertas" className="px-4 py-3 text-gray-300 hover:bg-[#2a3f5f]" onClick={() => setMobileMenuOpen(false)}>Ofertas</Link>
              <Link to="/servicios" className="px-4 py-3 text-gray-300 hover:bg-[#2a3f5f]" onClick={() => setMobileMenuOpen(false)}>Servicios</Link>
              
              <div className="flex justify-center space-x-8 py-4 border-t border-[#2a3f5f] mt-2 bg-[#1b2838]">
                <Link to="/social-qr/facebook" onClick={() => setMobileMenuOpen(false)} className="text-gray-400 hover:text-[#66c0f4]"><Facebook size={24} /></Link>
                <Link to="/social-qr/instagram" onClick={() => setMobileMenuOpen(false)} className="text-gray-400 hover:text-[#d62976]"><Instagram size={24} /></Link>
                <Link to="/social-qr/whatsapp" onClick={() => setMobileMenuOpen(false)} className="text-gray-400 hover:text-[#25D366]"><Phone size={24} /></Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}