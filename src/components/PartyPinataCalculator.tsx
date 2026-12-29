"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { CALCULATOR_PRESET_EVENT } from "@/lib/chat-constants";
import {
  calculatePartyPlan,
  PARTY_PRESETS,
  type AgeBracket,
  type BudgetTier,
  type FillerMode,
  type PinataFormat,
} from "@/lib/party-calculator-data";

export default function PartyPinataCalculator({
  publishedSlugs = [],
  standalone = false,
}: {
  publishedSlugs?: string[];
  standalone?: boolean;
}) {
  const [activePreset, setActivePreset] = useState<string>("infantil-4-6");
  const [kids, setKids] = useState<number>(18);
  const [adults, setAdults] = useState<number>(14);
  const [ageBracket, setAgeBracket] = useState<AgeBracket>("4-6");
  const [pinataFormat, setPinataFormat] = useState<PinataFormat>("standard-3d");
  const [fillerMode, setFillerMode] = useState<FillerMode>("mixed");
  const [budgetTier, setBudgetTier] = useState<BudgetTier>("balanced");
  const [region, setRegion] = useState<AmazonRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setRegion(custom.detail);
    };
    const onPreset = (e: Event) => {
      const detail = (e as CustomEvent<{ presetId?: string }>).detail;
      if (detail?.presetId) {
        const found = PARTY_PRESETS.find((p) => p.id === detail.presetId);
        if (found) applyPreset(found.id);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    window.addEventListener(CALCULATOR_PRESET_EVENT, onPreset);
    return () => {
      window.removeEventListener(REGION_EVENT, onRegion);
      window.removeEventListener(CALCULATOR_PRESET_EVENT, onPreset);
    };
  }, []);

  function applyPreset(id: string) {
    const p = PARTY_PRESETS.find((item) => item.id === id);
    if (!p) return;
    setActivePreset(p.id);
    setKids(p.kids);
    setAdults(p.adults);
    setAgeBracket(p.ageBracket);
    setPinataFormat(p.pinataFormat);
    setFillerMode(p.fillerMode);
    setBudgetTier(p.budgetTier);
  }

  const currency = region === "ES" ? "EUR" : "USD";
  const sym = currency === "EUR" ? "€" : "$";

  const result = useMemo(
    () =>
      calculatePartyPlan({
        kids,
        adults,
        ageBracket,
        pinataFormat,
        fillerMode,
        budgetTier,
        currency,
      }),
    [kids, adults, ageBracket, pinataFormat, fillerMode, budgetTier, currency]
  );

  const hasSlug = (s: string) => publishedSlugs.includes(s);

  return (
    <section
      id="calculadora"
      className={`relative z-10 scroll-mt-24 ${
        standalone ? "pb-16 pt-28 sm:pt-32" : "border-t border-[#100d0c]/12 bg-white py-16 sm:py-24"
      }`}
    >
      <div className="wrap">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Calculadora Interactiva de Fiestas y Piñatas
          </span>
          {standalone ? (
            <h1 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Calcula dulces, piñata y materiales al gramo.
            </h1>
          ) : (
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Calcula tu fiesta en 10 segundos.
            </h2>
          )}
          <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
            Ajusta el número de niños, edades, formato de piñata y nivel de presupuesto para
            obtener cantidades exactas de golosinas, mini juguetes, bolsas de recuerdos, vajilla
            desechable, globos por calibre y presupuesto estimado en {currency}.
          </p>
        </div>

        {/* Presets Bar */}
        <div className="mt-8 flex flex-wrap gap-2.5">
          {PARTY_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={`rounded-full border px-4 py-2 text-xs font-black transition-all ${
                activePreset === p.id
                  ? "border-[#c8101a] bg-[#c8101a] text-white shadow-md"
                  : "border-[#100d0c]/15 bg-[#f6eee9] text-[#100d0c] hover:border-[#c8101a]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Controls Panel */}
          <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/14 bg-[#f6eee9] p-6 sm:p-8 lg:col-span-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block space-y-2">
                <span className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-[#100d0c]/75">
                  <span>Niños invitados</span>
                  <span className="rounded-md bg-[#100d0c] px-2 py-0.5 font-mono text-sm text-white">
                    {kids}
                  </span>
                </span>
                <input
                  type="range"
                  min={4}
                  max={60}
                  value={kids}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setKids(Number(e.target.value));
                  }}
                  className="w-full accent-[#c8101a]"
                />
              </label>

              <label className="block space-y-2">
                <span className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-[#100d0c]/75">
                  <span>Adultos</span>
                  <span className="rounded-md bg-[#100d0c] px-2 py-0.5 font-mono text-sm text-white">
                    {adults}
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={50}
                  value={adults}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setAdults(Number(e.target.value));
                  }}
                  className="w-full accent-[#0a2a9c]"
                />
              </label>
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#100d0c]/75">
                Tramo de edad principal
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    ["1-3", "1–3 años"],
                    ["4-6", "4–6 años"],
                    ["7-9", "7–9 años"],
                    ["10-12", "10–12 años"],
                  ] as [AgeBracket, string][]
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setActivePreset("custom");
                      setAgeBracket(val);
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-black transition-colors ${
                      ageBracket === val
                        ? "border-[#100d0c] bg-[#100d0c] text-white"
                        : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#100d0c]/75">
                Formato de piñata
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    ["pull-string", "Cintas Pull-String"],
                    ["standard-3d", "3D Estándar"],
                    ["xxl-3d", "Reforzada XXL"],
                  ] as [PinataFormat, string][]
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setActivePreset("custom");
                      setPinataFormat(val);
                    }}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-black transition-colors ${
                      pinataFormat === val
                        ? "border-[#c8101a] bg-[#c8101a] text-white"
                        : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#100d0c]/75">
                Tipo de relleno
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    ["mixed", "Mixto (Dulce+Juguete)"],
                    ["sugar-free", "100% Sin Azúcar"],
                    ["classic-candy", "Clásico Dulces"],
                  ] as [FillerMode, string][]
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setActivePreset("custom");
                      setFillerMode(val);
                    }}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-black transition-colors ${
                      fillerMode === val
                        ? "border-[#0a2a9c] bg-[#0a2a9c] text-white"
                        : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#0a2a9c]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#100d0c]/75">
                Nivel de presupuesto
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {(
                  [
                    ["diy", "Económico DIY"],
                    ["balanced", "Equilibrado"],
                    ["premium", "Premium"],
                  ] as [BudgetTier, string][]
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setActivePreset("custom");
                      setBudgetTier(val);
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-black transition-colors ${
                      budgetTier === val
                        ? "border-[#7a4a00] bg-[#7a4a00] text-white"
                        : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#7a4a00]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#0a2a9c]/20 bg-white p-4 text-xs leading-relaxed text-[#100d0c]/85">
              <strong className="text-[#0a2a9c]">Seguridad por edad:</strong> {result.safetyNote}
            </div>
          </div>

          {/* Live Results Panel */}
          <div className="space-y-6 lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-[1.5rem] bg-[#100d0c] p-5 text-[#ece0d8]">
                <p className="font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                  Dulces / Golosinas
                </p>
                <p className="mt-2 text-3xl font-black text-white">
                  {result.candyGrams > 0
                    ? `${(result.candyGrams / 1000).toFixed(2)} kg`
                    : "0 g (Sin azúcar)"}
                </p>
                <p className="mt-1 text-xs text-[#ece0d8]/75">
                  {result.candyMiniBags > 0
                    ? `~${result.candyMiniBags} bolsitas individuales`
                    : "Apto políticas escolares"}
                </p>
              </div>

              <div className="rounded-[1.5rem] bg-[#100d0c] p-5 text-[#ece0d8]">
                <p className="font-mono text-[11px] font-bold uppercase text-[#f4c95d]">
                  Mini Juguetes Piñata
                </p>
                <p className="mt-2 text-3xl font-black text-white">
                  {result.miniToysCount} uds
                </p>
                <p className="mt-1 text-xs text-[#ece0d8]/75">
                  ~{result.toysPerKid} premios/niño (+15% margen)
                </p>
              </div>

              <div className="rounded-[1.5rem] bg-[#c8101a] p-5 text-white">
                <p className="font-mono text-[11px] font-bold uppercase text-white/85">
                  Presupuesto Estimado
                </p>
                <p className="mt-2 text-3xl font-black">
                  {sym}
                  {result.budgetBreakdown.total}
                </p>
                <p className="mt-1 text-xs text-white/85">
                  {sym}
                  {result.budgetBreakdown.perKid} por niño ({result.totalGuests} personas)
                </p>
              </div>
            </div>

            {result.weightWarning && (
              <div className="rounded-2xl border border-[#c8101a]/35 bg-rose-50 px-5 py-4 text-sm font-bold text-[#a90c15]">
                ⚠️ {result.weightWarning}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-[#100d0c]/12 bg-[#f6eee9] p-5">
                <p className="font-mono text-xs font-bold uppercase text-[#7a4a00]">
                  Piñata y Recuerdos
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[#100d0c]/85">
                  <li className="flex justify-between">
                    <span>Medida recomendada:</span>
                    <strong className="text-[#100d0c]">{result.recommendedPinataCm}</strong>
                  </li>
                  <li className="flex justify-between">
                    <span>Peso estimado del relleno:</span>
                    <strong className="text-[#100d0c]">
                      {result.estimatedFillKg} kg (máx. {result.maxSafeFillKg} kg)
                    </strong>
                  </li>
                  <li className="flex justify-between">
                    <span>Bolsas / cajitas de recuerdos:</span>
                    <strong className="text-[#100d0c]">{result.favorBagsCount} uds</strong>
                  </li>
                </ul>
              </div>

              <div className="rounded-[1.5rem] border border-[#100d0c]/12 bg-[#f6eee9] p-5">
                <p className="font-mono text-xs font-bold uppercase text-[#0a2a9c]">
                  Vajilla y Arco Orgánico ({result.garlandMeters} m)
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[#100d0c]/85">
                  <li className="flex justify-between">
                    <span>Platos / Vasos / Servilletas:</span>
                    <strong className="text-[#100d0c]">
                      {result.platesCount} / {result.cupsCount} / {result.napkinsCount}
                    </strong>
                  </li>
                  <li className="flex justify-between">
                    <span>Manteles (mesas + candy bar):</span>
                    <strong className="text-[#100d0c]">{result.tableclothsCount} uds</strong>
                  </li>
                  <li className="flex justify-between">
                    <span>Globos ({result.balloonsTotal} total):</span>
                    <strong className="text-[#100d0c]">
                      {result.balloons5}×5&quot; · {result.balloons10}×10&quot; ·{" "}
                      {result.balloons12}×12&quot; · {result.balloons18}×18&quot;
                    </strong>
                  </li>
                </ul>
              </div>
            </div>

            {/* Budget Breakdown & Quick Amazon Kits */}
            <div className="rounded-[1.75rem] border border-[#100d0c]/14 bg-white p-6 shadow-sm">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]/65">
                Compra rápida en Amazon adaptada a tu cálculo
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <AmazonButton
                  queryES={
                    pinataFormat === "pull-string"
                      ? "Blue Panda pinata cintas pull string cumpleanos infantil"
                      : "Relaxdays pinata 3D cumpleanos infantil con palo y antifaz"
                  }
                  queryUS={
                    pinataFormat === "pull-string"
                      ? "Blue Panda pull string pinata birthday kids"
                      : "JOYIN large 3D birthday pinata with bat blindfold"
                  }
                  compact
                  label={`Ver Piñata (${sym}${result.budgetBreakdown.pinataAndStick})`}
                />
                <AmazonButton
                  queryES={
                    fillerMode === "sugar-free"
                      ? "Play-Doh Party Bag 15 mini botes relleno pinata sin azucar"
                      : "JOYIN lote 150 juguetes pequenos relleno pinata cumpleanos"
                  }
                  queryUS={
                    fillerMode === "sugar-free"
                      ? "Play-Doh Party Bag 15 pack mini cans pinata fillers"
                      : "JOYIN 150 pcs party favors assortment pinata fillers"
                  }
                  compact
                  label={`Ver Relleno (${sym}${result.budgetBreakdown.fillerAndCandy})`}
                />
                <AmazonButton
                  queryES="bolsas cumpleanos papel kraft infantiles recuerdos pegatinas"
                  queryUS="Blue Panda kraft party favor bags birthday bulk"
                  compact
                  label={`Ver Bolsas (${sym}${result.budgetBreakdown.favorBags})`}
                />
                <AmazonButton
                  queryES="Idaodan inflador electrico globos 600W kit arco globos organico"
                  queryUS="Idaodan electric balloon pump 600W organic balloon garland kit"
                  compact
                  label={`Ver Globos e Inflador (${sym}${result.budgetBreakdown.balloonsAndPump})`}
                />
              </div>

              {hasSlug("mejores-pinatas-cumpleanos-infantil") && (
                <div className="mt-5 flex flex-wrap gap-4 border-t border-[#100d0c]/10 pt-4 text-xs font-black">
                  <Link
                    href="/mejores-pinatas-cumpleanos-infantil/"
                    className="text-[#c8101a] underline"
                  >
                    Ranking Mejores Piñatas →
                  </Link>
                  {hasSlug("mejores-juguetes-relleno-pinata-cumpleanos") && (
                    <Link
                      href="/mejores-juguetes-relleno-pinata-cumpleanos/"
                      className="text-[#0a2a9c] underline"
                    >
                      Mejores Juguetes de Relleno →
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
