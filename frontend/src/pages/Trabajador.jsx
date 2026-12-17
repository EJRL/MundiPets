import { useEffect, useState } from 'react';
import {
  ShoppingCart,
  Package,
  ClipboardList,
  PawPrint,
  LogOut,
  Plus,
  Trash2,
  Search,
  AlertTriangle,
  CheckCircle,
  History,
  Bell,
  Pencil,
  X,
  XCircle,
  User,
  UserPlus,
  Printer
} from 'lucide-react';
import { useInventario } from '../context/useInventario';
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');
import { cerrarSesionSistema } from '../utils/cerrarSesion';
function Trabajador() {
  const {
    productos = [],
    ventas = [],
    clientes = [],
    facturas = [],
    crearCliente,
    crearVenta,
    crearFactura,
    cargarProductos,
    cargarVentas,
    cargarFacturas
  } = useInventario();

  const [seccion, setSeccion] = useState('ventas');
  const [busqueda, setBusqueda] = useState('');
  const [busquedaCliente, setBusquedaCliente] = useState('');

  const [productoSeleccionado, setProductoSeleccionado] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [carrito, setCarrito] = useState([]);

  const [cliente, setCliente] = useState('');
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);

  const [mostrarNuevoCliente, setMostrarNuevoCliente] = useState(false);
  const [registrandoVenta, setRegistrandoVenta] = useState(false);

  const [nuevoCliente, setNuevoCliente] = useState({
    nombre: '',
    documento: '',
    correo: '',
    telefono: '',
    direccion: ''
  });

  const [ventaModificar, setVentaModificar] = useState(null);

  // CARGAR INFORMACIÓN DEL SISTEMA
  useEffect(() => {
    async function cargarDatos() {
      try {
        await Promise.all([
          cargarProductos(),
          cargarVentas(),
          cargarFacturas()
        ]);
      } catch (error) {
        console.error('Error al cargar información:', error);
      }
    }

    cargarDatos();
  }, []);

  // PRODUCTO SELECCIONADO
  const productoActual = productos.find(
    (producto) => Number(producto.id) === Number(productoSeleccionado)
  );

  // TOTAL DE LA VENTA
  const total = carrito.reduce(
    (suma, item) => suma + Number(item.precio) * Number(item.cantidad),
    0
  );

  // ALERTAS DE INVENTARIO
  const productosAgotados = productos.filter(
    (producto) => Number(producto.stock) <= 0
  );

  const productosStockBajo = productos.filter(
    (producto) =>
      Number(producto.stock) > 0 && Number(producto.stock) <= 5
  );

  // BUSCAR PRODUCTOS
  const productosFiltrados = productos.filter((producto) =>
    (producto.nombre || '').toLowerCase().includes(busqueda.toLowerCase())
  );

  // BUSCAR CLIENTES
  const clientesFiltrados = clientes.filter((c) =>
    `${c.nombre || ''} ${c.documento || ''}`
      .toLowerCase()
      .includes(busquedaCliente.toLowerCase().trim())
  );

  // ESCAPAR TEXTO PARA IMPRESIÓN
  function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, (caracter) => {
      const entidades = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      };

      return entidades[caracter];
    });
  }

  // IMPRIMIR FACTURA
  function imprimirFactura(factura) {
    if (!factura) {
      alert('No se encontró la factura.');
      return;
    }

    const ventana = window.open('', '_blank', 'width=850,height=700');

    if (!ventana) {
      alert(
        'El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes para este sitio.'
      );
      return;
    }

    const datosCliente =
      typeof factura.cliente === 'object'
        ? factura.cliente
        : {
            nombre: factura.cliente || 'No registrado',
            documento: factura.documento || '',
            correo: factura.correo || '',
            telefono: factura.telefono || '',
            direccion: factura.direccion || ''
          };

    const productosFactura = factura.productos || [];

    const filasProductos = productosFactura.map((item) => `
      <tr>
        <td>${escaparHTML(
          item.nombre || item.descripcion || item.producto || 'Producto'
        )}</td>
        <td class="center">${Number(item.cantidad) || 0}</td>
        <td class="right">
          Bs ${Number(item.precio ?? item.precio_unitario ?? 0).toFixed(2)}
        </td>
        <td class="right">Bs ${Number(item.subtotal || 0).toFixed(2)}</td>
      </tr>
    `).join('');

    const fecha = factura.fecha
      ? new Date(factura.fecha).toLocaleString('es-BO')
      : 'No registrada';

    ventana.document.write(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>Factura ${escaparHTML(factura.numero)}</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, sans-serif;
            color: #333;
            padding: 35px;
            max-width: 800px;
            margin: auto;
          }

          .encabezado {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 3px solid #2563eb;
            padding-bottom: 20px;
          }

          h1 {
            color: #2563eb;
            margin: 0 0 8px;
          }

          h2 {
            font-size: 21px;
            margin: 0;
          }

          .numero {
            text-align: right;
          }

          .numero strong {
            font-size: 22px;
            color: #2563eb;
          }

          .seccion {
            margin-top: 25px;
          }

          .seccion h3 {
            color: #2563eb;
            border-bottom: 1px solid #ddd;
            padding-bottom: 8px;
          }

          .datos p {
            margin: 7px 0;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
          }

          th {
            background: #eff6ff;
            color: #1e40af;
          }

          th, td {
            padding: 12px 8px;
            border-bottom: 1px solid #ddd;
            text-align: left;
          }

          .center {
            text-align: center;
          }

          .right {
            text-align: right;
          }

          .total {
            text-align: right;
            font-size: 22px;
            font-weight: bold;
            margin-top: 25px;
            color: #1e40af;
          }

          .aviso {
            margin-top: 35px;
            padding: 15px;
            background: #fef3c7;
            border: 1px solid #f59e0b;
            color: #92400e;
            text-align: center;
            font-size: 12px;
          }

          .pie {
            text-align: center;
            margin-top: 30px;
            color: #777;
            font-size: 12px;
          }

          @media print {
            body {
              padding: 15px;
            }
          }
        </style>
      </head>

      <body>
        <div class="encabezado">
          <div>
            <h1>MundiPets</h1>
            <h2>Comprobante de venta</h2>
            <p>Productos y servicios para mascotas</p>
          </div>

          <div class="numero">
            <strong>${escaparHTML(factura.numero)}</strong>
            <p>Venta: ${escaparHTML(factura.numeroVenta || factura.ventaId || 'N/A')}</p>
            <p>${escaparHTML(fecha)}</p>
          </div>
        </div>

        <div class="seccion datos">
          <h3>Datos del cliente</h3>
          <p><strong>Nombre:</strong> ${escaparHTML(datosCliente.nombre || 'No registrado')}</p>
          <p><strong>CI:</strong> ${escaparHTML(datosCliente.documento || 'No registrado')}</p>
          <p><strong>Teléfono:</strong> ${escaparHTML(datosCliente.telefono || 'No registrado')}</p>
          <p><strong>Correo:</strong> ${escaparHTML(datosCliente.correo || datosCliente.email || 'No registrado')}</p>
          <p><strong>Dirección:</strong> ${escaparHTML(datosCliente.direccion || 'No registrada')}</p>
        </div>

        <div class="seccion">
          <h3>Detalle de productos</h3>

          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th class="center">Cantidad</th>
                <th class="right">Precio</th>
                <th class="right">Subtotal</th>
              </tr>
            </thead>

            <tbody>
              ${filasProductos}
            </tbody>
          </table>
        </div>

        <div class="total">
          TOTAL: Bs ${Number(factura.total || 0).toFixed(2)}
        </div>

        <div class="seccion">
          <p><strong>Vendedor:</strong> ${escaparHTML(factura.vendedor || 'Trabajador')}</p>
          <p><strong>Origen:</strong> ${escaparHTML(factura.origen || 'Presencial')}</p>
        </div>

        <div class="aviso">
          DOCUMENTO SIMULADO PARA FINES ACADÉMICOS.
          No constituye una factura fiscal autorizada por el Servicio de Impuestos Nacionales (SIN).
        </div>

        <div class="pie">
          Gracias por confiar en MundiPets.
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);

    ventana.document.close();
  }

  // SELECCIONAR CLIENTE
  function seleccionarCliente(c) {
    setClienteSeleccionado(c);
    setCliente(c.nombre);
    setBusquedaCliente('');
    setMostrarNuevoCliente(false);

    setNuevoCliente({
      nombre: '',
      documento: '',
      correo: '',
      telefono: '',
      direccion: ''
    });
  }

  // LIMPIAR CLIENTE
  function limpiarCliente() {
    setClienteSeleccionado(null);
    setCliente('');
    setBusquedaCliente('');
  }

  // ACTUALIZAR FORMULARIO DE CLIENTE
  function cambiarDatoCliente(e) {
    const { name, value } = e.target;

    setNuevoCliente((anterior) => ({
      ...anterior,
      [name]: value
    }));
  }

  // REGISTRAR CLIENTE NUEVO
  async function registrarNuevoCliente() {
    if (!nuevoCliente.nombre.trim()) {
      alert('Ingresa el nombre del cliente.');
      return;
    }

    if (!nuevoCliente.documento.trim()) {
      alert('Ingresa el documento del cliente.');
      return;
    }

    const existeCliente = clientes.some(
      (c) =>
        c.documento?.toLowerCase() ===
        nuevoCliente.documento.trim().toLowerCase()
    );

    if (existeCliente) {
      alert('Ya existe un cliente con ese documento.');
      return;
    }

    try {
      const clienteCreado = await crearCliente({
        nombre: nuevoCliente.nombre.trim(),
        documento: nuevoCliente.documento.trim(),
        correo: nuevoCliente.correo.trim(),
        telefono: nuevoCliente.telefono.trim(),
        direccion: nuevoCliente.direccion.trim()
      });

      seleccionarCliente(clienteCreado);

      alert('¡Cliente registrado correctamente en MySQL!');
    } catch (error) {
      console.error('Error al registrar cliente:', error);
      alert(error.message || 'No se pudo registrar el cliente.');
    }
  }

  // AGREGAR PRODUCTO AL CARRITO
  function agregarProducto() {
    if (!productoActual) {
      alert('Selecciona un producto.');
      return;
    }

    const cantidadIngresada = Number(cantidad);

    if (!Number.isInteger(cantidadIngresada) || cantidadIngresada <= 0) {
      alert('Ingresa una cantidad válida.');
      return;
    }

    if (Number(productoActual.stock) <= 0) {
      alert('Este producto está agotado.');
      return;
    }

    const existente = carrito.find(
      (item) => Number(item.id) === Number(productoActual.id)
    );

    const cantidadActual = existente ? existente.cantidad : 0;
    const nuevaCantidad = cantidadActual + cantidadIngresada;

    if (nuevaCantidad > Number(productoActual.stock)) {
      alert(
        `Stock insuficiente. Solo hay ${productoActual.stock} unidades disponibles.`
      );
      return;
    }

    if (existente) {
      setCarrito((anterior) =>
        anterior.map((item) =>
          Number(item.id) === Number(productoActual.id)
            ? { ...item, cantidad: nuevaCantidad }
            : item
        )
      );
    } else {
      setCarrito((anterior) => [
        ...anterior,
        {
          id: Number(productoActual.id),
          nombre: productoActual.nombre,
          precio: Number(productoActual.precio),
          cantidad: cantidadIngresada
        }
      ]);
    }

    setCantidad(1);
    alert('Producto agregado a la venta.');
  }

  // ELIMINAR PRODUCTO DEL CARRITO
  function eliminarDelCarrito(id) {
    setCarrito((anterior) =>
      anterior.filter((item) => Number(item.id) !== Number(id))
    );
  }

  // REGISTRAR VENTA PRESENCIAL EN MYSQL
  async function registrarVenta() {
    if (registrandoVenta) return;

    if (!clienteSeleccionado) {
      alert('Primero selecciona un cliente registrado o registra uno nuevo.');
      return;
    }

    if (carrito.length === 0) {
      alert('Agrega al menos un producto a la venta.');
      return;
    }

    for (const item of carrito) {
      const producto = productos.find(
        (p) => Number(p.id) === Number(item.id)
      );

      if (!producto || Number(producto.stock) < Number(item.cantidad)) {
        alert(
          `No hay suficiente stock de ${item.nombre}. Actualiza la venta.`
        );
        return;
      }
    }

    setRegistrandoVenta(true);

    let ventaRegistrada = false;

    try {
      // 1. CREAR VENTA EN MYSQL
      const resultadoVenta = await crearVenta({
        cliente_id: Number(clienteSeleccionado.id),
        origen: 'Presencial',
        estado: 'Completada',
        productos: carrito.map((item) => ({
          producto_id: Number(item.id),
          cantidad: Number(item.cantidad)
        }))
      });

      if (!resultadoVenta || !resultadoVenta.id) {
        throw new Error(
          'El servidor no devolvió el identificador de la venta.'
        );
      }

      ventaRegistrada = true;

      const ventaId = Number(resultadoVenta.id);

      // 2. CREAR FACTURA EN MYSQL
      let resultadoFactura;

      try {
        resultadoFactura = await crearFactura({
          cliente_id: Number(clienteSeleccionado.id),
          venta_id: ventaId
        });
      } catch (errorFactura) {
        console.error('Error al generar factura:', errorFactura);

        await Promise.all([
          cargarVentas(),
          cargarProductos(),
          cargarFacturas()
        ]);

        alert(
          `La venta se registró correctamente con el ID ${ventaId}, ` +
          `pero no se pudo generar la factura.\n\n` +
          `${errorFactura.message || 'Error al generar la factura.'}`
        );

        limpiarCliente();
        setCarrito([]);
        setProductoSeleccionado('');
        setCantidad(1);
        setSeccion('historial');

        return;
      }

      if (!resultadoFactura || !resultadoFactura.id || !resultadoFactura.numero) {
        await Promise.all([
          cargarVentas(),
          cargarFacturas(),
          cargarProductos()
        ]);

        alert(
          `La venta ${ventaId} se registró, pero el contexto no devolvió los datos de la factura. Revisa la conexión de crearFactura() en InventarioContext.jsx.`
        );

        setSeccion('historial');
        return;
      }

      // 3. ACTUALIZAR DATOS DESDE MYSQL
      await Promise.all([
        cargarVentas(),
        cargarFacturas(),
        cargarProductos()
      ]);

      // 4. PREPARAR FACTURA PARA IMPRIMIR
      const facturaParaImprimir = {
        id: resultadoFactura.id,
        numero: resultadoFactura.numero,
        ventaId,
        numeroVenta: `V-${String(ventaId).padStart(3, '0')}`,
        fecha: new Date().toISOString(),
        cliente: {
          nombre: clienteSeleccionado.nombre,
          documento: clienteSeleccionado.documento || '',
          correo: clienteSeleccionado.correo || '',
          telefono: clienteSeleccionado.telefono || '',
          direccion: clienteSeleccionado.direccion || ''
        },
        productos: carrito.map((item) => ({
          nombre: item.nombre,
          cantidad: Number(item.cantidad),
          precio: Number(item.precio),
          subtotal: Number(item.precio) * Number(item.cantidad)
        })),
        total: Number(resultadoFactura.total),
        vendedor: 'Trabajador',
        origen: 'Presencial',
        estado: 'Emitida'
      };

      alert(
        `¡Venta registrada correctamente!\n` +
        `Venta: ${facturaParaImprimir.numeroVenta}\n` +
        `Factura: ${facturaParaImprimir.numero}`
      );

      // 5. IMPRIMIR
      imprimirFactura(facturaParaImprimir);

      // 6. LIMPIAR FORMULARIO
      limpiarCliente();
      setCarrito([]);
      setProductoSeleccionado('');
      setCantidad(1);
      setSeccion('historial');

    } catch (error) {
      console.error('Error al registrar venta:', error);

      if (ventaRegistrada) {
        alert(
          'La venta ya se registró en MySQL, pero ocurrió un problema al completar el proceso. Revisa el historial antes de volver a intentarlo para evitar duplicar la venta.'
        );

        try {
          await Promise.all([
            cargarVentas(),
            cargarFacturas(),
            cargarProductos()
          ]);
        } catch (errorCarga) {
          console.error('Error al actualizar información:', errorCarga);
        }

        setSeccion('historial');
      } else {
        alert(
          error.message ||
          'No se pudo registrar la venta. Verifica los datos e inténtalo nuevamente.'
        );
      }
    } finally {
      setRegistrandoVenta(false);
    }
  }

  // IDENTIFICAR RESERVAS WEB PENDIENTES
  function esReservaWebPendiente(venta) {
    return (
      venta.estado === 'Pendiente' &&
      venta.origen === 'Web'
    );
  }

  // LA CONFIRMACIÓN WEB NECESITA UN ENDPOINT PATCH
