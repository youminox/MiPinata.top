import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones — ${SITE_DOMAIN}`,
  description: `Condiciones de uso de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TermsPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 sm:p-11 break-words">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
          Condiciones de Uso
        </span>
        <h1 className="text-3xl font-black tracking-tight text-[#100d0c] sm:text-4xl">
          Términos y Condiciones
        </h1>
        <p className="leading-relaxed text-[#100d0c]/85">
          El acceso y uso del sitio web <strong>{SITE_DOMAIN}</strong>, titularidad de{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.name}
          </Link>{" "}
          ({LEGAL_OWNER.address} ·{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
            {LEGAL_OWNER.email}
          </a>
          ), implica la aceptación de estos términos de uso.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">1. Carácter informativo de las guías y calculadora</h2>
        <p className="leading-relaxed text-[#100d0c]/85">
          Los cálculos de cantidades de dulces, juguetes, materiales, presupuestos y las guías de
          manualidades y seguridad infantil tienen carácter orientativo. Corresponde siempre a los
          padres, tutores o responsables del evento supervisar a los menores y verificar alergias
          alimentarias, edades recomendadas y advertencias del fabricante en cada producto adquirido.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">2. Compras en tiendas de terceros</h2>
        <p className="leading-relaxed text-[#100d0c]/85">
          {SITE_DOMAIN} no vende directamente productos ni gestiona pagos, envíos o devoluciones.
          Toda operación de compra se realiza directamente en Amazon España o Amazon Estados Unidos
          bajo sus propias condiciones comerciales.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">3. Propiedad intelectual</h2>
        <p className="leading-relaxed text-[#100d0c]/85">
          Todos los textos, tablas comparativas, código de la calculadora e ilustraciones originales
          de {SITE_DOMAIN} son propiedad de {LEGAL_OWNER.name}. Queda prohibida su reproducción
          total o parcial sin autorización expresa.
        </p>
      </div>
      </div>
    </section>
  );
}
