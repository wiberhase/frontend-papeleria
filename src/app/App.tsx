import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/app/contexts/AuthContext';
import { Header } from '@/app/components/Header';
import { Login } from '@/app/pages/Login';
import { Dashboard } from '@/app/pages/Dashboard';

// --- IMPORTA TUS PÁGINAS ---
import { Storefront } from '@/app/pages/Storefront'; 
import Ofertas from '@/app/pages/Ofertas';           
import Categorias from '@/app/pages/Categorias';     
import Servicios from '@/app/pages/Servicios'; // <--- AQUÍ ESTABA EL ERROR (Antes decía Categorias)
import Recomendaciones from '@/app/pages/Recomendaciones'; 
// ... otros imports ...
import KitBuilder from '@/app/pages/KitBuilder'; // <--- AGREGA ESTO
import SocialQRPage from '@/app/pages/SocialQRPage'; // <--- IMPORTADO CORRECTAMENTE

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          
          {/* --- RUTA HOME (VISTA 0) --- */}
          <Route
            path="/"
            element={
              <>
                <Header />
                <Storefront />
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

          {/* --- RUTA CATEGORÍAS --- */}
          <Route
            path="/categorias"
            element={
              <>
                <Header />
                <Categorias />
              </>
            }
          />

          {/* --- RUTA SERVICIOS (Ya tienes el archivo listo) --- */}
          <Route
            path="/servicios"
            element={
              <>
                <Header />
                <Servicios />
              </>
            }
          />

          {/* --- RUTA RECOMENDACIONES (Placeholder temporal) --- */}
          {/* Mantenemos esto así hasta que diseñemos la página de Recomendaciones */}
           <Route
            path="/recomendaciones"
            element={
              <>
                <Header />
                 <Recomendaciones />
              </>
            }
          />
          {/* --- RUTA ARMADOR DE KITS (INNOVACIÓN) --- */}
          <Route
            path="/builder" 
            element={
              <>
                <Header /> {/* Deja el Header si quieres menú arriba */}
                <KitBuilder />
              </>
            }
          />

          {/* --- OTRAS RUTAS --- */}
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
           {/* --- RUTA DINÁMICA DE REDES (ESTA ES LA QUE FALTABA ABAJO) --- */}
          <Route path="/social-qr/:platform" element={<SocialQRPage />} />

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

        </Routes>
      </Router>
    </AuthProvider>
  );
}

