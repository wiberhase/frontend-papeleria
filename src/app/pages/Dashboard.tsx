import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/contexts/AuthContext';
import {
  Package,
  TrendingUp,
  Settings,
  DollarSign,
  LogOut,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react';
import { inventory, financialData } from '@/app/data/mockData';

export function Dashboard() {
  const navigate = useNavigate();
  const { logout, isAuthenticated } = useAuth();

  // Protección de ruta
  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#1b2838] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#16202d] border-r border-[#2a3f5f] flex flex-col">
        <div className="p-6 border-b border-[#2a3f5f]">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-[#66c0f4] rounded flex items-center justify-center">
              <span className="text-xl font-bold text-[#171a21]">PG</span>
            </div>
            <div>
              <div className="text-white font-semibold">Panel Admin</div>
              <div className="text-gray-400 text-sm">Papelería OROZCO</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-white bg-[#66c0f4]/10 rounded hover:bg-[#66c0f4]/20 transition-colors">
            <Package className="w-5 h-5 text-[#66c0f4]" />
            <span>Inventario</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-[#2a3f5f] rounded transition-colors">
            <TrendingUp className="w-5 h-5" />
            <span>Ingresos</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-[#2a3f5f] rounded transition-colors">
            <Settings className="w-5 h-5" />
            <span>Gestión Productos</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-[#2a3f5f] rounded transition-colors">
            <DollarSign className="w-5 h-5" />
            <span>Corte de Caja</span>
          </button>
        </nav>

        <div className="p-4 border-t border-[#2a3f5f]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">
              Panel de Control
            </h1>
            <p className="text-gray-400">
              Gestiona tu inventario y visualiza tus ventas
            </p>
          </div>

          {/* Financial Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Ventas Totales"
              value={`$${financialData.totalSales.toLocaleString()}`}
              icon={<DollarSign className="w-6 h-6" />}
              color="blue"
            />
            <StatCard
              title="Ventas Hoy"
              value={`$${financialData.dailySales.toLocaleString()}`}
              icon={<TrendingUp className="w-6 h-6" />}
              color="green"
            />
            <StatCard
              title="Ventas Semana"
              value={`$${financialData.weekSales.toLocaleString()}`}
              icon={<ShoppingBag className="w-6 h-6" />}
              color="purple"
            />
            <StatCard
              title="Productos"
              value={financialData.totalProducts.toString()}
              icon={<Package className="w-6 h-6" />}
              color="orange"
            />
          </div>

          {/* Inventory Table */}
          <div className="bg-[#16202d] rounded-lg overflow-hidden">
            <div className="p-6 border-b border-[#2a3f5f]">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <Package className="w-6 h-6 text-[#66c0f4] mr-2" />
                Inventario Actual
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#1b2838]">
                  <tr>
                    <th className="px-6 py-4 text-left text-gray-400 text-sm font-semibold">
                      Producto
                    </th>
                    <th className="px-6 py-4 text-left text-gray-400 text-sm font-semibold">
                      Categoría
                    </th>
                    <th className="px-6 py-4 text-left text-gray-400 text-sm font-semibold">
                      Stock
                    </th>
                    <th className="px-6 py-4 text-left text-gray-400 text-sm font-semibold">
                      Vendidos
                    </th>
                    <th className="px-6 py-4 text-left text-gray-400 text-sm font-semibold">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((item, index) => (
                    <tr
                      key={item.id}
                      className={`border-b border-[#2a3f5f] hover:bg-[#1b2838] transition-colors ${
                        index % 2 === 0 ? 'bg-[#16202d]' : 'bg-[#1a2433]'
                      }`}
                    >
                      <td className="px-6 py-4 text-white font-medium">
                        {item.product}
                      </td>
                      <td className="px-6 py-4 text-gray-400">
                        {item.category}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`${
                            item.stock < item.minStock
                              ? 'text-red-400'
                              : 'text-white'
                          } font-semibold`}
                        >
                          {item.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-400">{item.sold}</td>
                      <td className="px-6 py-4">
                        {item.stock < item.minStock ? (
                          <span className="flex items-center space-x-2 text-red-400">
                            <AlertCircle className="w-4 h-4" />
                            <span className="text-sm">Stock Bajo</span>
                          </span>
                        ) : (
                          <span className="text-green-400 text-sm">Normal</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

function StatCard({ title, value, icon, color }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-500/10 text-blue-400',
    green: 'bg-green-500/10 text-green-400',
    purple: 'bg-purple-500/10 text-purple-400',
    orange: 'bg-orange-500/10 text-orange-400',
  };

  return (
    <div className="bg-[#16202d] rounded-lg p-6 border border-[#2a3f5f] hover:border-[#66c0f4]/50 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>{icon}</div>
      </div>
      <div className="text-gray-400 text-sm mb-1">{title}</div>
      <div className="text-3xl font-bold text-white">{value}</div>
    </div>
  );
}
