export type AgeBracket = "1-3" | "4-6" | "7-9" | "10-12";
export type PinataFormat = "pull-string" | "standard-3d" | "xxl-3d";
export type FillerMode = "mixed" | "sugar-free" | "classic-candy";
export type BudgetTier = "diy" | "balanced" | "premium";

export interface PartyPreset {
  id: string;
  label: string;
  badge: string;
  kids: number;
  adults: number;
  ageBracket: AgeBracket;
  pinataFormat: PinataFormat;
  fillerMode: FillerMode;
  budgetTier: BudgetTier;
  note: string;
}

export const PARTY_PRESETS: PartyPreset[] = [
  {
    id: "preescolar-1-3",
    label: "1–3 años · Pull-String Seguro",
    badge: "Sin piezas pequeñas",
    kids: 12,
    adults: 16,
    ageBracket: "1-3",
    pinataFormat: "pull-string",
    fillerMode: "sugar-free",
    budgetTier: "balanced",
    note: "Piñata de cintas sin palo, snacks blandos o detalles grandes seguros (Play-Doh, pelotas blandas, pegatinas).",
  },
  {
    id: "infantil-4-6",
    label: "4–6 años · Unicornio / Dinosaurio",
    badge: "Más popular",
    kids: 18,
    adults: 14,
    ageBracket: "4-6",
    pinataFormat: "standard-3d",
    fillerMode: "mixed",
    budgetTier: "balanced",
    note: "Equilibrio ideal: 55% mini juguetes variados + 45% bolsitas individuales de golosinas y arco orgánico de 2,5 m.",
  },
  {
    id: "primaria-7-9",
    label: "7–9 años · Fútbol / Aventura",
    badge: "Alta energía",
    kids: 24,
    adults: 12,
    ageBracket: "7-9",
    pinataFormat: "xxl-3d",
    fillerMode: "mixed",
    budgetTier: "balanced",
    note: "Piñata 3D reforzada XXL, relleno con fidgets, tatuajes luminosos, mini coches y gymkhana al aire libre.",
  },
  {
    id: "preteen-10-12",
    label: "10–12 años · Gamer / K-Pop Glow",
    badge: "Tendencia",
    kids: 20,
    adults: 8,
    ageBracket: "10-12",
    pinataFormat: "xxl-3d",
    fillerMode: "mixed",
    budgetTier: "premium",
    note: "Temática inmersiva con photocall neón, pulseras luminosas, estación de palomitas/algodón y premios útiles.",
  },
  {
    id: "colegio-sin-azucar",
    label: "Cumpleaños Escolar Sin Azúcar",
    badge: "Apto alergias",
    kids: 25,
    adults: 4,
    ageBracket: "4-6",
    pinataFormat: "pull-string",
    fillerMode: "sugar-free",
    budgetTier: "diy",
    note: "100% libre de golosinas y alérgenos: mini botes Play-Doh, sellos, lápices y bolsitas de papel kraft.",
  },
];

export interface PartyCalculationInput {
  kids: number;
  adults: number;
  ageBracket: AgeBracket;
  pinataFormat: PinataFormat;
  fillerMode: FillerMode;
  budgetTier: BudgetTier;
  currency: "EUR" | "USD";
}

export interface PartyCalculationResult {
  totalGuests: number;
  candyGrams: number;
  candyMiniBags: number;
  miniToysCount: number;
  toysPerKid: number;
  favorBagsCount: number;
  recommendedPinataLiters: number;
  recommendedPinataCm: string;
  maxSafeFillKg: number;
  estimatedFillKg: number;
  weightWarning: string | null;
  safetyNote: string;
  platesCount: number;
  cupsCount: number;
  napkinsCount: number;
  tableclothsCount: number;
  balloonsTotal: number;
  balloons5: number;
  balloons10: number;
  balloons12: number;
  balloons18: number;
  garlandMeters: number;
  budgetBreakdown: {
    pinataAndStick: number;
    fillerAndCandy: number;
    favorBags: number;
    tablewareAndDecor: number;
    balloonsAndPump: number;
    total: number;
    perKid: number;
  };
}

