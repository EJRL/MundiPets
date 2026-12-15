
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PawPrint, LockKeyhole, User } from 'lucide-react';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

function LoginPersonal() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      alert('Por favor, completa todos los campos.');
      return;
    }

    try {
      setCargando(true);

      const respuesta = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.message || 'Correo o contraseña incorrectos.');
      }

      const usuario = datos.usuario;

      if (usuario.rol !== 'Administrador' && usuario.rol !== 'Trabajador') {
        alert('Esta cuenta no tiene acceso al panel de personal.');
        return;
      }

      // Guardar únicamente los datos del usuario autenticado.
      sessionStorage.setItem('usuarioAutenticado', JSON.stringify(usuario));

      if (usuario.rol === 'Administrador') {
        navigate('/admin');
      } else {
        navigate('/trabajador');
      }

    } catch (error) {
      alert(error.message || 'No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8">

        <div className="text-center mb-8">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <PawPrint size={34} className="text-blue-600" />
          </div>

          <h1 className="text-3xl font-bold text-gray-800">
            MundiPets
          </h1>

          <p className="text-gray-500 mt-2">
            Acceso para personal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Correo electrónico
            </label>

            <div className="flex items-center border border-gray-300 rounded-lg px-3">
              <User size={20} className="text-gray-400" />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full p-3 outline-none"
                required
                disabled={cargando}
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Contraseña
            </label>

            <div className="flex items-center border border-gray-300 rounded-lg px-3">
              <LockKeyhole size={20} className="text-gray-400" />

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                className="w-full p-3 outline-none"
                required
                disabled={cargando}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-60"
          >
            {cargando ? 'Verificando...' : 'Ingresar al sistema'}
          </button>
        </form>

        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/')}
            className="text-blue-600 hover:underline"
          >
            Volver al sitio principal
          </button>
        </div>

      </div>
    </div>
  );
}

export default LoginPersonal;