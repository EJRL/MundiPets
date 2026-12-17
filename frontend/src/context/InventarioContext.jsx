
import {
  createContext,
  useEffect,
  useState
} from 'react';

export const InventarioContext = createContext(null);

// DIRECCIONES DEL BACKEND

// DIRECCIÓN DEL BACKEND
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

const API_PRODUCTOS = `${API_BASE_URL}/productos`;
const API_MASCOTAS = `${API_BASE_URL}/mascotas`;
const API_CLIENTES = `${API_BASE_URL}/clientes`;
const API_VENTAS = `${API_BASE_URL}/ventas`;
const API_FACTURAS = `${API_BASE_URL}/facturas`;

// CATEGORÍAS
const categoriasIDs = {
  Alimentos: 1,
  Juguetes: 2,
  Accesorios: 3,
  Higiene: 4,
  Medicamentos: 5,
  Otros: 6
};

// NORMALIZAR PRODUCTOS
function normalizarProducto(producto) {
  return {
    id: Number(producto.id),
    nombre: producto.nombre,
    categoria:
      producto.categoria ||
      Object.keys(categoriasIDs).find(
        (nombre) =>
          categoriasIDs[nombre] === Number(producto.categoria_id)
      ) ||
      'Otros',
    categoria_id: Number(producto.categoria_id),
    precio: Number(producto.precio),
    stock: Number(producto.stock),
    descripcion: producto.descripcion || '',
    imagen: producto.imagen || '',
    estado: producto.estado
  };
}

// NORMALIZAR MASCOTAS
function normalizarMascota(mascota) {
  return {
    id: Number(mascota.id),
    cliente_id: mascota.cliente_id
      ? Number(mascota.cliente_id)
      : null,
    nombre: mascota.nombre || '',
    especie: mascota.especie || '',
    raza: mascota.raza || '',
    edad: mascota.edad || '',
    sexo: mascota.sexo || '',
    descripcion: mascota.descripcion || '',
    imagen: mascota.imagen || '',
    estado: mascota.estado || 'Disponible',
    fecha_registro: mascota.fecha_registro || null
  };
}

// NORMALIZAR CLIENTES
function normalizarCliente(cliente) {
  return {
    id: Number(cliente.id),
    nombre: cliente.nombre || '',
    documento: cliente.documento || '',
    correo: cliente.correo || cliente.email || '',
    telefono: cliente.telefono || '',
    direccion: cliente.direccion || '',
    fecha: cliente.fecha || cliente.fecha_registro || ''
  };
}

// PROCESAR RESPUESTAS DEL SERVIDOR
async function procesarRespuesta(respuesta) {
  let datos;

  try {
    datos = await respuesta.json();
  } catch {
    datos = null;
  }

  if (!respuesta.ok) {
    throw new Error(
      datos?.message ||
      datos?.mensaje ||
      'Ocurrió un error al comunicarse con el servidor.'
    );
  }

  return datos;
}