export function calculatePartyPlan(input: PartyCalculationInput): PartyCalculationResult {
  const kids = Math.max(4, Math.min(80, Math.round(input.kids)));
  const adults = Math.max(0, Math.min(80, Math.round(input.adults)));
  const totalGuests = kids + adults;

  // Candy grams & mini toys per child based on age bracket & filler mode
  const baseCandyPerKid: Record<AgeBracket, number> = {
    "1-3": 35,
    "4-6": 75,
    "7-9": 95,
    "10-12": 110,
  };
  const baseToysPerKid: Record<AgeBracket, number> = {
    "1-3": 3,
    "4-6": 5,
    "7-9": 5,
    "10-12": 4,
  };

  let candyMultiplier = 1;
  let toyMultiplier = 1;
  if (input.fillerMode === "sugar-free") {
    candyMultiplier = 0;
    toyMultiplier = 1.45;
  } else if (input.fillerMode === "classic-candy") {
    candyMultiplier = 1.35;
    toyMultiplier = 0.45;
  }

  // 15% buffer so every child gets a fair share even when older kids scoop faster
  const candyGrams = Math.round((kids * baseCandyPerKid[input.ageBracket] * candyMultiplier * 1.15) / 50) * 50;
  const candyMiniBags = candyGrams > 0 ? Math.ceil(candyGrams / 22) : 0;
  const toysPerKid = Math.max(2, Math.round(baseToysPerKid[input.ageBracket] * toyMultiplier));
  const miniToysCount = Math.ceil(kids * toysPerKid * 1.15);

  const favorBagsCount = kids + Math.max(2, Math.ceil(kids * 0.1));

  // Estimated fill weight (candy + ~14g average per small toy)
  const estimatedFillKg = Number(((candyGrams + miniToysCount * 14) / 1000).toFixed(2));

  const formatSpecs: Record<
    PinataFormat,
    { maxKg: number; liters: number; cm: string }
  > = {
    "pull-string": { maxKg: 1.8, liters: 14, cm: "40–45 cm (trampilla de cintas)" },
    "standard-3d": { maxKg: 2.5, liters: 20, cm: "45–55 cm (cartón 3 capas)" },
    "xxl-3d": { maxKg: 4.0, liters: 32, cm: "60–75 cm (reforzada XXL)" },
  };
  const fSpec = formatSpecs[input.pinataFormat];

  let weightWarning: string | null = null;
  if (estimatedFillKg > fSpec.maxKg) {
    weightWarning = `El relleno estimado (${estimatedFillKg} kg) supera la carga segura de este formato (${fSpec.maxKg} kg). Reparte el excedente directamente en las ${favorBagsCount} bolsas de recuerdos o elige una piñata XXL.`;
  }

  const safetyNote =
    input.ageBracket === "1-3"
      ? "Alerta 1–3 años: evita caramelos duros, globos desinflados al alcance y juguetes menores de 3,2 cm. Usa piñata pull-string de cintas y premios grandes (Play-Doh, pelotas blandas, pegatinas)."
      : input.ageBracket === "4-6"
        ? "Consejo 4–6 años: fija un círculo de seguridad de 2,5 metros si usas bate, ordena por estatura de menor a mayor y reserva 2 premios extra por si algún peque recoge menos."
        : input.ageBracket === "7-9"
          ? "Consejo 7–9 años: alterna 3 golpes con antifaz por niño, combina mini fidgets o tatuajes luminosos con golosinas envueltas individualmente para mantener la higiene."
          : "Consejo 10–12 años: apuesta por premios útiles (llaveros, pulseras LED, sobres coleccionables o cupones reto) y usa una piñata reforzada XXL o dinámica por estaciones.";

  // Tableware & tablecloths
  const platesCount = Math.ceil(totalGuests * 1.6);
  const cupsCount = Math.ceil(totalGuests * 1.5);
  const napkinsCount = Math.ceil(totalGuests * 3.2);
  const tableclothsCount = Math.max(2, Math.ceil(totalGuests / 14) + 1); // +1 for candy bar

  // Organic Balloon Garland sizing
  const garlandMeters = kids <= 14 ? 2.5 : kids <= 24 ? 3.5 : 4.5;
  const balloonsTotal = Math.round(garlandMeters * 34);
  const balloons5 = Math.round(balloonsTotal * 0.34);
  const balloons10 = Math.round(balloonsTotal * 0.38);
  const balloons12 = Math.round(balloonsTotal * 0.22);
  const balloons18 = Math.max(4, balloonsTotal - balloons5 - balloons10 - balloons12);

  // Budget estimation (EUR / USD)
  const fx = input.currency === "USD" ? 1.08 : 1;
  const tierFactor = input.budgetTier === "diy" ? 0.72 : input.budgetTier === "premium" ? 1.48 : 1;

  const pinataBase =
    input.pinataFormat === "xxl-3d" ? 29 : input.pinataFormat === "standard-3d" ? 21 : 18;
  const pinataAndStick = Math.round(pinataBase * tierFactor * fx);
  const fillerAndCandy = Math.round(
    ((candyGrams / 1000) * 10.5 + miniToysCount * 0.28) * tierFactor * fx
  );
  const favorBags = Math.round(favorBagsCount * 0.65 * tierFactor * fx);
  const tablewareAndDecor = Math.round((16 + totalGuests * 0.85) * tierFactor * fx);
  const balloonsAndPump = Math.round((15 + garlandMeters * 4.5) * tierFactor * fx);
  const total =
    pinataAndStick + fillerAndCandy + favorBags + tablewareAndDecor + balloonsAndPump;
  const perKid = Number((total / kids).toFixed(2));

  return {
    totalGuests,
    candyGrams,
    candyMiniBags,
    miniToysCount,
    toysPerKid,
    favorBagsCount,
    recommendedPinataLiters: fSpec.liters,
    recommendedPinataCm: fSpec.cm,
    maxSafeFillKg: fSpec.maxKg,
    estimatedFillKg,
    weightWarning,
    safetyNote,
    platesCount,
    cupsCount,
    napkinsCount,
    tableclothsCount,
    balloonsTotal,
    balloons5,
    balloons10,
    balloons12,
    balloons18,
    garlandMeters,
    budgetBreakdown: {
      pinataAndStick,
      fillerAndCandy,
      favorBags,
      tablewareAndDecor,
      balloonsAndPump,
      total,
      perKid,
    },
  };
}
