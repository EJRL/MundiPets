
import { Link, NavLink } from 'react-router-dom';
import { PawPrint, Menu, X } from 'lucide-react';
import { useState } from 'react';

function obtenerUsuario() {
  try {
    const sesion = sessionStorage.getItem('usuarioAutenticado');
    return sesion ? JSON.parse(sesion) : null;
  } catch {
    return null;
  }
}

function Navbar() {
  const [menuAbierto, setMenuAbierto] = useState(false);

  const usuario = obtenerUsuario();

  // Solo los clientes pueden acceder a Mi cuenta.
  const esCliente = usuario?.rol === 'Cliente';

  const rutaCliente = esCliente ? '/cliente' : '/login';
  const textoCliente = esCliente ? 'Mi cuenta' : 'Acceso clientes';

  const enlaces = [
    { nombre: 'Inicio', ruta: '/' },
    { nombre: 'Mascotas', ruta: '/mascotas' },
    { nombre: 'Productos', ruta: '/productos' },
    { nombre: 'Veterinaria', ruta: '/veterinaria' },
  ];

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        <Link to="/" className="flex items-center gap-2">
          <PawPrint size={30} className="text-blue-600" />
          <span className="text-2xl font-bold text-blue-600">
            MundiPets
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {enlaces.map((enlace) => (
            <NavLink
              key={enlace.ruta}
              to={enlace.ruta}
              className={({ isActive }) =>
                isActive
                  ? 'text-blue-600 font-semibold'
                  : 'text-gray-600 hover:text-blue-600'
              }
            >
              {enlace.nombre}
            </NavLink>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to={rutaCliente}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            {textoCliente}
          </Link>

          <Link
            to="/login-personal"
            className="border border-gray-300 text-gray-700 px-5 py-2 rounded-lg hover:bg-gray-100"
          >
            Personal
          </Link>
        </div>

        <button
          type="button"
          className="md:hidden text-gray-700"
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          {menuAbierto ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {menuAbierto && (
        <div className="md:hidden px-6 pb-4 flex flex-col gap-4">
          {enlaces.map((enlace) => (
            <NavLink
              key={enlace.ruta}
              to={enlace.ruta}
              onClick={() => setMenuAbierto(false)}
              className="text-gray-700 hover:text-blue-600"
            >
              {enlace.nombre}
            </NavLink>
          ))}

          <Link
            to={rutaCliente}
            onClick={() => setMenuAbierto(false)}
            className="text-blue-600 font-semibold"
          >
            {textoCliente}
          </Link>

          <Link
            to="/login-personal"
            onClick={() => setMenuAbierto(false)}
            className="text-blue-600 font-semibold"
          >
            Acceso personal
          </Link>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
