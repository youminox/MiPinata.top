import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial — ${SITE_DOMAIN}`,
  description: `Descubre cómo investigamos y evaluamos piñatas, juguetes de relleno, kits temáticos, vajillas y globos en Amazon para ofrecer guías honestas en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function AboutPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-10">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Equipo Editorial y Metodología
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Cómo investigamos y evaluamos los productos en {SITE_DOMAIN}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#ece0d8]/82">
            Publicación independiente dirigida por{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-white underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}) especializada en planificación realista de fiestas infantiles,
            piñatas y celebraciones temáticas.
          </p>
        </header>

        <article className="space-y-6 rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9">
          <h2 className="text-2xl font-black text-[#100d0c]">
            1. Verificación de medidas reales, capacidad y materiales
          </h2>
          <p className="leading-relaxed text-[#100d0c]/85">
            Uno de los errores más frecuentes al comprar piñatas y kits de cumpleaños online es
            guiarse por fotografías engañosas. En nuestras fichas técnicas y comparativas
            verificamos siempre las dimensiones reales en centímetros, el gramaje del cartón o
            papel kraft, la capacidad segura en kilogramos de relleno y el desglose exacto de
            piezas incluidas en cada paquete de Amazon España y Amazon USA.
          </p>

          <h2 className="text-2xl font-black text-[#100d0c]">
            2. Seguridad infantil y adecuación por tramos de edad
          </h2>
          <p className="leading-relaxed text-[#100d0c]/85">
            Diferenciamos estrictamente los productos recomendados para 1–3 años (piñatas
            pull-string de cintas sin bate, cero piezas pequeñas menores de 3,2 cm, alternativas
            sin caramelos duros) frente a niños de 4–6, 7–9 y 10–12 años. Revisamos sellos de
            seguridad como EN 71, fórmulas hipoalergénicas al agua en pintacaras y látex natural
            biodegradable en globos.
          </p>

          <h2 className="text-2xl font-black text-[#100d0c]">
            3. Independencia comercial y transparencia de afiliados
          </h2>
          <p className="leading-relaxed text-[#100d0c]/85">
            {SITE_DOMAIN} se financia mediante el Programa de Afiliados de Amazon y publicidad
            display no intrusiva. Ninguna marca paga por aparecer primero en nuestros rankings:
            destacamos por igual los pros y los puntos débiles de cada modelo y ofrecemos nuestra{" "}
            <Link href="/calculadora-fiesta/" className="font-bold text-[#c8101a] underline">
              calculadora gratuita de fiestas
            </Link>{" "}
            para que compres únicamente lo que realmente necesitas.
          </p>
        </article>
      </div>
    </section>
  );
}
