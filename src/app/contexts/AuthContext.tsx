import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

// 1. Definimos la forma del Usuario (según tu base de datos)
interface User {
  id: number;
  name: string;
  email: string;
  // agrega más campos si los necesitas
}

// 2. Definimos qué funciones y datos tendrá el contexto
interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  
  // Leemos el token del almacenamiento local al iniciar
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('ACCESS_TOKEN'));

  // EFECTO: Sincronizar Token con Axios y LocalStorage
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('ACCESS_TOKEN', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('ACCESS_TOKEN');
    }
  }, [token]);

  // FUNCIÓN LOGIN (Conectada a Laravel)
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Petición a tu API Laravel
      const response = await axios.post('http://127.0.0.1:8000/api/login', {
        email,
        password
      });

      // Verificamos si Laravel nos dio el token
      if (response.data.accessToken) {
        setToken(response.data.accessToken);
        setUser(response.data.user); 
        return true;
      }
      return false;

    } catch (error: any) {
      console.error("Error de Login:", error.response?.data || error.message);
      return false;
    }
  };

  // FUNCIÓN LOGOUT
  const logout = () => {
    // Intentamos avisar al backend (opcional, pero recomendado)
    if (token) {
        axios.post('http://127.0.0.1:8000/api/logout').catch(err => console.error(err));
    }
    
    // Limpiamos todo localmente
    setToken(null);
    setUser(null);
  };

  // Calculamos si está autenticado si existe un token
  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}