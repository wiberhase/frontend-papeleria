import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/app/contexts/AuthContext';
import { Header } from '@/app/components/Header';
import { Storefront } from '@/app/pages/Storefront';
import { Login } from '@/app/pages/Login';
import { Dashboard } from '@/app/pages/Dashboard';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes with Header */}
          <Route
            path="/"
            element={
              <>
                <Header />
                <Storefront />
              </>
            }
          />
          <Route path="/login" element={<Login />} />
          
          {/* Protected dashboard route without header */}
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
