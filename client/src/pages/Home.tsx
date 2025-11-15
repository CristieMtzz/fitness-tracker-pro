import { Button } from "@/components/ui/button";
import { Dumbbell, TrendingUp, Users, BarChart3, Target, Brain, Flame } from "lucide-react";
import { APP_TITLE } from "@/const";
import { Link } from "wouter";

export default function Home() {
  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <div className="section-spacing">
        <div className="container">
          <div className="text-center max-w-4xl mx-auto">
            <div className="mb-12">
              <Dumbbell className="w-16 h-16 mx-auto mb-8 text-[#D4AF37]" />
            </div>
            <h1 className="mb-6">
              {APP_TITLE}
            </h1>
            <div className="h-1 w-32 bg-[#D4AF37] mx-auto mb-8"></div>
            <p className="quote text-2xl mb-12">
              "El código está dentro de ti."
            </p>
            <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto font-light">
              Plataforma completa de transformación física que integra seguimiento de entrenamientos, 
              rutinas personalizadas y análisis de progreso para clientes y entrenadores.
            </p>
            <div className="flex gap-6 justify-center flex-wrap">
              <Link href="/login">
                <Button className="btn-gold text-base">
                  DESCIFRA TU CÓDIGO
                </Button>
              </Link>
              <Link href="/demo">
                <Button className="btn-gold-outline text-base">
                  VER DEMO
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Philosophy Section */}
      <div className="section-spacing bg-black">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="mb-6">NUESTRA FILOSOFÍA</h2>
            <div className="h-1 w-32 bg-[#D4AF37] mx-auto mb-8"></div>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto font-light">
              Más que una plataforma de fitness, somos un sistema de transformación integral 
              que desbloquea tu máximo potencial.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="card-gold text-center">
              <div className="icon-gold mx-auto mb-6">
                <Flame className="w-8 h-8" />
              </div>
              <h3 className="text-2xl mb-4">FUERZA</h3>
              <p className="text-gray-400 font-light">
                Construye un cuerpo resiliente y poderoso que refleje tu determinación interior 
                a través del seguimiento preciso de cada entrenamiento.
              </p>
            </div>

            <div className="card-gold text-center">
              <div className="icon-gold mx-auto mb-6">
                <Brain className="w-8 h-8" />
              </div>
              <h3 className="text-2xl mb-4">CONCIENCIA</h3>
              <p className="text-gray-400 font-light">
                Desarrolla la conexión mente-cuerpo para alcanzar un estado de flow absoluto 
                con análisis detallado de tu progreso.
              </p>
            </div>

            <div className="card-gold text-center">
              <div className="icon-gold mx-auto mb-6">
                <Target className="w-8 h-8" />
              </div>
              <h3 className="text-2xl mb-4">PROPÓSITO</h3>
              <p className="text-gray-400 font-light">
                Cada repetición, cada respiración, cada movimiento tiene un significado profundo 
                respaldado por datos y métricas precisas.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="section-spacing">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="mb-6">NUESTRAS CARACTERÍSTICAS</h2>
            <div className="h-1 w-32 bg-[#D4AF37] mx-auto mb-8"></div>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto font-light">
              Elige tu camino hacia la transformación. Cada característica está diseñada 
              para llevarte al siguiente nivel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="card-gold">
              <div className="icon-gold mb-6">
                <TrendingUp className="w-8 h-8" />
              </div>
              <h3 className="text-xl mb-4">SEGUIMIENTO EN TIEMPO REAL</h3>
              <p className="text-gray-400 font-light mb-6">
                Registra tus entrenamientos y visualiza tu progreso con dashboards interactivos 
                que se actualizan automáticamente.
              </p>
              <ul className="space-y-2 text-gray-500 text-sm">
                <li className="flex items-start">
                  <span className="text-[#D4AF37] mr-2">▸</span>
                  <span>Métricas en tiempo real</span>
                </li>
                <li className="flex items-start">
                  <span className="text-[#D4AF37] mr-2">▸</span>
                  <span>Gráficos de progreso</span>
                </li>
                <li className="flex items-start">
                  <span className="text-[#D4AF37] mr-2">▸</span>
                  <span>Análisis de rendimiento</span>
                </li>
              </ul>
            </div>

            <div className="card-gold">
              <div className="icon-gold mb-6">
                <Dumbbell className="w-8 h-8" />
              </div>
              <h3 className="text-xl mb-4">RUTINAS PERSONALIZADAS</h3>
              <p className="text-gray-400 font-light mb-6">
                Accede a tu rutina con videos demostrativos de cada ejercicio y registra 
                peso, repeticiones y RPE con precisión.
              </p>
              <ul className="space-y-2 text-gray-500 text-sm">
                <li className="flex items-start">
                  <span className="text-[#D4AF37] mr-2">▸</span>
                  <span>Biblioteca de ejercicios</span>
                </li>
                <li className="flex items-start">
                  <span className="text-[#D4AF37] mr-2">▸</span>
                  <span>Videos demostrativos</span>
                </li>
                <li className="flex items-start">
                  <span className="text-[#D4AF37] mr-2">▸</span>
                  <span>Programación personalizada</span>
                </li>
              </ul>
            </div>

            <div className="card-gold">
              <div className="icon-gold mb-6">
                <BarChart3 className="w-8 h-8" />
              </div>
              <h3 className="text-xl mb-4">ANÁLISIS DE PROGRESO</h3>
              <p className="text-gray-400 font-light mb-6">
                Compara fotos antes/después, registra medidas corporales y visualiza 
                tus records personales con análisis detallado.
              </p>
              <ul className="space-y-2 text-gray-500 text-sm">
                <li className="flex items-start">
                  <span className="text-[#D4AF37] mr-2">▸</span>
                  <span>Comparación de fotos</span>
                </li>
                <li className="flex items-start">
                  <span className="text-[#D4AF37] mr-2">▸</span>
                  <span>Medidas corporales</span>
                </li>
                <li className="flex items-start">
                  <span className="text-[#D4AF37] mr-2">▸</span>
                  <span>Records personales</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* For Trainers Section */}
      <div className="section-spacing bg-black">
        <div className="container">
          <div className="card-gold max-w-4xl mx-auto text-center py-12">
            <div className="icon-gold mx-auto mb-8">
              <Users className="w-10 h-10" />
            </div>
            <h2 className="mb-6">PARA ENTRENADORES</h2>
            <div className="h-1 w-32 bg-[#D4AF37] mx-auto mb-8"></div>
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto font-light">
              Gestiona a todos tus clientes desde una plataforma centralizada. Crea rutinas personalizadas, 
              revisa el progreso de cada cliente, agrega comentarios y mantén un seguimiento completo 
              de sus entrenamientos.
            </p>
            <Link href="/login">
              <Button className="btn-gold-outline text-base">
                ACCEDER COMO ENTRENADOR
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="section-spacing">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="mb-6">¿LISTO PARA DESCIFRAR TU CÓDIGO?</h2>
            <div className="h-1 w-32 bg-[#D4AF37] mx-auto mb-8"></div>
            <p className="text-xl text-gray-400 mb-12 font-light">
              El momento de transformarte es ahora. No esperes más para convertirte en la versión 
              más poderosa de ti mismo.
            </p>
            <Link href="/login">
              <Button className="btn-gold text-lg px-12 py-6">
                COMENZAR AHORA
              </Button>
            </Link>
            <p className="text-sm text-gray-500 mt-6">
              Sin compromisos. Sin presión. Solo una conversación sobre tu transformación.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-[#D4AF37]/20">
        <div className="container py-8 text-center">
          <p className="text-gray-500 text-sm">
            © 2025 {APP_TITLE}. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </div>
  );
}
