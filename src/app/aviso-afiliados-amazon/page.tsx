import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon — ${SITE_DOMAIN}`,
  description: `Información oficial sobre la participación de ${SITE_DOMAIN} en el Programa de Afiliados de Amazon España y Amazon Estados Unidos.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AffiliateDisclosurePage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 sm:p-11 break-words">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
          Transparencia Comercial
        </span>
        <h1 className="text-3xl font-black tracking-tight text-[#100d0c] sm:text-4xl">
          Aviso de Afiliados de Amazon
        </h1>
        <p className="leading-relaxed text-[#100d0c]/85">
          <strong>{SITE_DOMAIN}</strong>, propiedad de{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.name}
          </Link>{" "}
          (domiciliado en {LEGAL_OWNER.address}, correo electrónico{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
            {LEGAL_OWNER.email}
          </a>
          ), participa en el Programa de Afiliados de Amazon EU (España, identificador{" "}
          <code>charlielingan-21</code>) y en el Programa de Afiliados de Amazon Services LLC
          (Estados Unidos / Latinoamérica, identificador <code>charlielingan-20</code>), programas
          de publicidad para afiliados diseñados para ofrecer a los sitios web un modo de obtener
          comisiones mediante enlaces hacia <code>amazon.es</code> y <code>amazon.com</code>.
        </p>
        <p className="leading-relaxed text-[#100d0c]/85">
          <strong>Declaración oficial:</strong> En calidad de Afiliado de Amazon, {SITE_DOMAIN}{" "}
          obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables.
        </p>
        <p className="leading-relaxed text-[#100d0c]/85">
          Cuando haces clic en un enlace comercial de nuestras comparativas, tarjetas de producto o
          calculadora y completas una compra en Amazon, recibimos una pequeña comisión que nos
          permite mantener la web gratuita y actualizada, sin que ello suponga ningún recargo ni
          coste adicional en el precio final que pagas.
        </p>
        <p className="leading-relaxed text-[#100d0c]/85">
          Los precios, disponibilidad y condiciones de envío mostrados como referencia orientativa
          en nuestros análisis pueden cambiar en cualquier momento en Amazon. Antes de finalizar tu
          pedido, verifica siempre el importe y condiciones definitivas directamente en la página
          del producto en Amazon.
        </p>
      </div>
      </div>
    </section>
  );
}
