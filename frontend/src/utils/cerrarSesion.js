
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

export async function cerrarSesionSistema(navigate, destino = '/') {
  try {
    const sesion = sessionStorage.getItem('usuarioAutenticado');

    if (sesion) {
      const usuario = JSON.parse(sesion);

      const respuesta = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          usuarioId: usuario.id,
        }),
      });

      if (!respuesta.ok) {
        throw new Error('No se pudo registrar la salida.');
      }

      alert('Sesión cerrada correctamente.');
    }
  } catch (error) {
    alert('La sesión se cerrará, pero no se pudo registrar la salida.');
  } finally {
    sessionStorage.removeItem('usuarioAutenticado');
    navigate(destino);
  }
}
