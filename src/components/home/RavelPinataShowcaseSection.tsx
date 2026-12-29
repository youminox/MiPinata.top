"use client";

import { useEffect, useRef } from "react";
import { scrollToCalculator } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelPinataShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="celebraciones" ref={sectionRef}>
      {/* Self-drawing Continuous Crimson Piñata Ribbon */}
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="celebraciones-inner">
        <h2
          className="ravel-h"
          style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}
        >
          Dos formatos.
          <br />
          Cero improvisación.
        </h2>

        {/* Row 1: La Piñata Estrella (Pull-String & 3D) */}
        <article id="pinata-estrella" className="row">
          <div ref={visual1Ref} className="row-visual">
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración editorial de piñata estrella 3D y de cintas pull-string con papel crepé crema, azul cobalto, ocre y cinta carmesí"
            >
              <rect
                x="44"
                y="64"
                width="512"
                height="472"
                rx="36"
                fill="#f7efe8"
                stroke="#100d0c"
                strokeWidth="5"
              />
              {/* Hanging loop */}
              <line x1="300" y1="64" x2="300" y2="148" stroke="#100d0c" strokeWidth="5" />
              <circle cx="300" cy="148" r="10" fill="#c8101a" />

              {/* 5-point festive piñata */}
              <g transform="translate(300 280)">
                <polygon
                  points="0,-132 34,-46 126,-42 52,14 78,104 0,52 -78,104 -52,14 -126,-42 -34,-46"
                  fill="#0a2a9c"
                  stroke="#100d0c"
                  strokeWidth="5"
                  strokeLinejoin="round"
                />
                <polygon
                  points="0,-96 24,-34 90,-30 38,10 56,74 0,38 -56,74 -38,10 -90,-30 -24,-34"
                  fill="#d19b38"
                  stroke="#100d0c"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                <circle cx="0" cy="4" r="44" fill="#c8101a" stroke="#100d0c" strokeWidth="4" />
                <circle cx="0" cy="4" r="18" fill="#ece0d8" />
                {/* Pull-string ribbons */}
                <path
                  d="M-36 74 C-46 128, -26 168, -42 212"
                  fill="none"
                  stroke="#c8101a"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <path
                  d="M-12 68 C-16 124, -4 170, -12 218"
                  fill="none"
                  stroke="#0a2a9c"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <path
                  d="M12 68 C22 124, 8 172, 18 218"
                  fill="none"
                  stroke="#7a4a00"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <path
                  d="M36 74 C48 128, 30 168, 46 212"
                  fill="none"
                  stroke="#100d0c"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>

          <div className="row-copy">
            <h3>La Piñata Exacta.</h3>
            <p>
              Modelos de cintas <em>pull-string</em> seguros para peques de 1 a 5 años y piñatas
              tridimensionales reforzadas XXL para golpear en jardín: Blue Panda, Relaxdays,
              Amscan, Unique Party y JOYIN con capacidad real verificada.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToCalculator({ presetId: "infantil-4-6" })}
                className="btn"
              >
                Calcular relleno
              </button>
              <a href="/categoria/pinatas-infantiles-golpear/" className="more">
                Explorar piñatas 3D
              </a>
            </div>
          </div>
        </article>

        {/* Row 2: El Kit Temático y Arco Orgánico */}
        <article id="mesa-tematica" className="row">
          <div className="row-alt-visual row-visual md:order-2" ref={visual2Ref}>
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración editorial de arco orgánico de globos, mesa dulce y bolsitas de recuerdos para cumpleaños infantil"
            >
              <rect
                x="44"
                y="64"
                width="512"
                height="472"
                rx="36"
                fill="#f7efe8"
                stroke="#100d0c"
                strokeWidth="5"
              />
              {/* Organic Balloon Garland */}
              <g>
                <circle cx="155" cy="245" r="46" fill="#0a2a9c" stroke="#100d0c" strokeWidth="4" />
                <circle cx="205" cy="182" r="52" fill="#ece0d8" stroke="#100d0c" strokeWidth="4" />
                <circle cx="286" cy="156" r="56" fill="#c8101a" stroke="#100d0c" strokeWidth="4" />
                <circle cx="368" cy="176" r="48" fill="#d19b38" stroke="#100d0c" strokeWidth="4" />
                <circle cx="430" cy="238" r="44" fill="#0a2a9c" stroke="#100d0c" strokeWidth="4" />
                <circle cx="182" cy="218" r="24" fill="#d19b38" stroke="#100d0c" strokeWidth="3.5" />
                <circle cx="332" cy="156" r="26" fill="#ece0d8" stroke="#100d0c" strokeWidth="3.5" />
                <circle cx="408" cy="204" r="22" fill="#c8101a" stroke="#100d0c" strokeWidth="3.5" />
              </g>
              {/* 3-Tier Cupcake Stand & Candy Table */}
              <rect x="128" y="392" width="344" height="18" rx="6" fill="#100d0c" />
              <rect
                x="154"
                y="410"
                width="292"
                height="86"
                rx="10"
                fill="#ffffff"
                stroke="#100d0c"
                strokeWidth="4"
              />
              {/* Stand */}
              <line x1="300" y1="276" x2="300" y2="392" stroke="#100d0c" strokeWidth="6" />
              <rect x="242" y="310" width="116" height="10" rx="5" fill="#7a4a00" />
              <rect x="214" y="352" width="172" height="10" rx="5" fill="#c8101a" />
              {/* Favor Kraft Bags */}
              <rect
                x="152"
                y="334"
                width="44"
                height="58"
                rx="6"
                fill="#d19b38"
                stroke="#100d0c"
                strokeWidth="3.5"
              />
              <rect
                x="404"
                y="334"
                width="44"
                height="58"
                rx="6"
                fill="#0a2a9c"
                stroke="#100d0c"
                strokeWidth="3.5"
              />
            </svg>
          </div>

          <div className="row-copy md:order-1 md:pl-[clamp(0px,5vw,90px)]">
            <h3>La Mesa Temática.</h3>
            <p>
              Vajilla ecológica sin plástico, arcos orgánicos de globos Sempertex inflados en
              minutos y bolsitas de recuerdos que no acaban en la basura: Meri Meri, Ginger Ray,
              Procos, Play-Doh Party Bag e Idaodan.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToCalculator({ presetId: "primaria-7-9" })}
                className="btn"
              >
                Simular presupuesto
              </button>
              <a href="/categoria/kits-tematicos-cumpleanos/" className="more">
                Ver kits temáticos
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
