
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
  useNavigate,
} from 'react-router-dom';

import Navbar from './components/Navbar.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import { InventarioProvider } from './context/InventarioContext.jsx';

import Home from './pages/Home.jsx';
import CatalogoMascotas from './pages/CatalogoMascotas.jsx';
import CatalogoProductos from './pages/CatalogoProductos.jsx';
import Login from './pages/Login.jsx';
import LoginPersonal from './pages/LoginPersonal.jsx';
import RegistroCliente from './pages/RegistroCliente.jsx';

import Dashboard from './pages/Dashboard.jsx';
import Trabajador from './pages/Trabajador.jsx';
import ClienteInicio from './pages/ClienteInicio.jsx';
import DetalleMascota from './pages/DetalleMascota.jsx';
import Veterinaria from './pages/Veterinaria.jsx';

import AdminProductos from './pages/AdminProductos.jsx';
import AdminMascotas from './pages/AdminMascotas.jsx';
import AdminVentas from './pages/AdminVentas.jsx';
import AdminFacturas from './pages/AdminFacturas.jsx';
import AdminClientes from './pages/AdminClientes.jsx';
import AdminTrabajadores from './pages/AdminTrabajadores.jsx';
import AdminCitas from './pages/AdminCitas.jsx';
import AdminEstadisticas from './pages/AdminEstadisticas.jsx';
import AdminConfiguracion from './pages/AdminConfiguracion.jsx';
import AdminAccesos from './pages/AdminAccesos.jsx';

// OBTENER USUARIO AUTENTICADO
function obtenerUsuario() {
  try {
    const usuario = sessionStorage.getItem('usuarioAutenticado');
    return usuario ? JSON.parse(usuario) : null;
  } catch {
    return null;
  }
}

// PANTALLA DE ACCESO DENEGADO
function AccesoDenegado({ rolActual, rolNecesario }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8 text-center">

        <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5">
          <span className="text-red-600 text-3xl font-bold">!</span>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 mb-3">
          Acceso denegado
        </h1>

        <p className="text-gray-600 mb-3">
          No tienes permisos para acceder a esta sección.
        </p>

        <p className="text-gray-500 text-sm mb-6">
          Tu rol: <strong>{rolActual}</strong>
          <br />
          Rol requerido: <strong>{rolNecesario}</strong>
        </p>

        <button
          type="button"
          onClick={() => navigate(
            rolActual === 'Cliente' ? '/login' : '/login-personal'
          )}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          Volver al acceso
        </button>

      </div>
    </div>
  );
}

// PROTEGER RUTAS SEGÚN EL ROL
function RutaProtegida({ rol, children }) {
  const usuario = obtenerUsuario();

  if (!usuario) {
    return (
      <Navigate
        to={rol === 'Cliente' ? '/login' : '/login-personal'}
        replace
      />
    );
  }

  if (usuario.rol !== rol) {
    return (
      <AccesoDenegado
        rolActual={usuario.rol}
        rolNecesario={rol}
      />
    );
  }

  return children;
}

function ContenidoApp() {
  const location = useLocation();

  // OCULTAR NAVBAR EN LOS PANELES Y FORMULARIOS DE ACCESO
  const ocultarNavbar =
    location.pathname.startsWith('/admin') ||
    location.pathname === '/login-personal' ||
    location.pathname === '/trabajador' ||
    location.pathname === '/cliente' ||
    location.pathname === '/registro-cliente';

  return (
    <>
      {!ocultarNavbar && <Navbar />}

      <Routes>

        {/* PÁGINAS PÚBLICAS */}
        <Route path="/" element={<Home />} />
        <Route path="/mascotas" element={<CatalogoMascotas />} />
        <Route path="/mascotas/:id" element={<DetalleMascota />} />
        <Route path="/productos" element={<CatalogoProductos />} />
        <Route path="/veterinaria" element={<Veterinaria />} />

        {/* ACCESOS */}
        <Route path="/login" element={<Login />} />
        <Route path="/login-personal" element={<LoginPersonal />} />
        <Route
          path="/registro-cliente"
          element={<RegistroCliente />}
        />

        {/* PANEL DEL CLIENTE */}
        <Route
          path="/cliente"
          element={
            <RutaProtegida rol="Cliente">
              <ClienteInicio />
            </RutaProtegida>
          }
        />

        {/* PANEL DEL TRABAJADOR */}
        <Route
          path="/trabajador"
          element={
            <RutaProtegida rol="Trabajador">
              <Trabajador />
            </RutaProtegida>
          }
        />

        {/* PANEL ADMINISTRATIVO */}
        <Route
          path="/admin"
          element={
            <RutaProtegida rol="Administrador">
              <AdminLayout />
            </RutaProtegida>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="productos" element={<AdminProductos />} />
          <Route path="mascotas" element={<AdminMascotas />} />
          <Route path="ventas" element={<AdminVentas />} />
          <Route path="facturas" element={<AdminFacturas />} />
          <Route path="clientes" element={<AdminClientes />} />
          <Route path="trabajadores" element={<AdminTrabajadores />} />
          <Route path="citas" element={<AdminCitas />} />
          <Route path="estadisticas" element={<AdminEstadisticas />} />
          <Route path="configuracion" element={<AdminConfiguracion />} />
          <Route path="accesos" element={<AdminAccesos />} />
        </Route>

        {/* RUTA NO ENCONTRADA */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <InventarioProvider>
        <ContenidoApp />
      </InventarioProvider>
    </BrowserRouter>
  );
}

export default App;
