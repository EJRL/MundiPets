
import { useState } from 'react';

import {
  Receipt,
  Search,
  Eye,
  Printer,
  X,
  FileText,
  CalendarDays,
  User,
  Package,
  DollarSign
} from 'lucide-react';

import { useInventario } from '../context/useInventario';

function AdminFacturas() {
  const { facturas = [] } = useInventario();

  const [busqueda, setBusqueda] = useState('');
  const [facturaSeleccionada, setFacturaSeleccionada] = useState(null);

  const facturasFiltradas = facturas.filter((factura) => {
    const texto = busqueda.toLowerCase();

    return (
      (factura.numero || '').toLowerCase().includes(texto) ||
      (factura.numeroVenta || '').toLowerCase().includes(texto) ||
      (factura.cliente?.nombre || '').toLowerCase().includes(texto) ||
      (factura.cliente?.documento || '').toLowerCase().includes(texto)
    );
  });

  const totalFacturado = facturas.reduce(
    (total, factura) => total + Number(factura.total || 0),
    0
  );

  const obtenerFecha = (fecha) => {
    if (!fecha) return 'Sin fecha';

    return new Date(fecha).toLocaleDateString('es-BO');
  };

  const imprimirFactura = (factura) => {
    const ventana = window.open('', '_blank', 'width=850,height=700');

    if (!ventana) {
      alert('No se pudo abrir la ventana de impresión. Revisa el bloqueo de ventanas emergentes.');
      return;
    }

    const productos = (factura.productos || [])
      .map((producto) => `
        <tr>
          <td>${producto.nombre || 'Producto'}</td>
          <td>${producto.cantidad || 0}</td>
          <td>Bs ${Number(producto.precio || 0).toFixed(2)}</td>
          <td>Bs ${Number(producto.subtotal || 0).toFixed(2)}</td>
        </tr>
      `)
      .join('');

    ventana.document.write(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>Factura ${factura.numero || ''}</title>

        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 35px;
            color: #222;
          }

          .encabezado {
            text-align: center;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 20px;
            margin-bottom: 25px;
          }

          h1 {
            color: #2563eb;
            margin-bottom: 5px;
          }

          .datos {
            margin-bottom: 25px;
            line-height: 1.8;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }

          th, td {
            border: 1px solid #ddd;
            padding: 10px;
            text-align: left;
          }

          th {
            background: #eff6ff;
          }

          .total {
            text-align: right;
            font-size: 20px;
            font-weight: bold;
            margin-top: 25px;
          }

          .nota {
            margin-top: 40px;
            text-align: center;
            color: #666;
            font-size: 12px;
          }

          @media print {
            button {
              display: none;
            }
          }
        </style>
      </head>

      <body>

        <div class="encabezado">
          <h1>MundiPets</h1>
          <p>Productos y servicios para tus mascotas</p>
          <h2>FACTURA SIMULADA</h2>
          <h3>${factura.numero || 'Sin número'}</h3>
        </div>

        <div class="datos">
          <strong>Fecha:</strong> ${obtenerFecha(factura.fecha)}<br>
          <strong>Cliente:</strong> ${factura.cliente?.nombre || 'Sin nombre'}<br>
          <strong>Documento:</strong> ${factura.cliente?.documento || 'No registrado'}<br>
          <strong>Correo:</strong> ${factura.cliente?.correo || 'No registrado'}<br>
          <strong>Teléfono:</strong> ${factura.cliente?.telefono || 'No registrado'}<br>
          <strong>Venta:</strong> ${factura.numeroVenta || 'No registrada'}
        </div>

        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Cantidad</th>
              <th>Precio</th>
              <th>Subtotal</th>
            </tr>
          </thead>

          <tbody>
            ${productos}
          </tbody>
        </table>

        <div class="total">
          TOTAL: Bs ${Number(factura.total || 0).toFixed(2)}
        </div>

        <div class="nota">
          Documento simulado para uso académico.<br>
          No válido como factura fiscal autorizada por el SIN.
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
  };

  return (
    <div className="p-4 md:p-8">

      {/* ENCABEZADO */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Facturación
          </h1>

          <p className="text-gray-500 mt-1">
            Consulta y administra las facturas de MundiPets.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-3 rounded-xl">
          <Receipt size={22} />
          <span className="font-semibold">
            {facturas.length} facturas registradas
          </span>
        </div>

      </div>

      {/* TARJETAS DE RESUMEN */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Facturas emitidas</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {facturas.length}
              </h2>
            </div>

            <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
              <FileText size={25} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Total facturado</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                Bs {totalFacturado.toFixed(2)}
              </h2>
            </div>

            <div className="bg-green-100 text-green-600 p-3 rounded-xl">
              <DollarSign size={25} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Última factura</p>
              <h2 className="text-xl font-bold text-gray-800 mt-2">
                {facturas.length > 0
                  ? facturas[0].numero
                  : 'Sin registros'}
              </h2>
            </div>

            <div className="bg-purple-100 text-purple-600 p-3 rounded-xl">
              <Receipt size={25} />
            </div>
          </div>
        </div>

      </div>

      {/* BUSCADOR */}
      <div className="bg-white p-5 rounded-xl shadow-sm mb-6">

        <div className="relative">

          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={20}
          />

          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por número de factura, cliente o CI..."
            className="w-full border border-gray-200 rounded-lg pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />

        </div>

      </div>

      {/* TABLA DE FACTURAS */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">

        <div className="p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">
            Historial de facturación
          </h2>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-6 py-4">N.º Factura</th>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Documento</th>
                <th className="px-6 py-4">Fecha</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4 text-center">Acciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {facturasFiltradas.map((factura) => (

                <tr key={factura.id} className="hover:bg-gray-50">

                  <td className="px-6 py-4 font-semibold text-blue-600">
                    {factura.numero}
                  </td>

                  <td className="px-6 py-4 text-gray-800">
                    {factura.cliente?.nombre || 'Sin nombre'}
                  </td>

                  <td className="px-6 py-4 text-gray-600">
                    {factura.cliente?.documento || 'No registrado'}
                  </td>

                  <td className="px-6 py-4 text-gray-600">
                    {obtenerFecha(factura.fecha)}
                  </td>

                  <td className="px-6 py-4 font-semibold text-gray-800">
                    Bs {Number(factura.total || 0).toFixed(2)}
                  </td>

                  <td className="px-6 py-4">
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                      {factura.estado || 'Emitida'}
                    </span>
                  </td>

                  <td className="px-6 py-4">

                    <div className="flex justify-center gap-2">

                      <button
                        onClick={() => setFacturaSeleccionada(factura)}
                        title="Ver factura"
                        className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
                      >
                        <Eye size={18} />
                      </button>

                      <button
                        onClick={() => imprimirFactura(factura)}
                        title="Imprimir factura"
                        className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100"
                      >
                        <Printer size={18} />
                      </button>

                    </div>

                  </td>

                </tr>

              ))}

              {facturasFiltradas.length === 0 && (

                <tr>
                  <td colSpan="7" className="text-center py-12 text-gray-500">
                    <Receipt size={40} className="mx-auto mb-3 text-gray-300" />

                    {facturas.length === 0
                      ? 'Todavía no hay facturas registradas.'
                      : 'No se encontraron facturas con esa búsqueda.'}
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* MODAL DETALLE */}
      {facturaSeleccionada && (

        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center p-6 border-b">

              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Detalle de factura
                </h2>

                <p className="text-sm text-blue-600 font-semibold mt-1">
                  {facturaSeleccionada.numero}
                </p>
              </div>

              <button
                onClick={() => setFacturaSeleccionada(null)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X size={22} />
              </button>

            </div>

            <div className="p-6">

              {/* DATOS DEL CLIENTE */}
              <div className="bg-blue-50 rounded-xl p-5 mb-6">

                <div className="flex items-center gap-2 mb-4 text-blue-700">
                  <User size={20} />
                  <h3 className="font-bold">Datos del cliente</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">

                  <p>
                    <strong>Nombre:</strong>{' '}
                    {facturaSeleccionada.cliente?.nombre || 'No registrado'}
                  </p>

                  <p>
                    <strong>CI:</strong>{' '}
                    {facturaSeleccionada.cliente?.documento || 'No registrado'}
                  </p>

                  <p>
                    <strong>Correo:</strong>{' '}
                    {facturaSeleccionada.cliente?.correo || 'No registrado'}
                  </p>

                  <p>
                    <strong>Teléfono:</strong>{' '}
                    {facturaSeleccionada.cliente?.telefono || 'No registrado'}
                  </p>

                  <p className="md:col-span-2">
                    <strong>Dirección:</strong>{' '}
                    {facturaSeleccionada.cliente?.direccion || 'No registrada'}
                  </p>

                </div>

              </div>

              {/* INFORMACIÓN DE FACTURA */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

                <div className="flex items-center gap-3">
                  <CalendarDays className="text-blue-600" />
                  <div>
                    <p className="text-xs text-gray-500">Fecha de emisión</p>
                    <p className="font-semibold">
                      {obtenerFecha(facturaSeleccionada.fecha)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <FileText className="text-blue-600" />
                  <div>
                    <p className="text-xs text-gray-500">Número de venta</p>
                    <p className="font-semibold">
                      {facturaSeleccionada.numeroVenta || 'No registrado'}
                    </p>
                  </div>
                </div>

              </div>

              {/* PRODUCTOS */}
              <div className="flex items-center gap-2 mb-3">
                <Package className="text-blue-600" />
                <h3 className="font-bold text-gray-800">
                  Productos facturados
                </h3>
              </div>

              <div className="overflow-x-auto">

                <table className="w-full text-sm">

                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-3">Producto</th>
                      <th className="text-center p-3">Cantidad</th>
                      <th className="text-right p-3">Precio</th>
                      <th className="text-right p-3">Subtotal</th>
                    </tr>
                  </thead>

                  <tbody>

                    {(facturaSeleccionada.productos || []).map((producto, index) => (

                      <tr key={index} className="border-b">

                        <td className="p-3">
                          {producto.nombre}
                        </td>

                        <td className="p-3 text-center">
                          {producto.cantidad}
                        </td>

                        <td className="p-3 text-right">
                          Bs {Number(producto.precio || 0).toFixed(2)}
                        </td>

                        <td className="p-3 text-right font-semibold">
                          Bs {Number(producto.subtotal || 0).toFixed(2)}
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

              {/* TOTAL */}
              <div className="mt-6 bg-gray-50 p-5 rounded-xl flex justify-between items-center">

                <span className="text-gray-600 font-semibold">
                  Total de la factura
                </span>

                <span className="text-2xl font-bold text-green-600">
                  Bs {Number(facturaSeleccionada.total || 0).toFixed(2)}
                </span>

              </div>

              <p className="text-xs text-center text-gray-400 mt-5">
                Documento simulado para uso académico. No válido como factura fiscal autorizada por el SIN.
              </p>

              {/* BOTONES */}
              <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6">

                <button
                  onClick={() => setFacturaSeleccionada(null)}
                  className="px-5 py-3 border rounded-lg hover:bg-gray-50"
                >
                  Cerrar
                </button>

                <button
                  onClick={() => imprimirFactura(facturaSeleccionada)}
                  className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  <Printer size={18} />
                  Imprimir factura
                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default AdminFacturas;
