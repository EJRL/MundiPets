
import { useState } from 'react';
import {
  TrendingUp,
  ShoppingCart,
  Users,
  PawPrint,
  CalendarDays,
  Package,
  DollarSign,
  ChartNoAxesCombined,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

function AdminEstadisticas() {
  const [periodo, setPeriodo] = useState('12 meses');

  // DATOS DE VENTAS POR PERIODO
  const ventasPorPeriodo = {
    '7 días': [
      { mes: 'Lun', ventas: 320 },
      { mes: 'Mar', ventas: 450 },
      { mes: 'Mié', ventas: 280 },
      { mes: 'Jue', ventas: 600 },
      { mes: 'Vie', ventas: 520 },
      { mes: 'Sáb', ventas: 750 },
      { mes: 'Dom', ventas: 400 }
    ],
    '30 días': [
      { mes: 'Sem 1', ventas: 1800 },
      { mes: 'Sem 2', ventas: 2400 },
      { mes: 'Sem 3', ventas: 2100 },
      { mes: 'Sem 4', ventas: 3200 }
    ],
    '12 meses': [
      { mes: 'Ene', ventas: 2800 },
      { mes: 'Feb', ventas: 3200 },
      { mes: 'Mar', ventas: 2500 },
      { mes: 'Abr', ventas: 3900 },
      { mes: 'May', ventas: 4200 },
      { mes: 'Jun', ventas: 3600 },
      { mes: 'Jul', ventas: 4800 },
      { mes: 'Ago', ventas: 4100 },
      { mes: 'Sep', ventas: 5200 },
      { mes: 'Oct', ventas: 4600 },
      { mes: 'Nov', ventas: 5800 },
      { mes: 'Dic', ventas: 6500 }
    ]
  };

  const ventasActuales = ventasPorPeriodo[periodo];
  const ventaMaxima = Math.max(...ventasActuales.map(item => item.ventas));

  // DATOS DE PRODUCTOS
  const productos = [
    { nombre: 'Alimentos', cantidad: 45, color: 'bg-blue-500' },
    { nombre: 'Juguetes', cantidad: 25, color: 'bg-purple-500' },
    { nombre: 'Accesorios', cantidad: 18, color: 'bg-orange-500' },
    { nombre: 'Higiene', cantidad: 12, color: 'bg-green-500' }
  ];

  const totalProductos = productos.reduce(
    (total, producto) => total + producto.cantidad,
    0
  );

  // DATOS DE MASCOTAS
  const mascotas = [
    { nombre: 'Disponibles', cantidad: 18, color: 'bg-blue-500' },
    { nombre: 'Adoptadas', cantidad: 12, color: 'bg-green-500' },
    { nombre: 'En revisión', cantidad: 4, color: 'bg-yellow-500' }
  ];

  // DATOS DE CITAS
  const citas = [
    { nombre: 'Pendientes', cantidad: 8, color: 'bg-yellow-500' },
    { nombre: 'Confirmadas', cantidad: 15, color: 'bg-blue-500' },
    { nombre: 'Completadas', cantidad: 22, color: 'bg-green-500' }
  ];

  const totalMascotas = mascotas.reduce(
    (total, mascota) => total + mascota.cantidad,
    0
  );

  const totalCitas = citas.reduce(
    (total, cita) => total + cita.cantidad,
    0
  );

  // FORMATO DE MONEDA
  const formatoMoneda = (cantidad) => {
    return `Bs ${cantidad.toLocaleString('es-BO')}`;
  };

  // BARRA DE PROGRESO
  const BarraProgreso = ({ cantidad, total, color }) => (
    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
      <div
        className={`${color} h-2.5 rounded-full transition-all duration-500`}
        style={{ width: `${total > 0 ? (cantidad / total) * 100 : 0}%` }}
      />
    </div>
  );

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

      {/* TARJETAS PRINCIPALES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

        {/* INGRESOS */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Ingresos estimados</p>
              <h2 className="text-2xl font-bold text-gray-800 mt-2">
                Bs 48.600
              </h2>
            </div>
            <div className="bg-green-100 p-3 rounded-xl">
              <DollarSign className="text-green-600" size={25} />
            </div>
          </div>

          <div className="flex items-center gap-1 text-green-600 text-sm mt-4">
            <ArrowUpRight size={17} />
            <span>12% de crecimiento</span>
          </div>
        </div>

        {/* VENTAS */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Ventas realizadas</p>
              <h2 className="text-2xl font-bold text-gray-800 mt-2">
                156
              </h2>
            </div>
            <div className="bg-blue-100 p-3 rounded-xl">
              <ShoppingCart className="text-blue-600" size={25} />
            </div>
          </div>

          <div className="flex items-center gap-1 text-green-600 text-sm mt-4">
            <ArrowUpRight size={17} />
            <span>8% de crecimiento</span>
          </div>
        </div>

        {/* CLIENTES */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Clientes registrados</p>
              <h2 className="text-2xl font-bold text-gray-800 mt-2">
                120
              </h2>
            </div>
            <div className="bg-purple-100 p-3 rounded-xl">
              <Users className="text-purple-600" size={25} />
            </div>
          </div>

          <div className="flex items-center gap-1 text-green-600 text-sm mt-4">
            <ArrowUpRight size={17} />
            <span>15 nuevos clientes</span>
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
            <span>Registro de mascotas</span>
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

          {/* REFERENCIAS DEL EJE VERTICAL */}
          <div className="flex flex-col justify-between text-xs text-gray-400 pb-7">
            <span>{formatoMoneda(ventaMaxima)}</span>
            <span>{formatoMoneda(Math.round(ventaMaxima * 0.75))}</span>
            <span>{formatoMoneda(Math.round(ventaMaxima * 0.5))}</span>
            <span>{formatoMoneda(Math.round(ventaMaxima * 0.25))}</span>
            <span>Bs 0</span>
          </div>

          {/* BARRAS */}
          <div className="flex-1 flex items-end justify-around gap-2 border-b border-l border-gray-200 pb-0 relative">

            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-7">
              {[0, 1, 2, 3].map(numero => (
                <div key={numero} className="border-t border-dashed border-gray-100 w-full" />
              ))}
              <div />
            </div>

            {ventasActuales.map((item, index) => (
              <div
                key={item.mes}
                className="flex-1 h-full flex flex-col justify-end items-center gap-2 relative z-10"
              >
                <span className="text-xs text-gray-500 font-medium">
                  {formatoMoneda(item.ventas)}
                </span>

                <div
                  className="w-full max-w-12 bg-blue-500 hover:bg-blue-600 rounded-t-lg transition-all duration-500"
                  style={{
                    height: `${(item.ventas / ventaMaxima) * 65}%`,
                    minHeight: '8px'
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
                Distribución de productos registrados
              </p>
            </div>
          </div>

          <div className="space-y-6">

            {productos.map(producto => (
              <div key={producto.nombre}>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-700 font-medium">
                    {producto.nombre}
                  </span>
                  <span className="text-gray-500 text-sm">
                    {producto.cantidad}% 
                  </span>
                </div>

                <BarraProgreso
                  cantidad={producto.cantidad}
                  total={totalProductos}
                  color={producto.color}
                />
              </div>
            ))}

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
                Situación de las mascotas registradas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 mb-7">
            <div
              className="w-36 h-36 rounded-full flex items-center justify-center shrink-0"
              style={{
                background: 'conic-gradient(#3b82f6 0% 52.94%, #22c55e 52.94% 88.23%, #eab308 88.23% 100%)'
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
              {mascotas.map(mascota => (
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

          {citas.map(cita => (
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
                {Math.round((cita.cantidad / totalCitas) * 100)}% del total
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
