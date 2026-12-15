
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate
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

// OBTENER USUARIO AUTENTICADO
function obtenerUsuario() {
  try {
    const usuario = sessionStorage.getItem('usuarioAutenticado');
    return usuario ? JSON.parse(usuario) : null;
  } catch {
    return null;
  }
}

// PROTEGER RUTAS SEGÚN EL ROL
function RutaProtegida({ rol, children }) {
  const usuario = obtenerUsuario();

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (usuario.rol !== rol) {
    if (usuario.rol === 'Administrador') {
      return <Navigate to="/admin" replace />;
    }

    if (usuario.rol === 'Trabajador') {
      return <Navigate to="/trabajador" replace />;
    }

    if (usuario.rol === 'Cliente') {
      return <Navigate to="/cliente" replace />;
    }

    return <Navigate to="/login" replace />;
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
