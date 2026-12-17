
import { useEffect, useMemo, useState } from 'react';
import {
  TrendingUp,
  ShoppingCart,
  Users,
  PawPrint,
  CalendarDays,
  Package,
  DollarSign,
  ChartNoAxesCombined,
  FileDown,
  RefreshCw
} from 'lucide-react';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

const COLORES = [
  'bg-blue-500',
  'bg-purple-500',
  'bg-orange-500',
  'bg-green-500',
  'bg-pink-500',
  'bg-yellow-500',
  'bg-cyan-500',
  'bg-indigo-500'
];

const COLORES_HEX = [
  '#3b82f6',
  '#a855f7',
  '#f97316',
  '#22c55e',
  '#ec4899',
  '#eab308',
  '#06b6d4',
  '#6366f1'
];

// Convierte fechas del backend a fechas locales sin alterar el día.
function convertirFecha(valor) {
  if (!valor) return null;

  const texto = String(valor);
  const coincidencia = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (coincidencia) {
    const [, anio, mes, dia] = coincidencia;

    return new Date(
      Number(anio),
      Number(mes) - 1,
      Number(dia)
    );
  }

  const fecha = new Date(valor);

  if (Number.isNaN(fecha.getTime())) return null;

  return new Date(
    fecha.getFullYear(),
    fecha.getMonth(),
    fecha.getDate()
  );
}

function obtenerInicioPeriodo(periodo) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  if (periodo === '7 días') {
    const inicio = new Date(hoy);
    inicio.setDate(inicio.getDate() - 6);
    return inicio;
  }

  if (periodo === '30 días') {
    const inicio = new Date(hoy);
    inicio.setDate(inicio.getDate() - 29);
    return inicio;
  }

  return new Date(hoy.getFullYear(), hoy.getMonth() - 11, 1);
}

