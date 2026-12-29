import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center px-6 pt-28">
      <div className="max-w-lg space-y-5 text-center">
        <p className="font-mono text-sm font-bold uppercase tracking-widest text-[#c8101a]">
          Error 404
        </p>
        <h1 className="ravel-h text-5xl sm:text-7xl">Página no encontrada.</h1>
        <p className="text-base text-[#100d0c]/80">
          Esta guía de fiesta no existe o cambió de dirección. Vuelve a la portada o abre la
          calculadora de dulces y piñatas.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link href="/" className="btn text-base">
            Ir al inicio
          </Link>
          <Link href="/calculadora-fiesta/" className="more">
            Abrir calculadora
          </Link>
        </div>
      </div>
    </section>
  );
}
