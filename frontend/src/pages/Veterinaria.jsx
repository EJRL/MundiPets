
import {
  Stethoscope,
  Syringe,
  Heart,
  Scissors,
  Clock,
  CalendarDays,
  Phone,
  MapPin,
  ShieldCheck
} from 'lucide-react';

export default function Veterinaria() {
  const servicios = [
    {
      icono: Stethoscope,
      titulo: 'Consulta general',
      descripcion: 'Evaluación general y orientación sobre la salud de tu mascota.',
      imagen: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=600'
    },
    {
      icono: Syringe,
      titulo: 'Vacunación',
      descripcion: 'Información y orientación sobre los esquemas de vacunación.',
      imagen: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=600'
    },
    {
      icono: Scissors,
      titulo: 'Higiene y cuidado',
      descripcion: 'Recomendaciones para el baño, pelaje y cuidado de tu mascota.',
      imagen: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600'
    },
    {
      icono: Heart,
      titulo: 'Atención preventiva',
      descripcion: 'Consejos para prevenir enfermedades y mantener una buena salud.',
      imagen: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=600'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">

      {/* PORTADA */}
      <section className="bg-blue-700 text-white px-6 py-20">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center">

          <div>
            <span className="bg-blue-500 px-4 py-2 rounded-full text-sm">
              Veterinaria MundiPets
            </span>

            <h1 className="text-4xl md:text-5xl font-bold mt-6 leading-tight">
              Su salud es nuestra prioridad
            </h1>

            <p className="text-blue-100 mt-5 text-lg">
              El bienestar de nuestras mascotas comienza con
              la prevención, el cuidado y la atención responsable.
            </p>

            <a
              href="#servicios"
              className="inline-block bg-white text-blue-700 font-bold px-7 py-3 rounded-xl mt-7 hover:bg-blue-50 transition"
            >
              Conocer servicios
            </a>
          </div>

          <div>
            <img
              src="https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=900"
              alt="Atención veterinaria"
              className="rounded-2xl shadow-2xl w-full h-80 object-cover"
            />
          </div>

        </div>
      </section>

      {/* SERVICIOS */}
      <section id="servicios" className="max-w-7xl mx-auto px-6 py-16">

        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800">
            Nuestros servicios
          </h2>

          <p className="text-gray-500 mt-3">
            Información y orientación para el cuidado de tus mascotas.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-7">

          {servicios.map((servicio, index) => {
            const Icono = servicio.icono;

            return (
              <div
                key={index}
                className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition"
              >
                <img
                  src={servicio.imagen}
                  alt={servicio.titulo}
                  className="w-full h-44 object-cover"
                />

                <div className="p-6">
                  <div className="bg-blue-100 text-blue-600 w-12 h-12 rounded-xl flex items-center justify-center">
                    <Icono size={25} />
                  </div>

                  <h3 className="text-xl font-bold text-gray-800 mt-4">
                    {servicio.titulo}
                  </h3>

                  <p className="text-gray-500 mt-3 text-sm leading-relaxed">
                    {servicio.descripcion}
                  </p>
                </div>
              </div>
            );
          })}

        </div>
      </section>

      {/* PREVENCIÓN */}
      <section className="bg-white py-16 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">

          <div>
            <img
              src="https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=900"
              alt="Cuidado de mascotas"
              className="rounded-2xl shadow-lg w-full h-80 object-cover"
            />
          </div>

          <div>
            <h2 className="text-3xl font-bold text-gray-800">
              La prevención también es amor
            </h2>

            <p className="text-gray-600 mt-5 leading-relaxed">
              Cuidar a una mascota significa prestar atención a sus
              necesidades y acompañarla durante todas las etapas de su vida.
            </p>

            <div className="space-y-5 mt-7">

              <div className="flex gap-4">
                <ShieldCheck className="text-blue-600 shrink-0" size={27} />
                <div>
                  <h3 className="font-bold text-gray-800">
                    Controles periódicos
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Consulta con un profesional sobre los controles adecuados.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <Heart className="text-blue-600 shrink-0" size={27} />
                <div>
                  <h3 className="font-bold text-gray-800">
                    Alimentación adecuada
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Proporciona alimentos apropiados para su especie y etapa de vida.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <CalendarDays className="text-blue-600 shrink-0" size={27} />
                <div>
                  <h3 className="font-bold text-gray-800">
                    Vacunación responsable
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Mantén un registro de sus vacunas y consulta al veterinario.
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* INFORMACIÓN */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="bg-blue-700 text-white rounded-2xl p-8 md:p-12 text-center">

          <Stethoscope size={45} className="mx-auto mb-5" />

          <h2 className="text-3xl font-bold">
            ¿Tu mascota necesita atención?
          </h2>

          <p className="text-blue-100 mt-4 max-w-2xl mx-auto">
            Si observas cambios en su comportamiento, apetito o estado
            de salud, consulta con un profesional veterinario.
          </p>

          <p className="text-sm text-blue-200 mt-6">
            Esta sección es informativa. Los servicios, horarios,
            profesionales y citas estarán disponibles cuando se configure
            la atención veterinaria de MundiPets.
          </p>

        </div>
      </section>

    </div>
  );
}