function formatoMoneda(cantidad) {
  return `Bs ${Number(cantidad || 0).toLocaleString('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function obtenerNumero(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : 0;
}

function contarPorEstado(registros, estados) {
  return estados.map((estado) => ({
    nombre: estado.nombre,
    cantidad: registros.filter(
      (registro) =>
        String(registro.estado || '').toLowerCase() ===
        estado.valor.toLowerCase()
    ).length,
    color: estado.color
  }));
}

function AdminEstadisticas() {
  const [periodo, setPeriodo] = useState('12 meses');

  const [ventas, setVentas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [mascotasRegistradas, setMascotasRegistradas] = useState([]);
  const [productosRegistrados, setProductosRegistrados] = useState([]);
  const [citasRegistradas, setCitasRegistradas] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [generandoPDF, setGenerandoPDF] = useState(false);
  const [error, setError] = useState('');

  // CARGAR DATOS REALES DEL BACKEND
  async function cargarEstadisticas() {
    setCargando(true);
    setError('');

    try {
      const endpoints = [
        '/ventas',
        '/clientes',
        '/mascotas',
        '/productos',
        '/citas'
      ];

      const respuestas = await Promise.all(
        endpoints.map((endpoint) =>
          fetch(`${API_BASE_URL}${endpoint}`)
        )
      );

      const respuestaFallida = respuestas.find(
        (respuesta) => !respuesta.ok
      );

      if (respuestaFallida) {
        throw new Error(
          `Error al consultar el servidor (${respuestaFallida.status}).`
        );
      }

      const datos = await Promise.all(
        respuestas.map((respuesta) => respuesta.json())
      );

      const [ventasData, clientesData, mascotasData, productosData, citasData] =
        datos;

      setVentas(Array.isArray(ventasData) ? ventasData : []);
      setClientes(Array.isArray(clientesData) ? clientesData : []);
      setMascotasRegistradas(
        Array.isArray(mascotasData) ? mascotasData : []
      );
      setProductosRegistrados(
        Array.isArray(productosData) ? productosData : []
      );
      setCitasRegistradas(Array.isArray(citasData) ? citasData : []);

    } catch (err) {
      console.error('Error cargando estadísticas:', err);
      setError(
        err.message ||
        'No se pudieron cargar las estadísticas.'
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  // VENTAS COMPLETADAS DEL PERIODO
  const ventasDelPeriodo = useMemo(() => {
    const inicio = obtenerInicioPeriodo(periodo);
    const hoy = new Date();
    hoy.setHours(23, 59, 59, 999);

    return ventas.filter((venta) => {
      const estado = String(venta.estado || '').toLowerCase();
      const fecha = convertirFecha(venta.fecha);

      return (
        estado === 'completada' &&
        fecha &&
        fecha >= inicio &&
        fecha <= hoy
      );
    });
  }, [ventas, periodo]);

  const ingresosTotales = ventasDelPeriodo.reduce(
    (total, venta) => total + obtenerNumero(venta.total),
    0
  );

  const totalVentas = ventasDelPeriodo.length;

  // GENERAR DATOS DEL GRÁFICO SEGÚN EL PERIODO
  const ventasActuales = useMemo(() => {
    const inicio = obtenerInicioPeriodo(periodo);
    const resultados = [];

    if (periodo === '7 días') {
      const nombresDias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

      for (let i = 0; i < 7; i++) {
        const fecha = new Date(inicio);
        fecha.setDate(inicio.getDate() + i);

        const total = ventasDelPeriodo
          .filter((venta) => {
            const fechaVenta = convertirFecha(venta.fecha);
            return fechaVenta && fechaVenta.getTime() === fecha.getTime();
          })
          .reduce(
            (suma, venta) => suma + obtenerNumero(venta.total),
            0
          );

        resultados.push({
          mes: nombresDias[fecha.getDay()],
          ventas: total
        });
      }

      return resultados;
    }

    if (periodo === '30 días') {
      for (let i = 0; i < 5; i++) {
        const fechaInicio = new Date(inicio);
        fechaInicio.setDate(inicio.getDate() + i * 7);

        const fechaFin = new Date(fechaInicio);
        fechaFin.setDate(fechaFin.getDate() + 6);
        fechaFin.setHours(23, 59, 59, 999);

        const total = ventasDelPeriodo
          .filter((venta) => {
            const fechaVenta = convertirFecha(venta.fecha);

            return (
              fechaVenta &&
              fechaVenta >= fechaInicio &&
              fechaVenta <= fechaFin
            );
          })
          .reduce(
            (suma, venta) => suma + obtenerNumero(venta.total),
            0
          );

        resultados.push({
          mes: `Sem ${i + 1}`,
          ventas: total
        });
      }

      return resultados;
    }

    const nombresMeses = [
      'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
      'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
    ];

    for (let i = 0; i < 12; i++) {
      const fecha = new Date(
        inicio.getFullYear(),
        inicio.getMonth() + i,
        1
      );

      const total = ventasDelPeriodo
        .filter((venta) => {
          const fechaVenta = convertirFecha(venta.fecha);

          return (
            fechaVenta &&
            fechaVenta.getFullYear() === fecha.getFullYear() &&
            fechaVenta.getMonth() === fecha.getMonth()
          );
        })
        .reduce(
          (suma, venta) => suma + obtenerNumero(venta.total),
          0
        );

      resultados.push({
        mes: nombresMeses[fecha.getMonth()],
        ventas: total
      });
    }

    return resultados;
  }, [ventasDelPeriodo, periodo]);

  const ventaMaxima = Math.max(
    1,
    ...ventasActuales.map((item) => item.ventas)
  );

  // PRODUCTOS POR CATEGORÍA
  const productos = useMemo(() => {
    const activos = productosRegistrados.filter(
      (producto) =>
        String(producto.estado || '').toLowerCase() === 'activo'
    );

    const agrupados = {};

    activos.forEach((producto) => {
      const categoria = producto.categoria || 'Sin categoría';

      agrupados[categoria] = (agrupados[categoria] || 0) + 1;
    });

    return Object.entries(agrupados).map(
      ([nombre, cantidad], index) => ({
        nombre,
        cantidad,
        color: COLORES[index % COLORES.length]
      })
    );
  }, [productosRegistrados]);

  const totalProductos = productos.reduce(
    (total, producto) => total + producto.cantidad,
    0
  );

  // MASCOTAS POR ESTADO
  const mascotas = useMemo(
    () =>
      contarPorEstado(mascotasRegistradas, [
        {
          nombre: 'Disponibles',
          valor: 'Disponible',
          color: 'bg-blue-500'
        },
        {
          nombre: 'Adoptadas',
          valor: 'Adoptada',
          color: 'bg-green-500'
        },
        {
          nombre: 'No disponibles',
          valor: 'No disponible',
          color: 'bg-yellow-500'
        }
      ]),
    [mascotasRegistradas]
  );

  const totalMascotas = mascotasRegistradas.length;

  // CITAS POR ESTADO
  const citas = useMemo(
    () =>
      contarPorEstado(citasRegistradas, [
        {
          nombre: 'Pendientes',
          valor: 'Pendiente',
          color: 'bg-yellow-500'
        },
        {
          nombre: 'Confirmadas',
          valor: 'Confirmada',
          color: 'bg-blue-500'
        },
        {
          nombre: 'Completadas',
          valor: 'Completada',
          color: 'bg-green-500'
        },
        {
          nombre: 'Canceladas',
          valor: 'Cancelada',
          color: 'bg-red-500'
        }
      ]),
    [citasRegistradas]
  );

  const totalCitas = citasRegistradas.length;

  // PORCENTAJES PARA EL GRÁFICO CIRCULAR
  const segmentosMascotas = useMemo(() => {
    if (totalMascotas === 0) {
      return 'conic-gradient(#e5e7eb 0% 100%)';
    }

    let acumulado = 0;

    const segmentos = mascotas.map((mascota, index) => {
      const porcentaje = (mascota.cantidad / totalMascotas) * 100;
      const inicio = acumulado;
      acumulado += porcentaje;

      return `${COLORES_HEX[index]} ${inicio}% ${acumulado}%`;
    });

    return `conic-gradient(${segmentos.join(', ')})`;
  }, [mascotas, totalMascotas]);

  // BARRA DE PROGRESO
  const BarraProgreso = ({ cantidad, total, color }) => (
    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
      <div
        className={`${color} h-2.5 rounded-full transition-all duration-500`}
        style={{
          width: `${total > 0 ? (cantidad / total) * 100 : 0}%`
        }}
      />
    </div>
  );

  // GENERAR REPORTE PDF
  async function generarPDF() {
    setGenerandoPDF(true);

    try {
      const documento = new jsPDF();

      documento.setFontSize(20);
      documento.setFont('helvetica', 'bold');
      documento.text('MundiPets - Reporte de Estadísticas', 14, 20);

      documento.setFontSize(10);
      documento.setFont('helvetica', 'normal');

      documento.text(
        `Fecha de generación: ${new Date().toLocaleDateString('es-BO')}`,
        14,
        29
      );

      documento.text(`Periodo: ${periodo}`, 14, 35);

      autoTable(documento, {
        startY: 43,
        head: [['Indicador', 'Resultado']],
        body: [
          ['Ingresos de ventas completadas', formatoMoneda(ingresosTotales)],
          ['Ventas completadas', String(totalVentas)],
          ['Clientes registrados', String(clientes.length)],
          ['Mascotas activas registradas', String(totalMascotas)],
          ['Productos activos', String(totalProductos)],
          ['Citas registradas', String(totalCitas)]
        ],
        theme: 'grid',
        headStyles: {
          fillColor: [37, 99, 235]
        }
      });

      let posicionY = documento.lastAutoTable.finalY + 12;

      autoTable(documento, {
        startY: posicionY,
        head: [['Periodo', 'Ingresos']],
        body: ventasActuales.map((item) => [
          item.mes,
          formatoMoneda(item.ventas)
        ]),
        theme: 'grid',
        headStyles: {
          fillColor: [37, 99, 235]
        },
        didDrawPage: () => {
          documento.setFontSize(9);
          documento.text(
            'MundiPets - Reporte generado por el sistema',
            14,
            documento.internal.pageSize.height - 10
          );
        }
      });

      posicionY = documento.lastAutoTable.finalY + 12;

      if (posicionY > 240) {
        documento.addPage();
        posicionY = 20;
      }

      autoTable(documento, {
        startY: posicionY,
        head: [['Categoría de producto', 'Cantidad']],
        body: productos.length
          ? productos.map((producto) => [
              producto.nombre,
              String(producto.cantidad)
            ])
          : [['Sin productos activos', '0']],
        theme: 'grid',
        headStyles: {
          fillColor: [37, 99, 235]
        }
      });

      posicionY = documento.lastAutoTable.finalY + 12;

      if (posicionY > 240) {
        documento.addPage();
        posicionY = 20;
      }

      autoTable(documento, {
        startY: posicionY,
        head: [['Estado de mascotas', 'Cantidad']],
        body: mascotas.map((mascota) => [
          mascota.nombre,
          String(mascota.cantidad)
        ]),
        theme: 'grid',
        headStyles: {
          fillColor: [37, 99, 235]
        }
      });

      posicionY = documento.lastAutoTable.finalY + 12;

      if (posicionY > 240) {
        documento.addPage();
        posicionY = 20;
      }

      autoTable(documento, {
        startY: posicionY,
        head: [['Estado de citas', 'Cantidad']],
        body: citas.map((cita) => [
          cita.nombre,
          String(cita.cantidad)
        ]),
        theme: 'grid',
        headStyles: {
          fillColor: [37, 99, 235]
        }
      });

      documento.save('Reporte_Estadisticas_MundiPets.pdf');

    } catch (err) {
      console.error('Error generando PDF:', err);
      alert('No se pudo generar el reporte PDF.');
    } finally {
      setGenerandoPDF(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      {/* ENCABEZADO */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Estadísticas
          </h1>
          <p className="text-gray-500 mt-1">
            Consulta el rendimiento general de MundiPets.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={cargarEstadisticas}
            disabled={cargando}
            className="flex items-center justify-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={cargando ? 'animate-spin' : ''}
            />
            Actualizar
          </button>

          <button
            onClick={generarPDF}
            disabled={cargando || generandoPDF || Boolean(error)}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-2 font-medium disabled:opacity-50"
          >
            <FileDown size={19} />
            {generandoPDF ? 'Generando PDF...' : 'Generar PDF'}
          </button>

          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
            <CalendarDays size={19} className="text-blue-600" />

            <select
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value)}
              className="bg-transparent outline-none text-gray-700 font-medium cursor-pointer"
            >
              <option value="7 días">Últimos 7 días</option>
              <option value="30 días">Últimos 30 días</option>
              <option value="12 meses">Últimos 12 meses</option>
            </select>
          </div>
        </div>
      </div>

      {/* ESTADOS DE CARGA Y ERROR */}
      {cargando && (
        <div className="bg-white rounded-xl p-5 mb-6 text-center text-gray-600">
          Cargando estadísticas desde el servidor...
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6">
          <p className="font-semibold">No se pudieron cargar las estadísticas.</p>
          <p className="text-sm mt-1">{error}</p>
          <button
            onClick={cargarEstadisticas}
            className="mt-3 text-sm font-semibold underline"
          >
            Intentar nuevamente
          </button>
        </div>
      )}

      {/* TARJETAS PRINCIPALES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

        {/* INGRESOS */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Ingresos registrados</p>
              <h2 className="text-2xl font-bold text-gray-800 mt-2">
                {formatoMoneda(ingresosTotales)}
              </h2>
            </div>
            <div className="bg-green-100 p-3 rounded-xl">
              <DollarSign className="text-green-600" size={25} />
            </div>
          </div>

          <div className="flex items-center gap-1 text-gray-500 text-sm mt-4">
            <TrendingUp size={17} />
            <span>Ventas completadas del periodo</span>
          </div>
        </div>

        {/* VENTAS */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Ventas realizadas</p>
              <h2 className="text-2xl font-bold text-gray-800 mt-2">
                {totalVentas}
              </h2>
            </div>
            <div className="bg-blue-100 p-3 rounded-xl">
              <ShoppingCart className="text-blue-600" size={25} />
            </div>
          </div>

          <div className="flex items-center gap-1 text-gray-500 text-sm mt-4">
            <TrendingUp size={17} />
            <span>Ventas completadas del periodo</span>
          </div>
        </div>

        {/* CLIENTES */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Clientes registrados</p>
              <h2 className="text-2xl font-bold text-gray-800 mt-2">
                {clientes.length}
              </h2>
            </div>
            <div className="bg-purple-100 p-3 rounded-xl">
              <Users className="text-purple-600" size={25} />
            </div>
          </div>

          <div className="flex items-center gap-1 text-gray-500 text-sm mt-4">
            <Users size={17} />
            <span>Total de clientes registrados</span>
          </div>
        </div>

        {/* MASCOTAS */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Mascotas registradas</p>
              <h2 className="text-2xl font-bold text-gray-800 mt-2">
                {totalMascotas}
              </h2>
            </div>
            <div className="bg-orange-100 p-3 rounded-xl">
              <PawPrint className="text-orange-600" size={25} />
            </div>
          </div>

          <div className="flex items-center gap-1 text-gray-500 text-sm mt-4">
            <TrendingUp size={17} />
            <span>Mascotas activas registradas</span>
          </div>
        </div>

      </div>

      {/* GRAFICO DE VENTAS */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Rendimiento de ventas
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Ingresos registrados según el periodo seleccionado.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-blue-600">
            <span className="w-3 h-3 bg-blue-500 rounded-full" />
            Ventas (Bs)
          </div>
        </div>

        <div className="flex gap-3 h-64">

          <div className="flex flex-col justify-between text-xs text-gray-400 pb-7">
            <span>{formatoMoneda(ventaMaxima)}</span>
            <span>{formatoMoneda(Math.round(ventaMaxima * 0.75))}</span>
            <span>{formatoMoneda(Math.round(ventaMaxima * 0.5))}</span>
            <span>{formatoMoneda(Math.round(ventaMaxima * 0.25))}</span>
            <span>Bs 0</span>
          </div>

          <div className="flex-1 flex items-end justify-around gap-2 border-b border-l border-gray-200 pb-0 relative">

            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-7">
              {[0, 1, 2, 3].map((numero) => (
                <div
                  key={numero}
                  className="border-t border-dashed border-gray-100 w-full"
                />
              ))}
              <div />
            </div>

            {ventasActuales.map((item, index) => (
              <div
                key={`${item.mes}-${index}`}
                className="flex-1 h-full flex flex-col justify-end items-center gap-2 relative z-10"
              >
                <span className="text-xs text-gray-500 font-medium">
                  {formatoMoneda(item.ventas)}
                </span>

                <div
                  className="w-full max-w-12 bg-blue-500 hover:bg-blue-600 rounded-t-lg transition-all duration-500"
                  style={{
                    height: `${(item.ventas / ventaMaxima) * 65}%`,
                    minHeight: '3px'
                  }}
                  title={`${item.mes}: ${formatoMoneda(item.ventas)}`}
                />

                <span className="text-xs text-gray-500 pb-2">
                  {item.mes}
                </span>
              </div>
            ))}

          </div>
        </div>

        {totalVentas === 0 && (
          <p className="text-center text-sm text-gray-400 mt-4">
            No hay ventas completadas en este periodo.
          </p>
        )}
      </div>

      {/* PRODUCTOS Y MASCOTAS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">

        {/* PRODUCTOS POR CATEGORIA */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-100 p-3 rounded-xl">
              <Package className="text-blue-600" size={23} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Productos por categoría
              </h2>
              <p className="text-sm text-gray-500">
                Distribución de productos activos registrados
              </p>
            </div>
          </div>

          <div className="space-y-6">

            {productos.length > 0 ? (
              productos.map((producto) => (
                <div key={producto.nombre}>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700 font-medium">
                      {producto.nombre}
                    </span>
                    <span className="text-gray-500 text-sm">
                      {producto.cantidad} productos
                    </span>
                  </div>

                  <BarraProgreso
                    cantidad={producto.cantidad}
                    total={totalProductos}
                    color={producto.color}
                  />
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-sm">
                No hay productos activos registrados.
              </p>
            )}

          </div>

          <div className="mt-7 pt-5 border-t border-gray-100 flex justify-between">
            <span className="text-gray-500 text-sm">
              Total de categorías
            </span>
            <span className="font-bold text-gray-800">
              {productos.length}
            </span>
          </div>
        </div>

        {/* ESTADISTICAS DE MASCOTAS */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

          <div className="flex items-center gap-3 mb-6">
            <div className="bg-orange-100 p-3 rounded-xl">
              <PawPrint className="text-orange-600" size={23} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Estado de las mascotas
              </h2>
              <p className="text-sm text-gray-500">
                Situación de las mascotas activas registradas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 mb-7">
            <div
              className="w-36 h-36 rounded-full flex items-center justify-center shrink-0"
              style={{
                background: segmentosMascotas
              }}
            >
              <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-800">
                  {totalMascotas}
                </span>
                <span className="text-xs text-gray-500">
                  Mascotas
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {mascotas.map((mascota) => (
                <div key={mascota.nombre} className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${mascota.color}`} />
                  <div>
                    <p className="text-sm text-gray-700">
                      {mascota.nombre}
                    </p>
                    <p className="text-xs text-gray-500">
                      {mascota.cantidad} mascotas
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-gray-100 text-sm text-gray-500">
            Resumen de disponibilidad y adopciones.
          </div>
        </div>

      </div>

      {/* CITAS VETERINARIAS */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">

        <div className="flex items-center gap-3 mb-6">
          <div className="bg-purple-100 p-3 rounded-xl">
            <CalendarDays className="text-purple-600" size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Citas veterinarias
            </h2>
            <p className="text-sm text-gray-500">
              Resumen de las citas registradas
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

          {citas.map((cita) => (
            <div
              key={cita.nombre}
              className="border border-gray-100 rounded-xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-600">
                  {cita.nombre}
                </span>
                <span className={`w-3 h-3 rounded-full ${cita.color}`} />
              </div>

              <p className="text-3xl font-bold text-gray-800">
                {cita.cantidad}
              </p>

              <div className="mt-4">
                <BarraProgreso
                  cantidad={cita.cantidad}
                  total={totalCitas}
                  color={cita.color}
                />
              </div>

              <p className="text-xs text-gray-500 mt-2">
                {totalCitas > 0
                  ? Math.round((cita.cantidad / totalCitas) * 100)
                  : 0}% del total
              </p>
            </div>
          ))}

        </div>

        <div className="mt-6 pt-5 border-t border-gray-100 flex justify-between">
          <span className="text-gray-500 text-sm">
            Total de citas
          </span>
          <span className="font-bold text-gray-800">
            {totalCitas}
          </span>
        </div>

      </div>

      {/* PIE DE PAGINA */}
      <div className="flex items-center justify-center gap-2 text-gray-400 text-sm py-3">
        <ChartNoAxesCombined size={18} />
        <span>Estadísticas generales de MundiPets</span>
      </div>

    </div>
  );
}

export default AdminEstadisticas;