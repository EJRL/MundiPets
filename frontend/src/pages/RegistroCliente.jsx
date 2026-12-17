
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  PawPrint,
  UserPlus,
  ArrowLeft,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  X,
  Check,
  ImageOff,
} from 'lucide-react';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

export default function RegistroCliente() {
  const navigate = useNavigate();

  const [datos, setDatos] = useState({
    nombre: '',
    documento: '',
    correo: '',
    telefono: '',
    direccion: '',
    password: '',
    confirmarPassword: '',
  });

  const [cargando, setCargando] = useState(false);

  // ESTADOS DEL CAPTCHA
  const [captcha, setCaptcha] = useState(null);
  const [seleccionCaptcha, setSeleccionCaptcha] = useState([]);
  const [captchaCargando, setCaptchaCargando] = useState(false);
  const [captchaError, setCaptchaError] = useState('');
  const [captchaAbierto, setCaptchaAbierto] = useState(false);
  const [captchaVerificado, setCaptchaVerificado] = useState(false);
  const [captchaVerificando, setCaptchaVerificando] = useState(false);
  const [imagenesFallidas, setImagenesFallidas] = useState([]);

  // EVALUAR SEGURIDAD DE CONTRASEÑA
  function evaluarPassword(password) {
    if (!password) {
      return {
        nivel: '',
        porcentaje: 0,
        color: '',
        mensaje: '',
      };
    }

    let puntos = 0;

    if (password.length >= 8) puntos++;
    if (password.length >= 12) puntos++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) puntos++;
    if (/[0-9]/.test(password)) puntos++;
    if (/[^A-Za-z0-9]/.test(password)) puntos++;

    if (puntos <= 2) {
      return {
        nivel: 'Débil',
        porcentaje: 33,
        color: 'bg-red-500',
        mensaje: 'Intenta agregar más variedad de caracteres.',
      };
    }

    if (puntos <= 4) {
      return {
        nivel: 'Media',
        porcentaje: 66,
        color: 'bg-yellow-500',
        mensaje: 'Puedes mejorarla agregando más variedad.',
      };
    }

    return {
      nivel: 'Fuerte',
      porcentaje: 100,
      color: 'bg-green-500',
      mensaje: '¡Buena combinación de caracteres!',
    };
  }

  const seguridad = evaluarPassword(datos.password);

  // CARGAR UN NUEVO DESAFÍO
  // mensajeConservar permite mostrar el error después de renovar las imágenes.
  async function cargarCaptcha(mensajeConservar = '') {
    try {
      setCaptchaCargando(true);
      setCaptchaError(mensajeConservar);
      setCaptcha(null);
      setSeleccionCaptcha([]);
      setCaptchaVerificado(false);
      setImagenesFallidas([]);

      const respuesta = await fetch(
        `${API_BASE_URL}/clientes/captcha/desafio`,
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          resultado.message || 'No se pudo cargar el CAPTCHA.',
        );
      }

      // COMPROBAR QUE EL SERVIDOR ENVÍE NUEVE IMÁGENES
      if (
        !resultado.captchaId ||
        !Array.isArray(resultado.imagenes) ||
        resultado.imagenes.length !== 9
      ) {
        throw new Error(
          'El servidor no proporcionó las nueve imágenes necesarias.',
        );
      }

      setCaptcha(resultado);
    } catch (error) {
      setCaptchaError(
        error.message || 'No se pudo conectar con el servidor.',
      );
    } finally {
      setCaptchaCargando(false);
    }
  }

  // ABRIR EL DESAFÍO AL MARCAR EL CHECKBOX
  async function abrirCaptcha() {
    if (captchaVerificado || captchaCargando) return;

    setCaptchaAbierto(true);

    if (!captcha) {
      await cargarCaptcha();
    }
  }

  // CERRAR EL DESAFÍO
  function cerrarCaptcha() {
    if (captchaVerificando) return;

    setCaptchaAbierto(false);
  }

  // CAMBIAR LOS DATOS DEL FORMULARIO
  function manejarCambio(e) {
    const { name, value } = e.target;

    setDatos((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  }

  // SELECCIONAR O DESELECCIONAR IMÁGENES
  function manejarSeleccionCaptcha(id) {
    if (captchaVerificando || captchaCargando) return;

    setCaptchaError('');

    setSeleccionCaptcha((anterior) => {
      // SI YA ESTÁ SELECCIONADA, QUITARLA
      if (anterior.includes(id)) {
        return anterior.filter((imagen) => imagen !== id);
      }

      // PERMITIR COMO MÁXIMO TRES SELECCIONES
      if (anterior.length >= 3) {
        return anterior;
      }

      return [...anterior, id];
    });
  }

  // VERIFICAR CAPTCHA EN EL BACKEND
  async function verificarCaptcha() {
    if (!captcha || seleccionCaptcha.length !== 3) {
      setCaptchaError('Selecciona exactamente las tres imágenes solicitadas.');
      return;
    }

    try {
      setCaptchaVerificando(true);
      setCaptchaError('');

      const respuesta = await fetch(
        `${API_BASE_URL}/clientes/captcha/validar`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            captchaId: captcha.captchaId,
            captchaSeleccion: seleccionCaptcha,
          }),
        },
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          Array.isArray(resultado.message)
            ? resultado.message.join(', ')
            : resultado.message || 'La verificación no fue correcta.',
        );
      }

      setCaptchaVerificado(true);
      setCaptchaAbierto(false);
      setCaptchaError('');
      setSeleccionCaptcha([]);
    } catch (error) {
      const mensaje =
        error.message || 'No se pudo verificar el CAPTCHA.';

      // GENERAR OTRO DESAFÍO SIN BORRAR EL MENSAJE DE ERROR
      await cargarCaptcha(mensaje);
    } finally {
      setCaptchaVerificando(false);
    }
  }

  // REGISTRAR CUENTA
  async function registrar(e) {
    e.preventDefault();

    if (datos.password.length < 8) {
      alert('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (datos.password !== datos.confirmarPassword) {
      alert('Las contraseñas no coinciden.');
      return;
    }

    if (!captchaVerificado || !captcha) {
      alert('Debes completar la verificación CAPTCHA.');
      return;
    }

    try {
      setCargando(true);

      const respuesta = await fetch(
        `${API_BASE_URL}/clientes/registrar-cuenta`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            nombre: datos.nombre,
            documento: datos.documento,
            correo: datos.correo,
            telefono: datos.telefono,
            direccion: datos.direccion,
            password: datos.password,
            captchaId: captcha.captchaId,
          }),
        },
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          Array.isArray(resultado.message)
            ? resultado.message.join(', ')
            : resultado.message || 'No se pudo registrar la cuenta.',
        );
      }

      alert(
        '¡Tu cuenta fue registrada correctamente! Ahora puedes iniciar sesión.',
      );

      navigate('/login');
    } catch (error) {
      alert(error.message || 'No se pudo conectar con el servidor.');

      setCaptchaVerificado(false);
      setCaptcha(null);
      setCaptchaAbierto(false);
      setSeleccionCaptcha([]);
      setImagenesFallidas([]);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-10">

      <div className="bg-white w-full max-w-lg rounded-2xl shadow-lg p-8">

        {/* ENCABEZADO */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <div className="bg-green-100 p-4 rounded-full">
              <PawPrint size={35} className="text-green-700" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-800">
            Crear cuenta
          </h1>

          <p className="text-gray-500 mt-2">
            Regístrate en MundiPets y disfruta de nuestros servicios.
          </p>
        </div>

        <form onSubmit={registrar} className="space-y-4">

          {/* NOMBRE */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Nombre completo
            </label>

            <input
              type="text"
              name="nombre"
              value={datos.nombre}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Tu nombre completo"
              required
              disabled={cargando}
            />
          </div>

          {/* DOCUMENTO */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Documento
            </label>

            <input
              type="text"
              name="documento"
              value={datos.documento}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Número de documento"
              disabled={cargando}
            />
          </div>

          {/* CORREO */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Correo electrónico
            </label>

            <input
              type="email"
              name="correo"
              value={datos.correo}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="correo@ejemplo.com"
              required
              disabled={cargando}
            />
          </div>

          {/* TELÉFONO */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Teléfono
            </label>

            <input
              type="tel"
              name="telefono"
              value={datos.telefono}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Tu número de teléfono"
              disabled={cargando}
            />
          </div>

          {/* DIRECCIÓN */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Dirección
            </label>

            <input
              type="text"
              name="direccion"
              value={datos.direccion}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Tu dirección"
              disabled={cargando}
            />
          </div>

          {/* CONTRASEÑA */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Contraseña
            </label>

            <input
              type="password"
              name="password"
              value={datos.password}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Mínimo 8 caracteres"
              minLength={8}
              autoComplete="new-password"
              required
              disabled={cargando}
            />

            {datos.password && (
              <div className="mt-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="flex items-center gap-1 text-sm font-medium text-gray-700">
                    <ShieldCheck size={16} />
                    Seguridad de contraseña
                  </span>

                  <span
                    className={`text-sm font-bold ${
                      seguridad.nivel === 'Débil'
                        ? 'text-red-600'
                        : seguridad.nivel === 'Media'
                        ? 'text-yellow-600'
                        : 'text-green-600'
                    }`}
                  >
                    {seguridad.nivel}
                  </span>
                </div>

                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${seguridad.color}`}
                    style={{
                      width: `${seguridad.porcentaje}%`,
                    }}
                  />
                </div>

                <p className="text-xs text-gray-500 mt-2">
                  {seguridad.mensaje}
                </p>
              </div>
            )}
          </div>

          {/* CONFIRMAR CONTRASEÑA */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Confirmar contraseña
            </label>

            <input
              type="password"
              name="confirmarPassword"
              value={datos.confirmarPassword}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Repite tu contraseña"
              autoComplete="new-password"
              required
              disabled={cargando}
            />
          </div>

          {/* CAPTCHA */}
          <div className="flex justify-center">
            <div className="w-full max-w-[304px]">

              {/* CHECKBOX CAPTCHA MUNDIPETS */}
              <button
                type="button"
                onClick={abrirCaptcha}
                disabled={cargando || captchaVerificado || captchaCargando}
                aria-checked={captchaVerificado}
                role="checkbox"
                className="w-full h-[60px] bg-white border border-[#d3d3d3] rounded-[2px] px-2.5 flex items-center justify-between text-left shadow-sm hover:border-gray-400 transition disabled:cursor-default"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-[22px] h-[22px] shrink-0 border flex items-center justify-center transition ${
                      captchaVerificado
                        ? 'border-green-600 bg-green-600 rounded-sm'
                        : 'border-[#888] bg-white rounded-[1px]'
                    }`}
                  >
                    {captchaVerificado && (
                      <Check
                        size={19}
                        strokeWidth={3}
                        className="text-white"
                      />
                    )}
                  </div>

                  <span className="text-[13px] text-[#222] font-normal whitespace-nowrap">
                    No soy un robot
                  </span>
                </div>

                <div className="flex flex-col items-center justify-center min-w-[65px]">
                  <svg
                    viewBox="0 0 48 48"
                    className="w-[30px] h-[30px]"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M43.6 24.5c0-1.5-.1-2.9-.4-4.3H24v8.1h11a9.4 9.4 0 0 1-4.1 6.2l6.5 5C41.2 35.5 43.6 30.5 43.6 24.5Z"
                    />

                    <path
                      fill="#34A853"
                      d="M24 44c5.5 0 10.1-1.8 13.4-4.9l-6.5-5c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4l-6.7 5.2C9.2 39.5 16.1 44 24 44Z"
                    />

                    <path
                      fill="#FBBC05"
                      d="M12.6 27.7a12 12 0 0 1 0-7.4l-6.7-5.2a20 20 0 0 0 0 17.8l6.7-5.2Z"
                    />

                    <path
                      fill="#EA4335"
                      d="M24 11.9c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4 16.1 4 9.2 8.5 5.9 15.1l6.7 5.2c1.6-4.8 6.1-8.4 11.4-8.4Z"
                    />
                  </svg>

                  <span className="text-[9px] text-gray-600 font-medium leading-tight">
                    MundiPets
                  </span>

                  <span className="text-[7px] text-gray-400 leading-tight">
                    CAPTCHA
                  </span>
                </div>
              </button>

              {/* ESTADO */}
              {captchaVerificado && (
                <div className="mt-2 flex items-center gap-2 text-green-700 text-sm font-medium">
                  <CheckCircle2 size={18} />
                  Verificación completada.
                </div>
              )}

              {!captchaVerificado && (
                <p className="text-xs text-gray-500 mt-2">
                  Haz clic en la casilla para completar la verificación con imágenes.
                </p>
              )}

            </div>
          </div>

          {/* REGISTRAR */}
          <button
            type="submit"
            disabled={cargando || !captchaVerificado}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="flex items-center justify-center gap-2">
              <UserPlus size={19} />
              {cargando ? 'Registrando...' : 'Crear mi cuenta'}
            </span>
          </button>

        </form>

        {/* ENLACES */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            ¿Ya tienes una cuenta?{' '}

            <Link
              to="/login"
              className="text-green-700 font-semibold hover:underline"
            >
              Inicia sesión
            </Link>
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 mt-4 text-sm text-gray-500 hover:text-green-700"
          >
            <ArrowLeft size={16} />
            Volver al inicio
          </Link>
        </div>

      </div>

      {/* VENTANA EMERGENTE DEL CAPTCHA */}
      {captchaAbierto && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-3 py-6">

          <div className="bg-white w-full max-w-md rounded-xl shadow-2xl overflow-hidden max-h-[95vh] flex flex-col">

            {/* ENCABEZADO */}
            <div className="bg-green-700 text-white p-4 flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">
                  Verificación de MundiPets
                </p>

                <h2 className="text-xl font-bold">
                  Selección de imágenes
                </h2>
              </div>

              <button
                type="button"
                onClick={cerrarCaptcha}
                disabled={captchaVerificando}
                className="p-2 hover:bg-green-600 rounded-lg"
                aria-label="Cerrar verificación"
              >
                <X size={23} />
              </button>
            </div>

            {/* INSTRUCCIONES */}
            <div className="p-4 border-b">
              {captcha && (
                <>
                  <p className="text-gray-800 font-semibold">
                    Selecciona las tres imágenes que contienen:
                  </p>

                  <p className="text-xl font-bold capitalize text-green-700 mt-1">
                    {captcha.objetivo}
                  </p>
                </>
              )}

              <p className="text-xs text-gray-500 mt-2">
                Selecciona exactamente tres fotografías y pulsa Verificar.
              </p>
            </div>

            {/* CONTENIDO */}
            <div className="p-4 overflow-y-auto">

              {captchaCargando ? (
                <div className="py-12 text-center">
                  <RefreshCw
                    size={30}
                    className="animate-spin text-green-700 mx-auto"
                  />

                  <p className="text-sm text-gray-500 mt-3">
                    Cargando fotografías...
                  </p>
                </div>
              ) : captchaError && !captcha ? (
                <div className="text-center py-8">
                  <p className="text-sm text-red-600 mb-3">
                    {captchaError}
                  </p>

                  <button
                    type="button"
                    onClick={() => cargarCaptcha()}
                    className="text-green-700 font-semibold text-sm"
                  >
                    Intentar nuevamente
                  </button>
                </div>
              ) : captcha ? (
                <>
                  {/* CUADRÍCULA DE NUEVE FOTOGRAFÍAS */}
                  <div className="grid grid-cols-3 gap-2">
                    {captcha.imagenes.map((imagen, indice) => {
                      const seleccionada =
                        seleccionCaptcha.includes(imagen.id);

                      const imagenFallida =
                        imagenesFallidas.includes(imagen.id);

                      const limiteAlcanzado =
                        seleccionCaptcha.length >= 3 &&
                        !seleccionada;

                      return (
                        <button
                          key={imagen.id}
                          type="button"
                          onClick={() =>
                            manejarSeleccionCaptcha(imagen.id)
                          }
                          disabled={
                            captchaVerificando ||
                            captchaCargando ||
                            limiteAlcanzado ||
                            imagenFallida
                          }
                          aria-pressed={seleccionada}
                          aria-label={`Fotografía ${indice + 1}`}
                          className={`relative aspect-square overflow-hidden rounded-lg border-4 transition ${
                            seleccionada
                              ? 'border-green-600'
                              : 'border-transparent hover:border-green-300'
                          } ${
                            limiteAlcanzado || imagenFallida
                              ? 'cursor-not-allowed'
                              : 'cursor-pointer'
                          }`}
                        >
                          {!imagenFallida ? (
                            <img
                              src={`/captcha/${imagen.id}.png`}
                              alt={`Imagen de verificación ${indice + 1}`}
                              className="w-full h-full object-cover"
                              draggable="false"
                              onError={() => {
                                setImagenesFallidas((anterior) =>
                                  anterior.includes(imagen.id)
                                    ? anterior
                                    : [...anterior, imagen.id],
                                );
                              }}
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-100 flex flex-col items-center justify-center text-gray-500 p-1">
                              <ImageOff size={24} />
                              <span className="text-[10px] text-center mt-1">
                                Imagen no encontrada
                              </span>
                              <span className="text-[9px] text-center break-all">
                                {imagen.id}.png
                              </span>
                            </div>
                          )}

                          {seleccionada && (
                            <div className="absolute top-1 right-1 bg-green-600 text-white rounded-full w-7 h-7 flex items-center justify-center shadow">
                              <Check size={19} />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {captchaError && (
                    <p className="text-sm text-red-600 mt-3">
                      {captchaError}
                    </p>
                  )}

                  <p className="text-xs text-gray-500 mt-3">
                    Imágenes seleccionadas: {seleccionCaptcha.length} de 3
                  </p>

                  {imagenesFallidas.length > 0 && (
                    <p className="text-xs text-red-600 mt-2">
                      Hay imágenes que no se pudieron cargar. Revisa que sus archivos estén dentro de public/captcha.
                    </p>
                  )}
                </>
              ) : null}

            </div>

            {/* BOTONES */}
            <div className="border-t p-4 flex items-center justify-between gap-3">

              <button
                type="button"
                onClick={() => cargarCaptcha()}
                disabled={captchaCargando || captchaVerificando}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-green-700 disabled:opacity-50"
              >
                <RefreshCw size={17} />
                Cambiar imágenes
              </button>

              <button
                type="button"
                onClick={verificarCaptcha}
                disabled={
                  !captcha ||
                  captchaCargando ||
                  captchaVerificando ||
                  seleccionCaptcha.length !== 3 ||
                  imagenesFallidas.length > 0
                }
                className="bg-green-700 text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-green-800 disabled:opacity-50"
              >
                {captchaVerificando
                  ? 'Verificando...'
                  : 'Verificar'}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
