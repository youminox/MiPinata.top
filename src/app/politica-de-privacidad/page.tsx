import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad — ${SITE_DOMAIN}`,
  description: `Política de privacidad y tratamiento de datos de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PrivacyPolicyPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 sm:p-11 break-words">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
          Protección de Datos
        </span>
        <h1 className="text-3xl font-black tracking-tight text-[#100d0c] sm:text-4xl">
          Política de Privacidad
        </h1>
        <p className="leading-relaxed text-[#100d0c]/85">
          El sitio web <strong>{SITE_DOMAIN}</strong> es titularidad de{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.name}
          </Link>
          , domiciliado en <strong>{LEGAL_OWNER.address}</strong>, con correo electrónico de
          contacto{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">1. Datos recopilados y finalidad</h2>
        <p className="leading-relaxed text-[#100d0c]/85">
          La navegación por nuestras guías y el uso de la calculadora de fiestas no requieren
          registro ni la entrega de datos personales identificativos. Únicamente almacenamos de
          forma local en tu navegador tu preferencia de tienda Amazon (España o USA/Latam) y, si
          decides utilizar voluntariamente el chat de asesoramiento online, procesamos los mensajes
          enviados con el único fin de responder a tu consulta sobre fiestas infantiles y piñatas.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">
          2. Cookies, Google AdSense y enlaces a terceros
        </h2>
        <p className="leading-relaxed text-[#100d0c]/85">
          {SITE_DOMAIN} utiliza servicios de terceros como Google AdSense para mostrar publicidad
          contextual o personalizada conforme a las preferencias de tu navegador y región, así como
          enlaces salientes hacia Amazon España y Amazon USA. Puedes gestionar o revocar las
          cookies en cualquier momento desde la configuración de tu navegador.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">3. Derechos de los usuarios</h2>
        <p className="leading-relaxed text-[#100d0c]/85">
          Puedes solicitar el acceso, rectificación o eliminación de cualquier consulta enviada por
          correo o chat escribiendo a{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
      </div>
      </div>
    </section>
  );
}
