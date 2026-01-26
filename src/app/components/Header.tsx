import { Search, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/contexts/AuthContext';
import logoOrozco from '../../assets/logo.png';

export function Header() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <header className="bg-[#171a21] text-white border-b border-[#2a3f5f]">
      {/* Top bar con gradiente tipo Steam */}
      <div className="h-1 bg-gradient-to-r from-[#1b2838] via-[#66c0f4] to-[#1b2838]" />
      
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-transparent rounded flex items-center justify-center">
  <img src={logoOrozco} 
       alt="Logo Orozco Print & Net"  
       className="h-12 w-auto object-contain" />
</div>
            <span className="text-xl font-semibold">Papelería Orozco</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex space-x-8">
            <Link
              to="/"
              className="text-gray-300 hover:text-white transition-colors duration-200"
            >
              Tu Tienda
            </Link>
            <Link
              to="/"
              className="text-gray-300 hover:text-white transition-colors duration-200"
            >
              Recomendaciones
            </Link>
            <Link
              to="/"
              className="text-gray-300 hover:text-white transition-colors duration-200"
            >
              Categorías
            </Link>
            <Link
              to="/"
              className="text-gray-300 hover:text-white transition-colors duration-200"
            >
              Ofertas
            </Link>
            <Link
              to="/"
              className="text-gray-300 hover:text-white transition-colors duration-200"
            >
              Servicios
            </Link>
          </nav>

          {/* Search and Login */}
          <div className="flex items-center space-x-4">
            {/* Search Bar */}
            <div className="flex items-center bg-[#1b2838] rounded overflow-hidden">
              <input
                type="text"
                placeholder="Buscar..."
                className="bg-transparent px-4 py-2 text-white placeholder-gray-500 focus:outline-none w-64"
              />
              <button className="bg-[#66c0f4] px-4 py-2 hover:bg-[#5ab3e8] transition-colors">
                <Search className="w-5 h-5 text-[#171a21]" />
              </button>
            </div>

            {/* Login Button */}
            {!isAuthenticated && (
              <button
                onClick={() => navigate('/login')}
                className="flex items-center space-x-2 bg-[#1b2838] px-4 py-2 rounded hover:bg-[#2a3f5f] transition-colors"
              >
                <User className="w-5 h-5" />
                <span>Login Dueños</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
