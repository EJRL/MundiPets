
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  PawPrint,
  ShoppingBag,
  Stethoscope,
  LogOut,
  User
} from 'lucide-react';

import { cerrarSesionSistema } from '../utils/cerrarSesion';

export default function ClienteInicio() {
  const navigate = useNavigate();
  const [cliente, setCliente] = useState(null);

  useEffect(() => {
    const sesionGuardada = sessionStorage.getItem('usuarioAutenticado');

    if (!sesionGuardada) {
      navigate('/login', { replace: true });
      return;
    }

    try {
      const usuario = JSON.parse(sesionGuardada);

      if (usuario.rol !== 'Cliente') {
        navigate('/login', { replace: true });
        return;
      }

      setCliente(usuario);
    } catch {
      sessionStorage.removeItem('usuarioAutenticado');
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  function cerrarSesion() {
    cerrarSesionSistema(navigate, '/');
  }

  if (!cliente) {
    return (
      <div className="p-8 text-center">
        Cargando panel...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-wrap justify-between items-center gap-4">

          <Link
            to="/"
            className="flex items-center gap-2 text-2xl font-bold text-green-700"
          >
            <PawPrint />
            MundiPets
          </Link>

          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600">
              <div className="flex items-center gap-2 font-semibold text-gray-800">
                <User size={17} />
                Mi cuenta
              </div>

              <span>{cliente.email}</span>
            </div>

            <button
              onClick={cerrarSesion}
              className="flex items-center gap-2 bg-red-100 text-red-600 px-4 py-2 rounded-lg hover:bg-red-200 transition"
            >
              <LogOut size={18} />
              Cerrar sesión
            </button>
          </div>

        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">

        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          ¡Bienvenido, {cliente.nombre}!
        </h1>

        <p className="text-gray-600 mb-8">
          Desde aquí puedes explorar nuestros servicios y productos.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <Link
            to="/productos"
            className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition"
          >
            <ShoppingBag size={35} className="text-green-600 mb-4" />

            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Ver productos
            </h2>

            <p className="text-gray-600">
              Explora los productos disponibles para tu mascota.
            </p>
          </Link>

          <Link
            to="/mascotas"
            className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition"
          >
            <PawPrint size={35} className="text-green-600 mb-4" />

            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Conocer mascotas
            </h2>

            <p className="text-gray-600">
              Conoce a las mascotas que buscan un hogar.
            </p>
          </Link>

          <Link
            to="/veterinaria"
            className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition"
          >
            <Stethoscope size={35} className="text-green-600 mb-4" />

            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Veterinaria
            </h2>

            <p className="text-gray-600">
              Consulta nuestros servicios veterinarios.
            </p>
          </Link>

        </div>
      </main>
    </div>
  );
}
