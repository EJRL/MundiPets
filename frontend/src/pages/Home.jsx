import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Stethoscope } from 'lucide-react';

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Encuentra a tu mejor amigo 🐾
          </h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Adopta una mascota y encuentra todo lo que necesitas para su bienestar en un solo lugar.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/mascotas" 
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
            >
              Ver Mascotas
            </Link>
            <Link 
              to="/productos" 
              className="border-2 border-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition"
            >
              Ir a la Tienda
            </Link>
          </div>
        </div>
      </section>

      {/* Características */}
      <section className="py-16 max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition">
            <Heart className="mx-auto text-red-500 mb-4" size={48} />
            <h3 className="text-xl font-bold mb-2">Adopción Responsable</h3>
            <p className="text-gray-600">Encuentra mascotas que buscan un hogar lleno de amor.</p>
          </div>
          
          <div className="text-center p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition">
            <ShoppingBag className="mx-auto text-blue-500 mb-4" size={48} />
            <h3 className="text-xl font-bold mb-2">Tienda Completa</h3>
            <p className="text-gray-600">Alimentos, juguetes y accesorios de calidad.</p>
          </div>
          
          <div className="text-center p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition">
            <Stethoscope className="mx-auto text-green-500 mb-4" size={48} />
            <h3 className="text-xl font-bold mb-2">Cuidado Veterinario</h3>
            <p className="text-gray-600">Atención profesional para tu mascota.</p>
          </div>
        </div>
      </section>
    </div>
  );
}