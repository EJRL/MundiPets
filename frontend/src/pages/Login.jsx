
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [captchaText, setCaptchaText] = useState(generateCaptcha());
  const [cargando, setCargando] = useState(false);

  function generateCaptcha() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password || !captcha.trim()) {
      alert('Completa todos los campos.');
      return;
    }

    if (captcha.trim().toUpperCase() !== captchaText) {
      alert('CAPTCHA incorrecto.');
      setCaptcha('');
      setCaptchaText(generateCaptcha());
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
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          Array.isArray(datos.message)
            ? datos.message.join(', ')
            : datos.message || 'No se pudo iniciar sesión.'
        );
      }

      const usuario = datos.usuario;

      if (!usuario) {
        throw new Error('El servidor no devolvió los datos del usuario.');
      }

      if (usuario.rol !== 'Cliente') {
        throw new Error(
          'Esta cuenta no tiene acceso al panel de clientes.'
        );
      }

      // Guardar la sesión del cliente
      sessionStorage.setItem(
        'usuarioAutenticado',
        JSON.stringify(usuario)
      );

      alert(`¡Bienvenido a MundiPets, ${usuario.nombre}!`);

      navigate('/cliente');

    } catch (error) {
      alert(error.message || 'No se pudo conectar con el servidor.');

      setCaptcha('');
      setCaptchaText(generateCaptcha());
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">

        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Iniciar Sesión
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="correo@ejemplo.com"
              autoComplete="email"
              required
              disabled={cargando}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Contraseña
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ingresa tu contraseña"
              autoComplete="current-password"
              required
              disabled={cargando}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Verificación:{' '}
              <span className="font-mono bg-gray-200 px-2 py-1 rounded">
                {captchaText}
              </span>
            </label>

            <input
              type="text"
              value={captcha}
              onChange={(e) => setCaptcha(e.target.value.toUpperCase())}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ingresa el código"
              required
              disabled={cargando}
            />
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cargando ? 'Verificando...' : 'Ingresar'}
          </button>

        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          ¿Olvidaste tu contraseña?{' '}
          <span className="text-gray-400">
            Recuperación próximamente
          </span>
        </p>

        <p className="mt-4 text-center text-sm text-gray-600">
          ¿No tienes cuenta?{' '}
          <Link
            to="/registro-cliente"
            className="text-blue-600 hover:underline font-semibold"
          >
            Regístrate aquí
          </Link>
        </p>

      </div>
    </div>
  );
}