async function confirmarPedidoWeb(venta) {
  if (!venta?.id) {
    alert('No se pudo identificar la reserva.');
    return;
  }

  const confirmar = window.confirm(
    `¿Confirmas el pago y la entrega de la reserva V-${venta.id}?`
  );

  if (!confirmar) return;

  try {
    const respuesta = await fetch(
      `${API_BASE_URL}/ventas/${venta.id}/estado`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          estado: 'Completada',
        }),
      }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(
        Array.isArray(datos.message)
          ? datos.message.join(', ')
          : datos.message || 'No se pudo confirmar la reserva.'
      );
    }

    await cargarVentas();
    await cargarProductos();

    alert('Reserva confirmada. El inventario fue actualizado.');

  } catch (error) {
    alert(error.message || 'Error al confirmar la reserva.');
  }
}

async function cancelarReserva(venta) {
  if (!venta?.id) {
    alert('No se pudo identificar la reserva.');
    return;
  }

  const confirmar = window.confirm(
    `¿Deseas cancelar la reserva V-${venta.id}?`
  );

  if (!confirmar) return;

  try {
    const respuesta = await fetch(
      `${API_BASE_URL}/ventas/${venta.id}/estado`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          estado: 'Cancelada',
        }),
      }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(
        Array.isArray(datos.message)
          ? datos.message.join(', ')
          : datos.message || 'No se pudo cancelar la reserva.'
      );
    }

    await cargarVentas();
    await cargarProductos();

    alert('Reserva cancelada correctamente.');

  } catch (error) {
    alert(error.message || 'Error al cancelar la reserva.');
  }
}
  // LA CANCELACIÓN WEB NECESITA UN ENDPOINT PATCH


  // BUSCAR FACTURA DE UNA VENTA
  function obtenerFacturaVenta(venta) {
    return facturas.find(
      (factura) =>
        Number(factura.ventaId ?? factura.venta_id) === Number(venta.id)
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* ENCABEZADO */}
      <header className="bg-white shadow-sm px-6 md:px-8 py-5 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <PawPrint className="text-blue-600" size={30} />
          <h1 className="text-2xl font-bold text-blue-600">
            MundiPets
          </h1>
        </div>

        <button
          onClick={() => cerrarSesionSistema(
            (ruta) => {
              window.location.href = ruta;
            },
            '/login-personal'
          )}
          className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 flex items-center gap-2"
        >
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-8">

        {/* BIENVENIDA */}
        <h2 className="text-3xl font-bold text-gray-800">
          Panel del trabajador
        </h2>

        <p className="text-gray-500 mt-2 mb-8">
          Bienvenido al sistema de trabajo de MundiPets.
        </p>

        {/* RESUMEN */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

          <div className="bg-white p-5 rounded-xl shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500">Productos registrados</p>
                <h3 className="text-3xl font-bold text-gray-800 mt-2">
                  {productos.length}
                </h3>
              </div>
              <Package className="text-blue-600" size={35} />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500">Productos con stock bajo</p>
                <h3 className="text-3xl font-bold text-orange-500 mt-2">
                  {productosStockBajo.length}
                </h3>
              </div>
              <Bell className="text-orange-500" size={35} />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500">Productos agotados</p>
                <h3 className="text-3xl font-bold text-red-500 mt-2">
                  {productosAgotados.length}
                </h3>
              </div>
              <AlertTriangle className="text-red-500" size={35} />
            </div>
          </div>

        </div>

        {/* ALERTAS */}
        {(productosAgotados.length > 0 || productosStockBajo.length > 0) && (
          <div className="bg-white rounded-xl shadow-sm p-5 mb-8">

            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Bell className="text-orange-500" />
              Alertas de inventario
            </h3>

            {productosAgotados.map((producto) => (
              <div
                key={producto.id}
                className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-2 flex justify-between"
              >
                <span>{producto.nombre}</span>
                <strong>AGOTADO</strong>
              </div>
            ))}

            {productosStockBajo.map((producto) => (
              <div
                key={producto.id}
                className="bg-orange-50 border border-orange-200 text-orange-700 p-3 rounded-lg mb-2 flex justify-between"
              >
                <span>{producto.nombre}</span>
                <strong>Quedan {producto.stock}</strong>
              </div>
            ))}

          </div>
        )}

        {/* OPCIONES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

          <button
            onClick={() => setSeccion('ventas')}
            className={`text-left bg-white p-5 rounded-xl shadow-sm border-2 ${
              seccion === 'ventas' ? 'border-blue-500' : 'border-transparent'
            }`}
          >
            <ShoppingCart className="text-blue-600 mb-3" size={30} />
            <h3 className="font-bold text-lg text-gray-800">
              Registrar ventas
            </h3>
            <p className="text-gray-500 text-sm mt-1">
              Registrar las compras de los clientes.
            </p>
          </button>

          <button
            onClick={() => setSeccion('productos')}
            className={`text-left bg-white p-5 rounded-xl shadow-sm border-2 ${
              seccion === 'productos' ? 'border-blue-500' : 'border-transparent'
            }`}
          >
            <Package className="text-blue-600 mb-3" size={30} />
            <h3 className="font-bold text-lg text-gray-800">
              Consultar productos
            </h3>
            <p className="text-gray-500 text-sm mt-1">
              Revisar precios y existencias.
            </p>
          </button>

          <button
            onClick={() => setSeccion('historial')}
            className={`text-left bg-white p-5 rounded-xl shadow-sm border-2 ${
              seccion === 'historial' ? 'border-blue-500' : 'border-transparent'
            }`}
          >
            <ClipboardList className="text-blue-600 mb-3" size={30} />
            <h3 className="font-bold text-lg text-gray-800">
              Historial de ventas
            </h3>
            <p className="text-gray-500 text-sm mt-1">
              Consultar las ventas registradas.
            </p>
          </button>

        </div>

        {/* SECCIÓN DE VENTAS */}
        {seccion === 'ventas' && (
          <div className="bg-white rounded-xl shadow-sm p-6">

            <h3 className="text-xl font-bold text-gray-800 mb-6">
              Registrar nueva venta
            </h3>

            {/* SELECCIÓN DE CLIENTE */}
            <div className="mb-6">

              <label className="block text-gray-700 font-medium mb-2">
                <User size={18} className="inline mr-2" />
                Cliente
              </label>

              {clienteSeleccionado ? (

                <div className="border border-green-300 bg-green-50 rounded-xl p-4">

                  <div className="flex justify-between items-start gap-3">

                    <div>
                      <p className="font-bold text-green-800">
                        {clienteSeleccionado.nombre}
                      </p>

                      <p className="text-sm text-gray-600 mt-1">
                        CI: {clienteSeleccionado.documento || 'No registrado'}
                      </p>

                      <p className="text-sm text-gray-600">
                        Teléfono: {clienteSeleccionado.telefono || 'No registrado'}
                      </p>

                      <p className="text-sm text-gray-600">
                        Correo: {clienteSeleccionado.correo || 'No registrado'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={limpiarCliente}
                      className="text-red-500 hover:text-red-700"
                      title="Cambiar cliente"
                    >
                      <X size={20} />
                    </button>

                  </div>

                  <p className="text-xs text-green-700 mt-3">
                    Cliente seleccionado correctamente.
                  </p>

                </div>

              ) : (

                <>
                  <div className="relative">

                    <Search
                      className="absolute left-3 top-3 text-gray-400"
                      size={20}
                    />

                    <input
                      type="text"
                      value={busquedaCliente}
                      onChange={(e) => setBusquedaCliente(e.target.value)}
                      placeholder="Buscar por nombre o carnet de identidad..."
                      className="w-full border border-gray-300 rounded-lg p-3 pl-10 outline-none focus:ring-2 focus:ring-blue-400"
                    />

                  </div>

                  {busquedaCliente.trim() !== '' && (

                    <div className="border border-gray-200 rounded-lg mt-2 overflow-hidden">

                      {clientesFiltrados.length > 0 ? (

                        clientesFiltrados.map((c) => (

                          <button
                            key={c.id}
                            type="button"
                            onClick={() => seleccionarCliente(c)}
                            className="w-full text-left p-3 hover:bg-blue-50 border-b last:border-b-0 flex justify-between items-center"
                          >

                            <div>
                              <p className="font-semibold text-gray-800">
                                {c.nombre}
                              </p>

                              <p className="text-sm text-gray-500">
                                CI: {c.documento || 'No registrado'}
                              </p>
                            </div>

                            <span className="text-blue-600 text-sm font-medium">
                              Seleccionar
                            </span>

                          </button>

                        ))

                      ) : (

                        <p className="p-4 text-sm text-gray-500">
                          No se encontró ningún cliente con esos datos.
                        </p>

                      )}

                    </div>

                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMostrarNuevoCliente(!mostrarNuevoCliente);
                      setBusquedaCliente('');
                    }}
                    className="mt-3 flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
                  >
                    <UserPlus size={19} />
                    {mostrarNuevoCliente
                      ? 'Cancelar registro'
                      : 'Registrar cliente nuevo'}
                  </button>

                  {/* FORMULARIO DE CLIENTE NUEVO */}
                  {mostrarNuevoCliente && (

                    <div className="mt-4 border border-blue-200 bg-blue-50 rounded-xl p-5">

                      <h4 className="font-bold text-gray-800 mb-4">
                        Registrar nuevo cliente
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Nombre completo *
                          </label>

                          <input
                            type="text"
                            name="nombre"
                            value={nuevoCliente.nombre}
                            onChange={cambiarDatoCliente}
                            placeholder="Nombre del cliente"
                            className="w-full border rounded-lg p-3"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Carnet de identidad *
                          </label>

                          <input
                            type="text"
                            name="documento"
                            value={nuevoCliente.documento}
                            onChange={cambiarDatoCliente}
                            placeholder="Número de CI"
                            className="w-full border rounded-lg p-3"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Correo electrónico
                          </label>

                          <input
                            type="email"
                            name="correo"
                            value={nuevoCliente.correo}
                            onChange={cambiarDatoCliente}
                            placeholder="correo@ejemplo.com"
                            className="w-full border rounded-lg p-3"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Teléfono
                          </label>

                          <input
                            type="text"
                            name="telefono"
                            value={nuevoCliente.telefono}
                            onChange={cambiarDatoCliente}
                            placeholder="Número de teléfono"
                            className="w-full border rounded-lg p-3"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Dirección
                          </label>

                          <input
                            type="text"
                            name="direccion"
                            value={nuevoCliente.direccion}
                            onChange={cambiarDatoCliente}
                            placeholder="Dirección del cliente"
                            className="w-full border rounded-lg p-3"
                          />
                        </div>

                      </div>

                      <button
                        type="button"
                        onClick={registrarNuevoCliente}
                        className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg flex items-center gap-2"
                      >
                        <UserPlus size={18} />
                        Guardar cliente
                      </button>

                    </div>

                  )}

                </>

              )}

            </div>

            {/* PRODUCTOS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Producto
                </label>

                <select
                  value={productoSeleccionado}
                  onChange={(e) => setProductoSeleccionado(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-3"
                >
                  <option value="">Seleccionar producto</option>

                  {productos.map((producto) => (
                    <option
                      key={producto.id}
                      value={producto.id}
                      disabled={Number(producto.stock) <= 0}
                    >
                      {producto.nombre} - Bs {producto.precio} - Stock: {producto.stock}
                      {Number(producto.stock) <= 0 ? ' (AGOTADO)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Cantidad
                </label>

                <input
                  type="number"
                  min="1"
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-3"
                />
              </div>

              <button
                onClick={agregarProducto}
                className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
              >
                <Plus size={20} />
                Agregar producto
              </button>

            </div>

            {/* CARRITO */}
            <div className="mt-8">

              <h4 className="font-bold text-gray-800 text-lg mb-4">
                Productos de la venta
              </h4>

              {carrito.length === 0 ? (
                <p className="text-gray-500 bg-gray-50 p-5 rounded-lg text-center">
                  Todavía no agregaste productos.
                </p>
              ) : (

                <div className="overflow-x-auto">
                  <table className="w-full text-left">

                    <thead>
                      <tr className="border-b text-gray-500">
                        <th className="p-3">Producto</th>
                        <th className="p-3">Precio</th>
                        <th className="p-3">Cantidad</th>
                        <th className="p-3">Subtotal</th>
                        <th className="p-3">Acción</th>
                      </tr>
                    </thead>

                    <tbody>
                      {carrito.map((item) => (
                        <tr key={item.id} className="border-b">
                          <td className="p-3">{item.nombre}</td>
                          <td className="p-3">Bs {item.precio}</td>
                          <td className="p-3">{item.cantidad}</td>
                          <td className="p-3 font-semibold">
                            Bs {(item.precio * item.cantidad).toFixed(2)}
                          </td>
                          <td className="p-3">
                            <button
                              onClick={() => eliminarDelCarrito(item.id)}
                              className="text-red-500 hover:text-red-700"
                              title="Eliminar producto"
                            >
                              <Trash2 size={19} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>

                  </table>
                </div>

              )}

              <div className="flex justify-between items-center mt-6 border-t pt-5">
                <span className="text-xl font-bold text-gray-800">
                  Total: Bs {total.toFixed(2)}
                </span>

                <button
                  onClick={registrarVenta}
                  disabled={
                    carrito.length === 0 ||
                    !clienteSeleccionado ||
                    registrandoVenta
                  }
                  className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  <CheckCircle size={18} className="inline mr-2" />
                  {registrandoVenta ? 'Registrando...' : 'Confirmar venta'}
                </button>
              </div>

            </div>
          </div>
        )}

        {/* SECCIÓN DE PRODUCTOS */}
        {seccion === 'productos' && (
          <div className="bg-white rounded-xl shadow-sm p-6">

            <h3 className="text-xl font-bold text-gray-800 mb-5">
              Productos disponibles
            </h3>

            <div className="relative mb-5">
              <Search
                className="absolute left-3 top-3 text-gray-400"
                size={20}
              />

              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar producto..."
                className="w-full border rounded-lg p-3 pl-10"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">

                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="p-3">Producto</th>
                    <th className="p-3">Categoría</th>
                    <th className="p-3">Precio</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3">Estado</th>
                  </tr>
                </thead>

                <tbody>
                  {productosFiltrados.map((producto) => (
                    <tr key={producto.id} className="border-b">
                      <td className="p-3 font-medium">{producto.nombre}</td>
                      <td className="p-3">{producto.categoria}</td>
                      <td className="p-3">Bs {producto.precio}</td>
                      <td className="p-3">{producto.stock}</td>
                      <td className="p-3">
                        {Number(producto.stock) <= 0 ? (
                          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">
                            Agotado
                          </span>
                        ) : Number(producto.stock) <= 5 ? (
                          <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm">
                            Stock bajo
                          </span>
                        ) : (
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                            Disponible
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {productosFiltrados.length === 0 && (
                    <tr>
                      <td colSpan="5" className="text-center p-5 text-gray-500">
                        No se encontraron productos.
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          </div>
        )}

        {/* HISTORIAL DE VENTAS */}
        {seccion === 'historial' && (
          <div className="w-full">

            <div className="flex justify-between items-center mb-5 flex-wrap gap-3">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <History className="text-blue-600" />
                Historial de ventas
              </h3>

              <button
                onClick={async () => {
                  try {
                    await Promise.all([
                      cargarVentas(),
                      cargarFacturas()
                    ]);
                    alert('Historial actualizado.');
                  } catch (error) {
                    console.error(error);
                    alert('No se pudo actualizar el historial.');
                  }
                }}
                className="text-blue-600 border border-blue-200 hover:bg-blue-50 px-4 py-2 rounded-lg"
              >
                Actualizar historial
              </button>
            </div>

            {ventas.length === 0 ? (
              <p className="text-gray-500 text-center py-6 bg-white rounded-xl">
                Todavía no hay ventas registradas.
              </p>
            ) : (

              <div className="overflow-x-auto bg-white rounded-xl shadow-sm">

                <table className="w-full text-left border-collapse">

                  <thead>
                    <tr className="border-b border-gray-300 text-gray-500">
                      <th className="px-4 py-4">N.º</th>
                      <th className="px-4 py-4">Cliente</th>
                      <th className="px-4 py-4">Fecha</th>
                      <th className="px-4 py-4">Productos</th>
                      <th className="px-4 py-4">Total</th>
                      <th className="px-4 py-4">Factura</th>
                      <th className="px-4 py-4">Estado</th>
                    </tr>
                  </thead>

                  <tbody>
                    {ventas.map((venta) => {
                      const factura = obtenerFacturaVenta(venta);

                      const productosVenta =
                        venta.productos || venta.items || [];

                      const textoProductos = productosVenta
                        .map((item) =>
                          `${item.producto || item.nombre || item.descripcion || 'Producto'} x${item.cantidad}`
                        )
                        .join(', ');

                      return (
                        <tr
                          key={venta.id}
                          className="border-b border-gray-200 hover:bg-gray-50"
                        >
                          <td className="px-4 py-4 font-semibold text-gray-800 whitespace-nowrap">
                            V-{String(venta.id).padStart(3, '0')}
                          </td>

                          <td className="px-4 py-4 whitespace-nowrap">
                            {typeof venta.cliente === 'string'
                              ? venta.cliente
                              : venta.cliente?.nombre || 'Sin cliente'}
                          </td>

                          <td className="px-4 py-4 whitespace-nowrap">
                            {venta.fecha
                              ? new Date(venta.fecha).toLocaleDateString('es-BO')
                              : 'Sin fecha'}
                          </td>

                          <td className="px-4 py-4 min-w-48">
                            {textoProductos || 'Sin productos'}
                          </td>

                          <td className="px-4 py-4 font-semibold whitespace-nowrap">
                            Bs {Number(venta.total || 0).toFixed(2)}
                          </td>

                          <td className="px-4 py-4 whitespace-nowrap">
                            {factura ? (
                              <div className="flex flex-col items-start gap-2">
                                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                                  {factura.numero}
                                </span>

                                <button
                                  onClick={() => imprimirFactura(factura)}
                                  className="flex items-center gap-1 text-blue-600 hover:text-blue-800 border border-blue-200 hover:bg-blue-50 px-3 py-1 rounded-lg text-sm"
                                >
                                  <Printer size={15} />
                                  Imprimir
                                </button>
                              </div>
                            ) : (
                              <span className="text-gray-400 text-sm">
                                Sin factura
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap">

                            <div className="flex items-center gap-2 flex-wrap">

                              {venta.estado === 'Pendiente' ? (
                                <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm">
                                  Pendiente
                                </span>
                              ) : venta.estado === 'Cancelada' ? (
                                <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">
                                  Cancelada
                                </span>
                              ) : (
                                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                                  {venta.estado}
                                </span>
                              )}

                              {esReservaWebPendiente(venta) && (
                                <>
                                  <button
                                    onClick={() =>
                                      setVentaModificar(
                                        ventaModificar === venta.id
                                          ? null
                                          : venta.id
                                      )
                                    }
                                    className="flex items-center gap-1 text-blue-600 hover:text-blue-800 border border-blue-200 hover:bg-blue-50 px-2 py-1 rounded-lg text-sm"
                                  >
                                    {ventaModificar === venta.id ? (
                                      <>
                                        <X size={15} />
                                        Cerrar
                                      </>
                                    ) : (
                                      <>
                                        <Pencil size={15} />
                                        Modificar
                                      </>
                                    )}
                                  </button>

                                  <button
                                    onClick={() => cancelarReserva(venta)}
                                    className="flex items-center gap-1 text-red-600 hover:text-red-800 border border-red-200 hover:bg-red-50 px-2 py-1 rounded-lg text-sm"
                                  >
                                    <XCircle size={15} />
                                    Dar de baja
                                  </button>
                                </>
                              )}

                            </div>

                            {ventaModificar === venta.id &&
                              esReservaWebPendiente(venta) && (
                                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg min-w-56">

                                  <p className="text-sm text-blue-800 mb-2 whitespace-normal">
                                    Confirma cuando el cliente haya pagado y recogido sus productos.
                                  </p>

                                  <button
                                    onClick={() => confirmarPedidoWeb(venta)}
                                    className="w-full bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm flex items-center justify-center gap-2"
                                  >
                                    <CheckCircle size={16} />
                                    Confirmar pago y completar venta
                                  </button>

                                </div>
                              )}

                          </td>
                        </tr>
                      );
                    })}
                  </tbody>

                </table>

              </div>

            )}

          </div>
        )}

      </main>
    </div>
  );
}

export default Trabajador;
