import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

// ✅ Ahora el código lee la IP desde el archivo .env automáticamente
const HOST_ACTUAL = window.location.hostname; 

// 2. Armamos la ruta base de Laravel (ej. http://localhost:8000 o http://10.0.35.201:8000)
const BASE_URL = `http://${HOST_ACTUAL}:8000`;
interface User {
  id: number;
  name: string;
  email: string;
}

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
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('ACCESS_TOKEN'));

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('ACCESS_TOKEN', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('ACCESS_TOKEN');
    }
  }, [token]);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // ✅ Usamos la variable centralizada
      const response = await axios.post(`${BASE_URL}/api/login`, {
        email,
        password
      });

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

  const logout = () => {
    if (token) {
        // ✅ Usamos la variable centralizada
        axios.post(`${BASE_URL}/api/logout`).catch(err => console.error(err));
    }
    setToken(null);
    setUser(null);
  };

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