export function InventarioProvider({ children }) {

  // ==============================
  // PRODUCTOS
  // ==============================

  const [productos, setProductos] = useState([]);
  const [productosCargando, setProductosCargando] = useState(true);
  const [productosError, setProductosError] = useState('');

  async function cargarProductos() {
    setProductosCargando(true);
    setProductosError('');

    try {
      const respuesta = await fetch(API_PRODUCTOS);
      const datos = await procesarRespuesta(respuesta);

      setProductos(datos.map(normalizarProducto));
    } catch (error) {
      console.error('Error al cargar productos:', error);
      setProductosError(error.message);
    } finally {
      setProductosCargando(false);
    }
  }

  async function crearProducto(datos) {
    const categoriaID = categoriasIDs[datos.categoria];

    if (!categoriaID) {
      throw new Error('La categoría seleccionada no es válida.');
    }

    const respuesta = await fetch(API_PRODUCTOS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nombre: datos.nombre,
        categoria_id: categoriaID,
        precio: Number(datos.precio),
        stock: Number(datos.stock),
        descripcion: datos.descripcion || '',
        imagen: datos.imagen || ''
      })
    });

    const productoCreado = await procesarRespuesta(respuesta);
    const productoNormalizado = normalizarProducto(productoCreado);

    setProductos((anteriores) => [
      productoNormalizado,
      ...anteriores
    ]);

    return productoNormalizado;
  }

  async function actualizarProducto(id, datos) {
    const categoriaID = categoriasIDs[datos.categoria];

    if (!categoriaID) {
      throw new Error('La categoría seleccionada no es válida.');
    }

    const respuesta = await fetch(`${API_PRODUCTOS}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nombre: datos.nombre,
        categoria_id: categoriaID,
        precio: Number(datos.precio),
        stock: Number(datos.stock),
        descripcion: datos.descripcion || '',
        imagen: datos.imagen || ''
      })
    });

    const productoActualizado = await procesarRespuesta(respuesta);
    const productoNormalizado = normalizarProducto(productoActualizado);

    setProductos((anteriores) =>
      anteriores.map((producto) =>
        producto.id === Number(id)
          ? productoNormalizado
          : producto
      )
    );

    return productoNormalizado;
  }
async function eliminarProducto(id) {
  const respuesta = await fetch(`${API_PRODUCTOS}/${id}`, {
    method: 'DELETE'
  });

  await procesarRespuesta(respuesta);

  setProductos((anteriores) =>
    anteriores.map((producto) =>
      producto.id === Number(id)
        ? { ...producto, estado: 'Inactivo' }
        : producto
    )
  );
}


  // ==============================
  // MASCOTAS
  // ==============================

  const [mascotas, setMascotas] = useState([]);
  const [mascotasCargando, setMascotasCargando] = useState(true);
  const [mascotasError, setMascotasError] = useState('');

  async function cargarMascotas() {
    setMascotasCargando(true);
    setMascotasError('');

    try {
      const respuesta = await fetch(API_MASCOTAS);
      const datos = await procesarRespuesta(respuesta);

      setMascotas(datos.map(normalizarMascota));
    } catch (error) {
      console.error('Error al cargar mascotas:', error);
      setMascotasError(error.message);
    } finally {
      setMascotasCargando(false);
    }
  }

  async function crearMascota(datos) {
    const respuesta = await fetch(API_MASCOTAS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        cliente_id: datos.cliente_id || null,
        nombre: datos.nombre,
        especie: datos.especie,
        raza: datos.raza || '',
        edad: datos.edad || '',
        sexo: datos.sexo || '',
        descripcion: datos.descripcion || '',
        imagen: datos.imagen || '',
        estado: datos.estado || 'Disponible'
      })
    });

    const mascotaCreada = await procesarRespuesta(respuesta);
    const mascotaNormalizada = normalizarMascota(mascotaCreada);

    setMascotas((anteriores) => [
      mascotaNormalizada,
      ...anteriores
    ]);

    return mascotaNormalizada;
  }

  async function actualizarMascota(id, datos) {
    const respuesta = await fetch(`${API_MASCOTAS}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        cliente_id: datos.cliente_id || null,
        nombre: datos.nombre,
        especie: datos.especie,
        raza: datos.raza || '',
        edad: datos.edad || '',
        sexo: datos.sexo || '',
        descripcion: datos.descripcion || '',
        imagen: datos.imagen || '',
        estado: datos.estado
      })
    });

    const mascotaActualizada = await procesarRespuesta(respuesta);
    const mascotaNormalizada = normalizarMascota(mascotaActualizada);

    setMascotas((anteriores) =>
      anteriores.map((mascota) =>
        mascota.id === Number(id)
          ? mascotaNormalizada
          : mascota
      )
    );

    return mascotaNormalizada;
  }

  async function eliminarMascota(id) {
    const respuesta = await fetch(`${API_MASCOTAS}/${id}`, {
      method: 'DELETE'
    });

    await procesarRespuesta(respuesta);

    setMascotas((anteriores) =>
      anteriores.filter(
        (mascota) => mascota.id !== Number(id)
      )
    );
  }

  // ==============================
  // CLIENTES
  // ==============================

  const [clientes, setClientes] = useState([]);
  const [clientesCargando, setClientesCargando] = useState(true);
  const [clientesError, setClientesError] = useState('');

  async function cargarClientes() {
    setClientesCargando(true);
    setClientesError('');

    try {
      const respuesta = await fetch(API_CLIENTES);
      const datos = await procesarRespuesta(respuesta);

      setClientes(datos.map(normalizarCliente));
    } catch (error) {
      console.error('Error al cargar clientes:', error);
      setClientesError(error.message);
    } finally {
      setClientesCargando(false);
    }
  }

  async function crearCliente(datos) {
    const respuesta = await fetch(API_CLIENTES, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nombre: datos.nombre,
        documento: datos.documento || null,
        correo: datos.correo || null,
        telefono: datos.telefono || '',
        direccion: datos.direccion || ''
      })
    });

    const clienteCreado = await procesarRespuesta(respuesta);

    await cargarClientes();

    return normalizarCliente(clienteCreado);
  }

  async function actualizarCliente(id, datos) {
    const respuesta = await fetch(`${API_CLIENTES}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nombre: datos.nombre,
        documento: datos.documento || null,
        correo: datos.correo || null,
        telefono: datos.telefono || '',
        direccion: datos.direccion || ''
      })
    });

    const clienteActualizado = await procesarRespuesta(respuesta);
    const clienteNormalizado = normalizarCliente(clienteActualizado);

    setClientes((anteriores) =>
      anteriores.map((cliente) =>
        cliente.id === Number(id)
          ? clienteNormalizado
          : cliente
      )
    );

    return clienteNormalizado;
  }

  async function eliminarCliente(id) {
    const respuesta = await fetch(`${API_CLIENTES}/${id}`, {
      method: 'DELETE'
    });

    await procesarRespuesta(respuesta);

    setClientes((anteriores) =>
      anteriores.filter(
        (cliente) => cliente.id !== Number(id)
      )
    );
  }

  // ==============================
  // VENTAS
  // ==============================

  const [ventas, setVentas] = useState([]);
  const [cargandoVentas, setCargandoVentas] = useState(false);

  async function cargarVentas() {
    setCargandoVentas(true);

    try {
      const respuesta = await fetch(API_VENTAS);
      const datos = await procesarRespuesta(respuesta);

      const ventasNormalizadas = datos.map((venta) => {
        const clienteAPI = venta.cliente;

        const nombreCliente =
          typeof clienteAPI === 'object'
            ? clienteAPI?.nombre || 'Cliente no registrado'
            : clienteAPI || 'Cliente no registrado';

        const items = (venta.productos || []).map((item) => ({
          ...item,
          id: Number(item.producto_id),
          producto_id: Number(item.producto_id),
          productoId: Number(item.producto_id),
          nombre: item.producto || item.nombre || 'Producto',
          cantidad: Number(item.cantidad),
          precio: Number(item.precio_unitario),
          subtotal: Number(item.subtotal)
        }));

        return {
          ...venta,
          id: Number(venta.id),
          clienteId: venta.cliente_id
            ? Number(venta.cliente_id)
            : null,
          trabajadorId: venta.trabajador_id
            ? Number(venta.trabajador_id)
            : null,
          numero: `V-${String(venta.id).padStart(3, '0')}`,
          cliente: nombreCliente,
          datosCliente:
            typeof clienteAPI === 'object'
              ? clienteAPI
              : { nombre: nombreCliente },
          fecha: venta.fecha,
          total: Number(venta.total),
          estado: venta.estado,
          origen: venta.origen,
          items,
          productos: items,
          productosTexto: items
            .map((item) => `${item.nombre} x${item.cantidad}`)
            .join(', ')
        };
      });

      setVentas(ventasNormalizadas);

      return ventasNormalizadas;
    } catch (error) {
      console.error('Error al cargar ventas:', error);
      throw error;
    } finally {
      setCargandoVentas(false);
    }
  }

  async function crearVenta(datos) {
    const respuesta = await fetch(API_VENTAS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        cliente_id: datos.cliente_id ?? datos.clienteId ?? null,
        trabajador_id: datos.trabajador_id ?? datos.trabajadorId ?? null,
        origen: datos.origen || 'Presencial',
        estado: datos.estado || 'Completada',
        productos: datos.productos || []
      })
    });

    const resultado = await procesarRespuesta(respuesta);

    await cargarVentas();

    return resultado;
  }

  // ==============================
  // FACTURAS
  // ==============================

  const [facturas, setFacturas] = useState([]);

  async function cargarFacturas() {
    try {
      const respuesta = await fetch(API_FACTURAS);
      const datos = await procesarRespuesta(respuesta);

      const facturasNormalizadas = datos.map((factura) => ({
        ...factura,
        id: Number(factura.id),
        clienteId: Number(factura.cliente_id),
        ventaId: factura.venta_id
          ? Number(factura.venta_id)
          : null,
        numero: factura.numero,
        subtotal: Number(factura.subtotal),
        total: Number(factura.total),
        estado: factura.estado,
        productos: (factura.productos || []).map((item) => ({
          ...item,
          nombre:
            item.nombre ||
            item.producto ||
            item.descripcion ||
            'Producto',
          cantidad: Number(item.cantidad),
          precio: Number(item.precio_unitario),
          subtotal: Number(item.subtotal)
        }))
      }));

      setFacturas(facturasNormalizadas);

      return facturasNormalizadas;
    } catch (error) {
      console.error('Error al cargar facturas:', error);
      throw error;
    }
  }

  async function crearFactura(datos) {
    const respuesta = await fetch(API_FACTURAS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        cliente_id: Number(datos.cliente_id ?? datos.clienteId),
        venta_id: Number(datos.venta_id ?? datos.ventaId)
      })
    });

    const resultado = await procesarRespuesta(respuesta);

    await cargarFacturas();

    return resultado;
  }

  // ==============================
  // CARGAR DATOS AL INICIAR
  // ==============================

  useEffect(() => {
    cargarProductos();
    cargarMascotas();
    cargarClientes();
    cargarVentas();
    cargarFacturas();
  }, []);

  // ==============================
  // PROVEEDOR
  // ==============================

  return (
    <InventarioContext.Provider
      value={{
        // PRODUCTOS
        productos,
        setProductos,
        productosCargando,
        productosError,
        cargarProductos,
        crearProducto,
        actualizarProducto,
        eliminarProducto,

        // MASCOTAS
        mascotas,
        setMascotas,
        mascotasCargando,
        mascotasError,
        cargarMascotas,
        crearMascota,
        actualizarMascota,
        eliminarMascota,

        // CLIENTES
        clientes,
        setClientes,
        clientesCargando,
        clientesError,
        cargarClientes,
        crearCliente,
        actualizarCliente,
        eliminarCliente,

        // VENTAS
        ventas,
        setVentas,
        cargandoVentas,
        cargarVentas,
        crearVenta,

        // FACTURAS
        facturas,
        setFacturas,
        cargarFacturas,
        crearFactura
      }}
    >
      {children}
    </InventarioContext.Provider>
  );
}
