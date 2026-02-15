import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/app/contexts/AuthContext';
import { Header } from '@/app/components/Header';
import { Login } from '@/app/pages/Login';
import { Dashboard } from '@/app/pages/Dashboard';

// --- TUS PÁGINAS ---
import { Storefront } from '@/app/pages/Storefront'; 
import Ofertas from '@/app/pages/Ofertas';           
import Servicios from '@/app/pages/Servicios'; 
import Recomendaciones from '@/app/pages/Recomendaciones'; 
import KitBuilder from '@/app/pages/KitBuilder'; 
import SocialQRPage from '@/app/pages/SocialQRPage';
import SearchResults from '@/app/pages/SearchResults'; 

// --- NUEVA IMPORTACIÓN DINÁMICA ---
import { CategoriaDetalle } from '@/app/pages/Categorias/CategoriaDetalle';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          
          {/* --- RUTA HOME --- */}
          <Route
            path="/"
            element={
              <>
                <Header />
                <Storefront />
              </>
            }
          />

          {/* --- RUTA BÚSQUEDA --- */}
          <Route
            path="/search"
            element={
              <>
                <Header />
                <SearchResults />
              </>
            }
          />

          {/* --- RUTA DINÁMICA DE CATEGORÍAS (Tecnología, Arte, etc.) --- */}
          <Route
            path="/categorias/:slug"
            element={
              <>
                <Header />
                <CategoriaDetalle />
              </>
            }
          />

          {/* --- RUTA OFERTAS --- */}
          <Route
            path="/ofertas"
            element={
              <>
                <Header />
                <Ofertas />
              </>
            }
          />


          {/* --- RUTA SERVICIOS --- */}
          <Route
            path="/servicios"
            element={
              <>
                <Header />
                <Servicios />
              </>
            }
          />

          {/* --- RUTA RECOMENDACIONES --- */}
           <Route
            path="/recomendaciones"
            element={
              <>
                <Header />
                 <Recomendaciones />
              </>
            }
          />

          {/* --- RUTA ARMADOR DE KITS --- */}
          <Route
            path="/builder" 
            element={
              <>
                <Header /> 
                <KitBuilder />
              </>
            }
          />

          {/* --- OTRAS RUTAS --- */}
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/social-qr/:platform" element={<SocialQRPage />} />

        </Routes>
      </Router>
    </AuthProvider>
  );
}