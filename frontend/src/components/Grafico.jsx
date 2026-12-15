
export default function Grafico() {
  return (
    <div className="bg-white rounded-xl shadow-md p-8 mt-4">
      <h2 className="text-2xl font-bold text-gray-800">
        Estadísticas de MundiPets
      </h2>

      <p className="text-gray-600 mt-3">
        El componente del gráfico está funcionando correctamente.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">

        <div className="bg-blue-100 p-4 rounded-lg">
          <p className="font-semibold text-blue-700">Mascotas</p>
          <p className="text-2xl font-bold">0</p>
        </div>

        <div className="bg-green-100 p-4 rounded-lg">
          <p className="font-semibold text-green-700">Productos</p>
          <p className="text-2xl font-bold">0</p>
        </div>

        <div className="bg-purple-100 p-4 rounded-lg">
          <p className="font-semibold text-purple-700">Usuarios</p>
          <p className="text-2xl font-bold">0</p>
        </div>

        <div className="bg-orange-100 p-4 rounded-lg">
          <p className="font-semibold text-orange-700">Citas</p>
          <p className="text-2xl font-bold">0</p>
        </div>

      </div>
    </div>
  );
}
