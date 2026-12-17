import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import {
  LayoutDashboard,
  PawPrint,
  Package,
  ShoppingCart,
  Users,
  CalendarDays,
  BarChart3,
  Settings,
  LogOut,
  ClipboardList,
  Receipt,
  History
} from 'lucide-react';

import { cerrarSesionSistema } from '../utils/cerrarSesion';

function AdminLayout() {
  const navigate = useNavigate();

  const menu = [
    { nombre: 'Dashboard', icono: LayoutDashboard, ruta: '/admin' },
    { nombre: 'Mascotas', icono: PawPrint, ruta: '/admin/mascotas' },
    { nombre: 'Productos', icono: Package, ruta: '/admin/productos' },
    { nombre: 'Ventas', icono: ShoppingCart, ruta: '/admin/ventas' },
    { nombre: 'Facturación', icono: Receipt, ruta: '/admin/facturas' },
    { nombre: 'Clientes', icono: Users, ruta: '/admin/clientes' },
    { nombre: 'Trabajadores', icono: ClipboardList, ruta: '/admin/trabajadores' },
    { nombre: 'Citas veterinarias', icono: CalendarDays, ruta: '/admin/citas' },
    { nombre: 'Estadísticas', icono: BarChart3, ruta: '/admin/estadisticas' },
    { nombre: 'Registro de accesos', icono: History, ruta: '/admin/accesos' },
    { nombre: 'Configuración', icono: Settings, ruta: '/admin/configuracion' }
  ];

  const cerrarSesion = async () => {
    await cerrarSesionSistema(
      navigate,
      '/login-personal'
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">

      <aside className="w-64 bg-slate-900 text-white hidden md:flex flex-col shrink-0">

        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">

            <PawPrint
              size={32}
              className="text-blue-400"
            />

            <div>
              <h1 className="text-xl font-bold">
                MundiPets
              </h1>

              <p className="text-xs text-gray-400">
                Sistema administrativo
              </p>
            </div>

          </div>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">

          <p className="text-xs text-gray-400 uppercase mb-4 px-3">
            Menú principal
          </p>

          {menu.map((item) => {
            const Icono = item.icono;

            return (
              <NavLink
                key={item.nombre}
                to={item.ruta}
                end
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icono size={20} />

                <span className="text-sm font-medium">
                  {item.nombre}
                </span>

              </NavLink>
            );
          })}

        </nav>

        <div className="p-4 border-t border-slate-700">

          <button
            onClick={cerrarSesion}
            className="flex items-center gap-3 text-gray-300 hover:text-white w-full px-3 py-2"
          >
            <LogOut size={20} />
            <span>Cerrar sesión</span>
          </button>

        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <Outlet />
      </main>

    </div>
  );
}

export default AdminLayout;