
import {
  PawPrint,
  Package,
  ShoppingCart,
  Users,
  Bell,
  TrendingUp
} from 'lucide-react';

function Dashboard() {
  const estadisticas = [
    {
      titulo: 'Total mascotas',
      cantidad: '24',
      descripcion: 'Mascotas registradas',
      icono: PawPrint,
      color: 'blue'
    },
    {
      titulo: 'Productos',
      cantidad: '48',
      descripcion: 'Productos registrados',
      icono: Package,
      color: 'green'
    },
    {
      titulo: 'Ventas',
      cantidad: '35',
      descripcion: 'Ventas registradas',
      icono: ShoppingCart,
      color: 'orange'
    },
    {
      titulo: 'Usuarios',
      cantidad: '120',
      descripcion: 'Usuarios registrados',
      icono: Users,
      color: 'purple'
    }
  ];

  const actividades = [
    {
      titulo: 'Producto registrado',
      descripcion: 'Se agregó un nuevo producto al inventario.',
      fecha: 'Actividad de ejemplo',
      icono: Package
    },
    {
      titulo: 'Nueva mascota',
      descripcion: 'Se registró una mascota en el sistema.',
      fecha: 'Actividad de ejemplo',
      icono: PawPrint
    },
    {
      titulo: 'Venta registrada',
      descripcion: 'Se realizó una nueva venta.',
      fecha: 'Actividad de ejemplo',
      icono: ShoppingCart
    }
  ];

  const colores = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    orange: 'bg-orange-100 text-orange-600',
    purple: 'bg-purple-100 text-purple-600'
  };

  return (
    <>
      {/* ENCABEZADO */}
      <header className="bg-white shadow-sm px-5 md:px-8 py-5 flex justify-between items-center">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-800">
            Panel administrativo
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Resumen general de MundiPets
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => alert('No tienes notificaciones nuevas.')}
            className="relative text-gray-500 hover:text-blue-600"
            title="Notificaciones"
          >
            <Bell size={22} />
            <span className="absolute -top-1 -right-1 bg-red-500 w-2 h-2 rounded-full"></span>
          </button>

          <div className="flex items-center gap-2">
            <div className="bg-blue-100 text-blue-700 w-10 h-10 rounded-full flex items-center justify-center font-bold">
              A
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">
                Administrador
              </p>
              <p className="text-xs text-gray-500">
                Personal MundiPets
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* CONTENIDO */}
      <div className="p-5 md:p-8">

        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-800">
            ¡Bienvenido al sistema!
          </h3>
          <p className="text-gray-500 mt-2">
            Desde aquí puedes supervisar y administrar MundiPets.
          </p>
        </div>

        {/* TARJETAS DE ESTADÍSTICAS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          {estadisticas.map((item) => {
            const Icono = item.icono;

            return (
              <div
                key={item.titulo}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-gray-500 text-sm">
                      {item.titulo}
                    </p>
                    <h3 className="text-3xl font-bold text-gray-800 mt-2">
                      {item.cantidad}
                    </h3>
                  </div>

                  <div className={`p-4 rounded-xl ${colores[item.color]}`}>
                    <Icono size={26} />
                  </div>
                </div>

                <p className="text-xs text-gray-400 mt-4">
                  {item.descripcion}
                </p>
              </div>
            );
          })}
        </div>

        {/* ACTIVIDAD Y ESTADO */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

          <section className="xl:col-span-2 bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-800">
                Actividad reciente
              </h3>
              <TrendingUp className="text-blue-600" size={22} />
            </div>

            <div className="space-y-5">
              {actividades.map((actividad, index) => {
                const Icono = actividad.icono;

                return (
                  <div
                    key={index}
                    className="flex items-start gap-4 border-b border-gray-100 pb-5 last:border-0"
                  >
                    <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
                      <Icono size={21} />
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-800">
                        {actividad.titulo}
                      </h4>
                      <p className="text-sm text-gray-500 mt-1">
                        {actividad.descripcion}
                      </p>
                      <p className="text-xs text-gray-400 mt-2">
                        {actividad.fecha}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-5">
              Estado del sistema
            </h3>

            <div className="space-y-5">

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600">Mascotas</span>
                  <span className="text-sm font-semibold text-gray-800">24</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full w-3/4"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600">Productos</span>
                  <span className="text-sm font-semibold text-gray-800">48</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full w-1/2"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600">Usuarios</span>
                  <span className="text-sm font-semibold text-gray-800">120</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-purple-500 h-2 rounded-full w-4/5"></div>
                </div>
              </div>

            </div>

            <div className="mt-8 bg-blue-50 rounded-lg p-4">
              <p className="text-sm font-semibold text-blue-800">
                Información
              </p>
              <p className="text-xs text-blue-700 mt-2">
                Los valores mostrados son demostrativos. Se conectarán con la base de datos más adelante.
              </p>
            </div>
          </section>

        </div>
      </div>
    </>
  );
}

export default Dashboard;