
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

  // Estados de recuperación
  const [modoRecuperacion, setModoRecuperacion] = useState(false);
  const [pasoRecuperacion, setPasoRecuperacion] = useState(1);
  const [codigo, setCodigo] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');

  function generateCaptcha() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  async function leerRespuesta(respuesta) {
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(
        Array.isArray(datos.message)
          ? datos.message.join(', ')
          : datos.message || 'Ocurrió un error.'
      );
    }

    return datos;
  }

  // INICIAR SESIÓN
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

      const datos = await leerRespuesta(respuesta);
      const usuario = datos.usuario;

      if (!usuario) {
        throw new Error('El servidor no devolvió los datos del usuario.');
      }

      if (usuario.rol !== 'Cliente') {
        throw new Error(
          'Esta cuenta no tiene acceso al panel de clientes.'
        );
      }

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

  // PASO 1: SOLICITAR CÓDIGO
  const solicitarCodigo = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      alert('Ingresa tu correo electrónico.');
      return;
    }

    try {
      setCargando(true);

      const respuesta = await fetch(`${API_BASE_URL}/auth/recuperar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      });

      const datos = await leerRespuesta(respuesta);

      alert(
        datos.mensaje ||
        'Si el correo está registrado, recibirás instrucciones para recuperar tu contraseña.'
      );

      setPasoRecuperacion(2);

    } catch (error) {
      alert(error.message || 'No se pudo solicitar el código.');
    } finally {
      setCargando(false);
    }
  };

  // PASO 2: VERIFICAR CÓDIGO
  const verificarCodigo = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(codigo)) {
      alert('El código debe contener exactamente 6 números.');
      return;
    }

    try {
      setCargando(true);

      const respuesta = await fetch(
        `${API_BASE_URL}/auth/verificar-codigo`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            codigo: codigo.trim(),
          }),
        }
      );

      const datos = await leerRespuesta(respuesta);

      alert(datos.mensaje || 'Código verificado correctamente.');

      setPasoRecuperacion(3);

    } catch (error) {
      alert(error.message || 'El código no es válido.');
    } finally {
      setCargando(false);
    }
  };

  // PASO 3: RESTABLECER CONTRASEÑA
  const restablecerPassword = async (e) => {
    e.preventDefault();

    if (nuevaPassword.length < 8 || nuevaPassword.length > 72) {
      alert('La contraseña debe tener entre 8 y 72 caracteres.');
      return;
    }

    if (nuevaPassword !== confirmarPassword) {
      alert('Las contraseñas no coinciden.');
      return;
    }

    try {
      setCargando(true);

      const respuesta = await fetch(
        `${API_BASE_URL}/auth/restablecer`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            codigo: codigo.trim(),
            nuevaPassword,
          }),
        }
      );

      const datos = await leerRespuesta(respuesta);

      alert(
        datos.mensaje ||
        '¡Contraseña actualizada correctamente! Ya puedes iniciar sesión.'
      );

      volverLogin();

    } catch (error) {
      alert(error.message || 'No se pudo cambiar la contraseña.');
    } finally {
      setCargando(false);
    }
  };

  // REGRESAR AL LOGIN
  function volverLogin() {
    setModoRecuperacion(false);
    setPasoRecuperacion(1);
    setCodigo('');
    setNuevaPassword('');
    setConfirmarPassword('');
    setPassword('');
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">

        {!modoRecuperacion ? (
          <>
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
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition font-semibold disabled:opacity-50"
              >
                {cargando ? 'Verificando...' : 'Ingresar'}
              </button>

            </form>

            <p className="mt-4 text-center text-sm text-gray-600">
              ¿Olvidaste tu contraseña?{' '}
              <button
                type="button"
                onClick={() => {
                  setModoRecuperacion(true);
                  setPasoRecuperacion(1);
                }}
                className="text-blue-600 hover:underline font-semibold"
              >
                Recuperar contraseña
              </button>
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
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-center mb-2 text-gray-800">
              Recuperar contraseña
            </h2>

            <p className="text-sm text-center text-gray-500 mb-6">
              {pasoRecuperacion === 1 &&
                'Ingresa tu correo para recibir un código de recuperación.'}

              {pasoRecuperacion === 2 &&
                'Introduce el código de seis dígitos que recibiste en tu correo.'}

              {pasoRecuperacion === 3 &&
                'Establece tu nueva contraseña.'}
            </p>

            <div className="flex justify-center items-center gap-3 mb-6">
              {[1, 2, 3].map((paso) => (
                <div
                  key={paso}
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold ${
                    pasoRecuperacion >= paso
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {paso}
                </div>
              ))}
            </div>

            {pasoRecuperacion === 1 && (
              <form onSubmit={solicitarCodigo} className="space-y-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Correo electrónico
                  </label>

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="correo@ejemplo.com"
                    required
                    disabled={cargando}
                  />
                </div>

                <button
                  type="submit"
                  disabled={cargando}
                  className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 font-semibold disabled:opacity-50"
                >
                  {cargando ? 'Enviando...' : 'Enviar código'}
                </button>

              </form>
            )}

            {pasoRecuperacion === 2 && (
              <form onSubmit={verificarCodigo} className="space-y-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Código de recuperación
                  </label>

                  <input
                    type="text"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-center tracking-widest text-xl"
                    placeholder="000000"
                    maxLength={6}
                    inputMode="numeric"
                    required
                    disabled={cargando}
                  />
                </div>

                <button
                  type="submit"
                  disabled={cargando}
                  className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 font-semibold disabled:opacity-50"
                >
                  {cargando ? 'Verificando...' : 'Verificar código'}
                </button>

                <button
                  type="button"
                  onClick={() => setPasoRecuperacion(1)}
                  disabled={cargando}
                  className="w-full text-blue-600 hover:underline text-sm"
                >
                  Volver
                </button>

              </form>
            )}

            {pasoRecuperacion === 3 && (
              <form onSubmit={restablecerPassword} className="space-y-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Nueva contraseña
                  </label>

                  <input
                    type="password"
                    value={nuevaPassword}
                    onChange={(e) => setNuevaPassword(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Mínimo 8 caracteres"
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    required
                    disabled={cargando}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Confirmar nueva contraseña
                  </label>

                  <input
                    type="password"
                    value={confirmarPassword}
                    onChange={(e) => setConfirmarPassword(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Repite tu contraseña"
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    required
                    disabled={cargando}
                  />
                </div>

                <button
                  type="submit"
                  disabled={cargando}
                  className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 font-semibold disabled:opacity-50"
                >
                  {cargando ? 'Guardando...' : 'Cambiar contraseña'}
                </button>

              </form>
            )}

            <button
              type="button"
              onClick={volverLogin}
              disabled={cargando}
              className="w-full mt-5 text-gray-600 hover:text-blue-600 text-sm font-medium"
            >
              ← Volver al inicio de sesión
            </button>
          </>
        )}

      </div>
    </div>
  );
}