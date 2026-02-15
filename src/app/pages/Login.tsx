import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/app/contexts/AuthContext';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); // Limpiamos errores viejos al intentar de nuevo
    
    const success = await login(email, password);
    
    if (success) {
      navigate('/dashboard');
    } else {
      // 1. Mostramos el error
      setError('Credenciales inválidas');

      // 2. NUEVO: Quitamos el error automáticamente después de 3 segundos
      setTimeout(() => {
        setError('');
      }, 3000);
    }
  };

  return (
    <div className="min-h-screen bg-[#1b2838] flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-gray-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Regresar a la tienda</span>
        </button>

        {/* Login Card */}
        <div className="bg-[#16202d] rounded-lg p-8 shadow-xl shadow-black/50">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-[#66c0f4] rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl font-bold text-[#171a21]">PO</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Panel de Administración
            </h1>
            <p className="text-gray-400">
              Ingresa tus credenciales para continuar
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded">
                {error}
              </div>
            )}

            {/* Email Input */}
            <div>
              <label className="block text-gray-300 mb-2 text-sm">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@papeleria.com"
                  className="w-full bg-[#1b2838] text-white pl-12 pr-4 py-3 rounded focus:outline-none focus:ring-2 focus:ring-[#66c0f4] transition-all"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-gray-300 mb-2 text-sm">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#1b2838] text-white pl-12 pr-4 py-3 rounded focus:outline-none focus:ring-2 focus:ring-[#66c0f4] transition-all"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-[#66c0f4] text-[#171a21] py-3 rounded font-bold hover:bg-[#5ab3e8] transition-colors"
            >
              Iniciar Sesión
            </button>
          </form>

          {/* Info */}
          <div className="mt-6 p-4 bg-[#1b2838] rounded">
            <p className="text-gray-400 text-sm text-center">
              <span className="text-[#66c0f4]">Demo:</span> Este sistema sigue en desarrollo
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
