export const SITE_DOMAIN = "MiPinata.top";
export const SITE_NAME = "MiPiñata";
export const SITE_TAGLINE = "Piñatas, Fiestas Infantiles y Calculadora de Dulces";
export const SITE_URL = "https://mipinata.top";
export const LAUNCH_DATE_ISO = "2026-12-29";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialUrl: "https://charlielingan.com",
} as const;

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  accent: string;
  description: string;
  hubIntro: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "pinatas-infantiles-golpear",
    name: "Piñatas Clásicas y 3D para Golpear",
    shortName: "Piñatas 3D",
    icon: "🎉",
    accent: "#c8101a",
    description:
      "Piñatas 3D tradicionales de cartón reforzado, diseños XXL de unicornio, dinosaurio, fútbol, estrellas, palos decorados y antifaces en Amazon.",
    hubIntro:
      "Comparamos las piñatas tridimensionales más resistentes para golpear con bate, su capacidad real en kilos de relleno, marcas líderes como Relaxdays, Amscan, Unique Party y JOYIN, además de guías paso a paso para fabricar y colgar piñatas seguras en casa o jardín.",
  },
  {
    id: "pinatas-cintas-numeros-tematicas",
    name: "Piñatas Pull-String, Números y 1er Año",
    shortName: "Cintas y Números",
    icon: "🎀",
    accent: "#0a2a9c",
    description:
      "Piñatas de cintas (pull-string) seguras sin palo para niños pequeños, piñatas de números personalizadas para cada edad y diseños de primer cumpleaños.",
    hubIntro:
      "Si celebras con peques de 1 a 5 años o en un salón interior sin espacio para batear, las piñatas de cintas pull-string de Blue Panda, Amscan y Nislai evitan golpes y mantienen intacto el recuerdo. Aquí reunimos análisis de modelos, números y cálculos exactos.",
  },
  {
    id: "rellenos-pinata-juguetes-premios",
    name: "Rellenos de Piñata, Mini Juguetes y Dulces",
    shortName: "Rellenos y Dulces",
    icon: "🍬",
    accent: "#7a4a00",
    description:
      "Lotes de mini juguetes, packs sin azúcar para colegios, Play-Doh Party Bag, fidget toys, tatuajes luminosos y bolsitas individuales de caramelos.",
    hubIntro:
      "Elegir bien el relleno evita que la piñata pese demasiado o provoque peleas. Evaluamos lotes de 100–150 juguetes de JOYIN, Neliblu, Baker Ross, Play-Doh y golosinas individuales Haribo o Chupa Chups, junto con fórmulas exactas por niño y alternativas aptas para alergias.",
  },
  {
    id: "bolsas-cumpleanos-cajitas-recuerdos",
    name: "Bolsas de Cumpleaños, Cajitas y Recuerdos",
    shortName: "Bolsas y Recuerdos",
    icon: "🛍️",
    accent: "#c8101a",
    description:
      "Bolsas de papel kraft reforzado, cajitas Gable Box con asa, mochilitas de cuerdas reutilizables y detalles útiles para cada invitado.",
    hubIntro:
      "Del clásico aguinaldo de plástico a bolsas ecológicas de papel kraft, cajas troqueladas Meri Meri o mochilas reutilizables JOYIN que los niños usan todo el año. Encuentra comparativas de resistencia, gramaje e ideas de recuerdos por menos de 2 €/$ por invitado.",
  },
  {
    id: "kits-tematicos-cumpleanos",
    name: "Kits Temáticos Integrales de Cumpleaños",
    shortName: "Kits Temáticos",
    icon: "🦕",
    accent: "#0a2a9c",
    description:
      "Sets todo en uno de decoración, photocall y mesa para fiestas de Dinosaurios, Unicornio, Gamer, Espacio Profundo, Safari, Teddy Bear y licencias.",
    hubIntro:
      "Analizamos los kits temáticos más completos y coherentes de Meri Meri, Ginger Ray, Procos, Amscan y Creative Converting para lograr estética de producción profesional sin gastar horas buscando piezas sueltas, junto a guías de tendencias Google Trends.",
  },
  {
    id: "vajillas-desechables-manteles-candy-bar",
    name: "Vajillas Eco, Manteles y Mesa Dulce",
    shortName: "Vajilla y Candy Bar",
    icon: "🧁",
    accent: "#7a4a00",
    description:
      "Platos troquelados festoneados, vajilla biodegradable sin plástico, manteles impermeables PEVA, faldones y soportes de cupcakes para Candy Bar.",
    hubIntro:
      "Desde platos rígidos que no se doblan con la tarta hasta stands de 3 pisos Wilton y vajillas certificadas FSC de Ginger Ray o Procos. Incluye guías prácticas de medidas de mantel, montaje de mesas dulces a doble altura y señalización de alérgenos.",
  },
  {
    id: "globos-arcos-infladores",
    name: "Globos, Arcos Orgánicos e Infladores",
    shortName: "Globos e Infladores",
    icon: "🎈",
    accent: "#c8101a",
    description:
      "Kits de arcos de globos orgánicos, látex profesional Sempertex y Kalisan, números foil de 100 cm e infladores eléctricos rápidos Idaodan y Lagenda.",
    hubIntro:
      "Monta un rincón de globos profesional en 40 minutos. Comparamos infladores eléctricos de doble boquilla y calibradores digitales, kits completos Sweet Baby Co. y globos de látex grueso, además de tutoriales de proporciones 5\"–18\", double-stuffing y fijación sin dañar la pared.",
  },
  {
    id: "accesorios-animacion-maquinas-fiesta",
    name: "Animación, Máquinas y Talleres DIY",
    shortName: "Animación y DIY",
    icon: "🫧",
    accent: "#0a2a9c",
    description:
      "Máquinas de burbujas Gazillion, palomiteros y algodón de azúcar Cecotec/Gadgy, pintacaras hipoalergénicos Snazaroo, talleres Baker Ross y juegos.",
    hubIntro:
      "Convierte el cumpleaños en una experiencia participativa inolvidable: probamos máquinas de pompas, algodón de azúcar y palomitas, kits de pintacaras al agua y sets de manualidades DIY junto a gymkhanas, búsquedas del tesoro y cronogramas minuto a minuto.",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
