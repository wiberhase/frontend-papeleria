import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/app/contexts/AuthContext';
import { Header } from '@/app/components/Header';
import { Login } from '@/app/pages/Login';

/** * SOLUCIÓN AL ERROR DE IMPORTACIÓN:
 * Apuntamos directamente a /Dashboard/index para que el bundler 
 * no busque un archivo "Dashboard.tsx" inexistente.
 */
import Dashboard from '@/app/pages/Dashboard/index'; 

// --- TUS PÁGINAS ---
import { Storefront } from '@/app/pages/Storefront'; 
import Servicios from '@/app/pages/Servicios'; 
import Recomendaciones from '@/app/pages/Recomendaciones'; 
import KitBuilder from '@/app/pages/KitBuilder'; 
import SocialQRPage from '@/app/pages/SocialQRPage';
import SearchResults from '@/app/pages/SearchResults'; 

// --- IMPORTACIÓN DINÁMICA ---
import { CategoriaDetalle } from '@/app/pages/Categorias/CategoriaDetalle';

// --- SEGURIDAD ---
import { ProtectedRoute } from '@/app/components/ProtectedRoute';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          
          {/* --- RUTAS PÚBLICAS (Con Header) --- */}
          <Route path="/" element={<><Header /><Storefront /></>} />
          <Route path="/search" element={<><Header /><SearchResults /></>} />
          <Route path="/categorias/:slug" element={<><Header /><CategoriaDetalle /></>} />
          <Route path="/servicios" element={<><Header /><Servicios /></>} />
          <Route path="/recomendaciones" element={<><Header /><Recomendaciones /></>} />
          <Route path="/builder" element={<><Header /><KitBuilder /></>} />

          {/* --- OTRAS RUTAS PÚBLICAS --- */}
          <Route path="/login" element={<Login />} />
          <Route path="/social-qr/:platform" element={<SocialQRPage />} />

          {/* --- RUTAS PROTEGIDAS (DASHBOARD) --- */}
          <Route element={<ProtectedRoute />}>
            {/* Esta ruta ahora cargará correctamente el componente de la carpeta Dashboard */}
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>

          {/* --- RUTA 404 --- */}
          <Route path="*" element={<div className="flex h-screen items-center justify-center bg-slate-950 text-white font-sans">404 - Página no encontrada</div>} />

        </Routes>
      </Router>
    </AuthProvider>
  );
}