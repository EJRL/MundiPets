
import { ShoppingCart } from 'lucide-react';

export default function ProductoCard({ producto }) {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition">

      <div className="h-48 bg-gray-100 flex items-center justify-center">
        <ShoppingCart size={55} className="text-blue-300" />
      </div>

      <div className="p-5">

        <h3 className="text-lg font-bold text-gray-800">
          {producto.nombre}
        </h3>

        <p className="text-gray-500 text-sm mt-2">
          {producto.descripcion}
        </p>

        <div className="flex items-center justify-between mt-5">

          <span className="text-xl font-bold text-blue-600">
            Bs. {producto.precio}
          </span>

          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            Ver producto
          </button>

        </div>

      </div>
    </div>
  );
}
