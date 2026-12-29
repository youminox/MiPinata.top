#!/usr/bin/env node
/**
 * Generates data/seo-plan.json (compact 1-line-per-object) for MiPinata.top:
 * - 320 unique, 0%-cannibalization articles across 8 clusters (40 per cluster)
 * - 160 transactional (16 top-ranking, 76 single-product, 36 product-type, 16 brand, 16 vs-comparison)
 * - 160 informational (Google Trends Spanish party/DIY/games/calculations/allergy/logistics topics)
 * - Exactly 20 requiresImage: true (all Day-1 indexed transactional star articles)
 * - 64 Day-1 indexed (20%, 8 per cluster, releaseAt: 2026-12-28)
 * - 256 Vault scheduled daily across 120 days (2026-12-29..2027-04-27, 64/month = 20%/month, Round-Robin)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_PATH = path.join(ROOT, "data", "seo-plan.json");
const LAUNCH_DATE = "2026-12-29";

function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// 20 exact Day-1 transactional articles with unique realistic WebP visual briefs
const IMAGE_BRIEFS = {
  "mejores-pinatas-cumpleanos-infantil":
    "Colorful collection of handcrafted 3D crepe-paper children's birthday piñatas (unicorn, star, and dinosaur) hanging outdoors above a sunny garden party table",
  "mejores-palos-antifaces-kits-romper-pinata":
    "Festive crepe-paper decorated wooden piñata bat, vibrant satin blindfolds, and confetti packets arranged neatly on a sunlit wooden patio bench",
  "pinata-unicornio-3d-relaxdays-xxl":
    "Large pastel-and-white 3D unicorn birthday piñata with golden horn and flowing tissue-paper mane suspended from a garden pergola in warm sunlight",
  "mejores-pinatas-cintas-pull-string-ninos":
    "Safe pull-string rainbow and star birthday piñatas with long cascading colorful satin ribbons hanging inside a bright minimalist family living room",
  "mejores-pinatas-numeros-cumpleanos":
    "Vibrant fringed crepe-paper number-shaped birthday piñatas in pastel gold, cobalt, and coral arranged on a sunlit birthday backdrop table",
  "pinata-dinosaurio-pull-string-blue-panda":
    "Playful green T-Rex dinosaur pull-string piñata with colorful ribbons dangling beneath it beside jungle leaf garlands on a bright terrace",
  "mejores-juguetes-relleno-pinata-cumpleanos":
    "Organized flat-lay of colorful small children's party favor toys including mini spinning tops, pull-back cars, slap bracelets, and mini puzzles on birch wood",
  "mejores-dulces-golosinas-rellenar-pinatas":
    "Assortment of individually wrapped gummy mini bags, fruit lollipops, and festive marshmallows spilling beside an open piñata on a linen tablecloth",
  "play-doh-party-bag-pack-15-mini-botes":
    "Cheerful rainbow lineup of fifteen colorful mini modeling-clay party tubs arranged with wooden rolling pins and cookie cutters on a sunlit kids craft table",
  "mejores-bolsas-cumpleanos-infantiles-regalos":
    "Row of sturdy pastel and kraft paper birthday favor bags sealed with colorful stickers and ribbon handles ready on a bright entry console",
  "mejores-cajitas-sorpresa-recuerdos-cumpleanos":
    "Cute gable-top cardboard party favor boxes with handles in soft pastel and polka-dot finishes filled with tissue paper on a sunny dining table",
  "mejores-kits-decoracion-cumpleanos-tematicos":
    "Complete coordinated children's birthday party setup with paper bunting, honeycomb balls, themed table runner, and layered dessert table in a sunlit room",
  "mejores-kits-cumpleanos-dinosaurios-safari":
    "Jungle dinosaur and safari themed kids birthday table with tropical leaf centerpieces, earthy kraft plates, and green-and-gold balloon accents",
  "kit-decoracion-cumpleanos-meri-meri-dinosaur-kingdom":
    "Artisanal die-cut dinosaur paper plates, metallic gold foil scalloped napkins, and whimsical dino cupcake toppers styled on a pale oak table",
  "mejores-vajillas-desechables-cumpleanos-infantil":
    "Stack of eco-friendly scalloped pastel paper plates, striped paper cups, wooden cutlery, and cloth-feel napkins on a bright family brunch table",
  "mejores-manteles-soportes-mesa-dulce-candy-bar":
    "Three-tier white cupcake stand filled with frosted cupcakes, colorful macarons, and glass candy jars over a crisp pastel tablecloth with table skirt",
  "mejores-kits-arco-globos-organico-cumpleanos":
    "Lush asymmetric organic balloon garland arch mixing 5-inch, 10-inch, and 18-inch matte sage, cream, terracotta, and gold latex balloons framing a sunny wall",
  "mejores-infladores-electricos-globos-fiestas":
    "Compact dual-nozzle electric balloon air pump surrounded by freshly inflated colorful matte latex balloons, tying tools, and garland strip on a workbench",
  "mejores-maquinas-burbujas-algodon-palomitas-fiestas":
    "Festive backyard birthday snack and play corner with an automatic bubble blower sending iridescent bubbles across a lawn next to a retro popcorn maker",
  "mejores-kits-pintacaras-manualidades-cumpleanos":
    "Bright kids birthday craft station with water-based hypoallergenic face paint palettes, soft brushes, blank felt masks, and colorful paper crowns",
};

// Format helper for concise definitions:
// [slug, subtype, primaryKeyword, title, amazonBrandsModels, day1Bonus?]
const CLUSTER_TX = {
  "pinatas-infantiles-golpear": [
    ["mejores-pinatas-cumpleanos-infantil", "top-ranking", "mejores pinatas cumpleanos infantil", "Mejores Piñatas de Cumpleaños Infantil en Amazon", ["Relaxdays Piñata Unicornio XXL", "Blue Panda Pull-String Dinosaurio", "Unique Party Burrito Mexicano", "Amscan Piñata Estrella Foil", "JOYIN Piñata Taco Fiesta"]],
    ["mejores-palos-antifaces-kits-romper-pinata", "top-ranking", "mejores palos y antifaces para pinata", "Mejores Palos, Antifaces y Kits para Romper Piñatas", ["Relaxdays Palo y Antifaz Piñata", "Amscan Piñata Buster Kit", "Boland Palo Decorado Papel Crepé", "Unique Party Antifaz y Bate Fiesta", "JOYIN Set Bate y Venda Ojos"]],
    ["pinata-unicornio-3d-relaxdays-xxl", "single-product", "pinata unicornio 3d relaxdays xxl", "Relaxdays Piñata Unicornio 3D XXL: Análisis y Capacidad", ["Relaxdays Piñata Unicornio XXL", "Blue Panda Unicornio Pull-String", "Unique Party Unicornio 3D"]],
    ["pinata-burrito-mexicano-unique-party", "single-product", "pinata burrito mexicano unique party", "Unique Party Piñata Burrito Mexicano: Opiniones y Medidas", ["Unique Party Burrito Mexicano", "JOYIN Fiesta Donkey Piñata", "Relaxdays Piñata Llama Alpaca"], true],
    ["pinata-dinosaurio-trex-relaxdays", "single-product", "pinata dinosaurio t-rex relaxdays", "Relaxdays Piñata Dinosaurio T-Rex 3D: Análisis Completo", ["Relaxdays Piñata Dinosaurio T-Rex", "Blue Panda Dinosaurio 3D", "JOYIN Dinosaur Piñata Set"]],
    ["pinata-balon-futbol-3d-relaxdays", "single-product", "pinata balon de futbol relaxdays", "Relaxdays Piñata Balón de Fútbol 3D: Resistencia y Relleno", ["Relaxdays Piñata Balón Fútbol", "Unique Party Piñata Fútbol Esfera", "Folat Piñata Balón Deportivo"]],
    ["pinata-estrella-7-picos-unique-party", "single-product", "pinata estrella 7 picos unique party", "Unique Party Piñata Estrella Metalizada: Análisis en Amazon", ["Unique Party Estrella Foil", "Amscan Estrella Dorada 3D", "Relaxdays Piñata Estrella Arcoíris"]],
    ["pinata-cofre-tesoro-pirata-relaxdays", "single-product", "pinata cofre pirata relaxdays", "Relaxdays Piñata Cofre del Tesoro Pirata: Pruebas y Pros", ["Relaxdays Piñata Cofre Pirata", "Unique Party Barco Pirata 3D", "Amscan Piñata Pirata Calavera"]],
    ["pinata-spiderman-amscan-oficial", "single-product", "pinata spiderman amscan", "Amscan Piñata Spider-Man Oficial: Análisis para Cumpleaños", ["Amscan Piñata Spider-Man", "Procos Piñata Avengers", "Amscan Piñata Batman 3D"]],
    ["pinata-minecraft-creeper-amscan", "single-product", "pinata minecraft creeper amscan", "Amscan Piñata Minecraft Creeper y TNT: Opiniones Reales", ["Amscan Piñata Minecraft Creeper", "Unique Party Gaming Controller Piñata", "Blue Panda Piñata Pixel Verde"]],
    ["pinata-llama-alpaca-relaxdays", "single-product", "pinata llama alpaca relaxdays", "Relaxdays Piñata Llama Alpaca con Flecos: Ficha y Capacidad", ["Relaxdays Piñata Llama Alpaca", "Blue Panda Llama Arcoíris", "Unique Party Llama Fiesta"]],
    ["pinata-taco-fiesta-jumbo-joyin", "single-product", "pinata taco fiesta joyin", "JOYIN Piñata Taco Jumbo con Bate y Antifaz: Análisis", ["JOYIN Piñata Taco Fiesta", "Unique Party Burrito Mexicano", "Blue Panda Piñata Aguacate"]],
    ["pinatas-gigantes-xxl-muchos-ninos", "product-type", "pinatas gigantes xxl cumpleanos", "Mejores Piñatas Gigantes XXL para Más de 25 Niños", ["Relaxdays Unicornio XXL", "JOYIN Jumbo Star 30\"", "Blue Panda Arcoíris Grande", "APINATA4U Estrella XXL"]],
    ["pinatas-plegables-carton-reforzado", "product-type", "pinatas plegables carton reforzado", "Mejores Piñatas Plegables Fáciles de Guardar y Enviar", ["Amscan Piñata Plegable Estrella", "Verbetena Piñata Plegable Infantil", "Nislai Piñata Plegable 3D", "Unique Party Piñata Plana"]],
    ["pinatas-tematicas-superheroes-gamer", "product-type", "pinatas super heroes y gamer", "Mejores Piñatas de Superhéroes, Fútbol y Videojuegos", ["Amscan Spider-Man", "Amscan Minecraft Creeper", "Unique Party Mando Gamer", "Relaxdays Balón de Fútbol"]],
    ["pinatas-economicas-menos-de-15-euros", "product-type", "pinatas baratas menos de 15 euros", "Mejores Piñatas Baratas en Amazon por Menos de 15 €/$", ["Unique Party Burrito Clásico", "Boland Piñata Arcoíris", "Folat Piñata Estrella", "Verbetena Piñata Infantil"]],
    ["mejores-pinatas-relaxdays-comparativa", "brand", "pinatas relaxdays catalogo", "Mejores Piñatas Relaxdays en Amazon: Comparativa de Modelos", ["Relaxdays Unicornio XXL", "Relaxdays T-Rex", "Relaxdays Balón Fútbol", "Relaxdays Cofre Pirata", "Relaxdays Llama"]],
    ["mejores-pinatas-unique-party-modelos", "brand", "pinatas unique party opiniones", "Mejores Piñatas Unique Party: Gamas Clásicas y Foil", ["Unique Party Burrito Mexicano", "Unique Party Estrella Foil", "Unique Party Barco Pirata", "Unique Party Números"]],
    ["relaxdays-vs-unique-party-pinatas", "vs-comparison", "relaxdays vs unique party pinatas", "Relaxdays vs Unique Party: Qué Piñata 3D Resiste Más", ["Relaxdays Piñata 3D XXL", "Unique Party Piñata Clásica"]],
    ["pinata-3d-golpear-vs-plegable-carton", "vs-comparison", "pinata 3d vs pinata plegable", "Piñata 3D de Golpear vs Piñata Plegable: Cuál Comprar", ["Relaxdays Piñata 3D Reforzada", "Amscan Piñata Plegable"]],
  ],

  "pinatas-cintas-numeros-tematicas": [
    ["mejores-pinatas-cintas-pull-string-ninos", "top-ranking", "mejores pinatas de cintas pull string", "Mejores Piñatas de Cintas (Pull-String) Seguras en Amazon", ["Blue Panda Nube Arcoíris Pull-String", "Blue Panda Dinosaurio Pull-String", "Amscan Pull-String Patrulla Canina", "Nislai Piñata Cintas Estrella", "Unique Party Pull-String Burrito"]],
    ["mejores-pinatas-numeros-cumpleanos", "top-ranking", "mejores pinatas de numeros cumpleanos", "Mejores Piñatas de Números (1 al 9) para Cumpleaños", ["Blue Panda Número Pastel Arcoíris", "Blue Panda Número Dorado Foil", "Unique Party Número Multicolor", "Relaxdays Piñata Número 3D", "APINATA4U Número Gigante"]],
    ["pinata-dinosaurio-pull-string-blue-panda", "single-product", "pinata dinosaurio pull string blue panda", "Blue Panda Piñata Dinosaurio Pull-String: Análisis Real", ["Blue Panda Dinosaurio Pull-String", "JOYIN Dinosaur Pull-String", "Amscan Dinosaurio 3D"]],
    ["pinata-nube-arcoiris-blue-panda", "single-product", "pinata nube arcoiris blue panda", "Blue Panda Piñata Nube Arcoíris de Cintas: Pros y Capacidad", ["Blue Panda Nube Arcoíris Pull-String", "Relaxdays Piñata Arcoíris", "Unique Party Arcoíris Cintas"], true],
    ["pinata-castillo-princesas-blue-panda", "single-product", "pinata castillo princesas blue panda", "Blue Panda Piñata Castillo de Princesas Pull-String: Reseña", ["Blue Panda Castillo Princesas", "Amscan Princesas Disney Pull-String", "Relaxdays Corona Princesa"]],
    ["pinata-cohete-espacial-blue-panda", "single-product", "pinata cohete espacial blue panda", "Blue Panda Piñata Cohete Espacial: Medidas y Relleno Ideal", ["Blue Panda Cohete Espacial", "Unique Party Astronauta Piñata", "Amscan Planetas Espaciales"]],
    ["pinata-patrulla-canina-amscan-cintas", "single-product", "pinata patrulla canina amscan", "Amscan Piñata Patrulla Canina de Cintas: Análisis Oficial", ["Amscan Patrulla Canina Pull-String", "Procos Piñata Paw Patrol", "Verbetena Piñata Patrulla"]],
    ["pinata-frozen-elsa-anna-amscan", "single-product", "pinata frozen amscan cintas", "Amscan Piñata Frozen de Cintas: Capacidad y Opiniones", ["Amscan Piñata Frozen Pull-String", "Procos Piñata Frozen II", "Blue Panda Copo de Nieve"]],
    ["pinata-sirena-cola-pastel-blue-panda", "single-product", "pinata sirena blue panda", "Blue Panda Piñata Cola de Sirena Pastel: Ficha Técnica", ["Blue Panda Cola de Sirena", "Relaxdays Piñata Sirena", "Unique Party Bajo el Mar"]],
    ["pinata-excavadora-construccion-blue-panda", "single-product", "pinata excavadora construccion blue panda", "Blue Panda Piñata Camión Excavadora: Ideal Fiestas Obras", ["Blue Panda Camión Excavadora", "JOYIN Construction Truck Piñata", "Amscan Tractor Infantil"]],
    ["pinata-peppa-pig-amscan-pull-string", "single-product", "pinata peppa pig amscan", "Amscan Piñata Peppa Pig Pull-String para 2 a 4 Años", ["Amscan Peppa Pig Pull-String", "Procos Piñata Peppa Pig", "Verbetena Piñata Infantil"]],
    ["pinatas-primer-cumpleanos-numero-1", "product-type", "pinata primer cumpleanos numero 1", "Mejores Piñatas de Primer Cumpleaños (Número 1 y Bebés)", ["Blue Panda Número 1 Pastel Oro", "Blue Panda Osito Teddy Pull-String", "Ginger Ray Mini Piñata Pastel", "Unique Party Número 1"]],
    ["pinatas-mini-pequenas-mesa-dulce", "product-type", "mini pinatas pequenas decoracion mesa", "Mejores Mini Piñatas Decorativas para Mesa Dulce e Invitados", ["Blue Panda Pack 6 Mini Burritos", "JOYIN Mini Piñatas Arcoíris 12 uds", "Unique Party Mini Estrella", "Meri Meri Mini Piñatas"]],
    ["pinatas-tematicas-safari-animales-selva", "product-type", "pinatas animales safari selva", "Mejores Piñatas de Animales de la Selva y Safari en Amazon", ["Blue Panda León Safari", "Blue Panda Jirafa Pull-String", "Relaxdays Perezoso 3D", "JOYIN Mono Jungla"]],
    ["pinatas-pastel-boho-oro-rosa", "product-type", "pinatas pastel boho oro rosa", "Mejores Piñatas en Tonos Pastel, Oro Rosa y Estética Boho", ["Blue Panda Número Oro Rosa", "Blue Panda Arcoíris Boho", "Ginger Ray Piñata Pastel", "Meri Meri Piñata Estrella Dorada"]],
    ["pinatas-cintas-interiores-salones", "product-type", "pinatas seguras para interiores piso", "Mejores Piñatas Seguras para Interiores y Pisos Pequeños", ["Blue Panda Pull-String Nube", "Nislai Piñata Cintas Plegable", "Amscan Pull-String Clásica", "Verbetena Piñata Cintas"]],
    ["mejores-pinatas-blue-panda-guia-marca", "brand", "blue panda pinatas amazon opiniones", "Mejores Piñatas Blue Panda: Guía Completa de su Catálogo", ["Blue Panda Nube Arcoíris", "Blue Panda Dinosaurio", "Blue Panda Números 1-9", "Blue Panda Cohete", "Blue Panda Castillo"]],
    ["mejores-pinatas-amscan-licencias", "brand", "amscan pinatas licencias oficiales", "Mejores Piñatas Amscan con Licencias Oficiales en Amazon", ["Amscan Patrulla Canina", "Amscan Spider-Man", "Amscan Frozen", "Amscan Minecraft", "Amscan Peppa Pig"]],
    ["pinata-cintas-pull-string-vs-golpear-tradicional", "vs-comparison", "pinata de cintas vs pinata de golpear", "Piñata de Cintas (Pull-String) vs Golpear: Cuál Conviene", ["Blue Panda Pull-String 3 Capas", "Relaxdays Piñata 3D Golpear"]],
    ["blue-panda-vs-amscan-pinatas-cintas", "vs-comparison", "blue panda vs amscan pinatas", "Blue Panda vs Amscan en Piñatas de Cintas: Comparativa", ["Blue Panda Pull-String Temática", "Amscan Pull-String Licencia"]],
  ],

  "rellenos-pinata-juguetes-premios": [
    ["mejores-juguetes-relleno-pinata-cumpleanos", "top-ranking", "mejores juguetes relleno pinata cumpleanos", "Mejores Lotes de Juguetes Pequeños para Rellenar Piñatas", ["JOYIN Lote 150 Juguetes Piñata", "Neliblu Caja 100 Fidget Toys", "Play-Doh Party Bag 15 Botes", "Baker Ross Pack Juguetes Bolsillo", "Syncfun Surtido 120 Premios"]],
    ["mejores-dulces-golosinas-rellenar-pinatas", "top-ranking", "mejores dulces golosinas rellenar pinatas", "Mejores Dulces y Bolsitas Individuales para Piñatas", ["Haribo Favoritos Mini Bolsitas 1 kg", "Chupa Chups The Best Of 100 uds", "Fini Fiesta Mix Sin Gluten", "Vidal Surtido Cumpleaños Envuelto", "Trolli Mini Bolsitas Golosinas"]],
    ["play-doh-party-bag-pack-15-mini-botes", "single-product", "play-doh party bag 15 mini botes", "Play-Doh Party Bag Pack 15 Mini Botes: Análisis para Piñatas", ["Play-Doh Party Bag 15 Mini Botes", "Baker Ross Mini Plastilina", "JOYIN Mini Masas Moldeables"]],
    ["joyin-lote-150-juguetes-relleno-pinata", "single-product", "joyin lote 150 juguetes pinata", "JOYIN Lote 150 Juguetes Relleno Piñata: Qué Trae y Calidad", ["JOYIN Lote 150 Juguetes Piñata", "Neliblu Pack 100 Juguetes", "Syncfun 120 Party Favors"], true],
    ["neliblu-caja-100-fidget-toys-pinata", "single-product", "neliblu 100 fidget toys pinata", "Neliblu Pack 100 Fidget Toys para Piñatas: Análisis Real", ["Neliblu Caja 100 Fidget Toys", "JOYIN Sensory Fidget Pack 50", "Kleeger Pack Pop-It Llaveros"]],
    ["partywind-tatuajes-temporales-luminosos-200", "single-product", "partywind tatuajes temporales luminosos", "Partywind Tatuajes Luminosos 200+ uds: Top Relleno Seguro", ["Partywind Tatuajes Luminosos 200 uds", "Baker Ross Calcomanías Infantiles", "JOYIN Stickers y Tatuajes Fiesta"]],
    ["haribo-favoritos-mini-bolsitas-1kg", "single-product", "haribo favoritos mini bolsitas 1kg", "Haribo Favoritos Mini Bolsitas 1 kg: Cuántas Trae y Análisis", ["Haribo Favoritos Mini 1 kg", "Haribo Goldbären Mini Bolsas", "Fini Bolsitas Individuales Mix"]],
    ["chupa-chups-the-best-of-bolsa-100", "single-product", "chupa chups the best of 100", "Chupa Chups The Best Of 100 Piruletas: ¿Conviene para Piñata?", ["Chupa Chups The Best Of 100", "Vidal Piruletas Corazón Fiesta", "Fini Boom Piruletas Surtidas"]],
    ["joyin-mini-coches-pull-back-pack", "single-product", "joyin mini coches pull back fiesta", "JOYIN Pack Mini Coches Pull-Back: Premios Resistentes", ["JOYIN Mini Coches Pull-Back 24/36", "Baker Ross Mini Vehículos", "Neliblu Coches Fricción Pack"]],
    ["baker-ross-mini-aviones-planeadores-pack", "single-product", "baker ross mini aviones planeadores", "Baker Ross Mini Aviones Planeadores: Relleno Ligero Ideal", ["Baker Ross Aviones Planeadores", "JOYIN Planeadores Espuma Fiesta", "Neliblu Mini Cometas y Aviones"]],
    ["lego-creator-polybags-premios-cumpleanos", "single-product", "lego polybags regalos invitados cumpleanos", "LEGO Mini Polybags como Premio Estrella de Cumpleaños", ["LEGO Creator 3-en-1 Polybags", "LEGO City Mini Bolsas", "Play-Doh Party Bag 15 Botes"]],
    ["fini-fiesta-mix-sin-gluten-pinata", "single-product", "fini fiesta mix sin gluten pinata", "Fini Fiesta Mix Sin Gluten: Análisis para Cumpleaños Seguros", ["Fini Fiesta Mix Sin Gluten", "Vidal Golosinas Sin Gluten", "Haribo Ositos Mini Bolsas"]],
    ["rellenos-pinata-sin-azucar-ni-dulces", "product-type", "relleno pinata sin azucar ni chucherias", "Mejores Rellenos de Piñata Sin Azúcar ni Dulces para Colegios", ["Play-Doh Party Bag 15 Botes", "Partywind Tatuajes Luminosos", "Baker Ross Sellos Entintados", "Neliblu Mini Pop-It Llaveros"]],
    ["rellenos-pinata-ninos-1-a-3-anos-seguros", "product-type", "relleno pinata bebes 1 2 3 anos", "Mejores Rellenos de Piñata Seguros para Niños de 1 a 3 Años", ["Play-Doh Party Bag", "Baker Ross Pelotas Blandas", "Partywind Pegatinas Grandes", "Meri Meri Coronas Papel"]],
    ["rellenos-pinata-luminosos-glow-neon", "product-type", "pulseras luminosas glow relleno pinata", "Mejores Pulseras Luminosas y Rellenos Glow para Fiestas Neón", ["Partywind Tatuajes Glow", "JOYIN 100 Pulseras Luminosas Glow Sticks", "Neliblu Anillos LED Fiesta", "Amscan Gafas Neón"]],
    ["rellenos-pinata-papeleria-escolar-utiles", "product-type", "detalles papeleria relleno pinata colegio", "Mejores Detalles de Papelería y Material Escolar para Piñatas", ["Baker Ross Mini Libretas y Ceras", "JOYIN Sellos y Gomas Formas", "Blue Panda Lápices Temáticos", "Neliblu Sacapuntas Divertidos"]],
    ["mejores-packs-joyin-rellenos-fiesta", "brand", "joyin juguetes fiesta opiniones", "Mejores Lotes JOYIN para Piñatas y Cumpleaños en Amazon", ["JOYIN 150 Juguetes Piñata", "JOYIN Mini Coches Pull-Back", "JOYIN Glow Sticks", "JOYIN Cápsulas Sorpresa"]],
    ["mejores-detalles-baker-ross-cumpleanos", "brand", "baker ross detalles cumpleanos", "Mejores Detalles y Juguetes de Bolsillo Baker Ross en Amazon", ["Baker Ross Aviones Planeadores", "Baker Ross Sellos Entintados", "Baker Ross Pelotas Saltarinas", "Baker Ross Mini Puzzles"]],
    ["joyin-vs-neliblu-rellenos-pinata", "vs-comparison", "joyin vs neliblu juguetes pinata", "JOYIN vs Neliblu: Qué Lote de Juguetes para Piñata Rinde Más", ["JOYIN Lote 150 Juguetes Piñata", "Neliblu Caja 100 Fidget Toys"]],
    ["play-doh-party-bag-vs-golosinas-haribo", "vs-comparison", "play-doh party bag vs golosinas pinata", "Play-Doh Party Bag vs Bolsitas Haribo: Qué Relleno Elegir", ["Play-Doh Party Bag 15 Mini Botes", "Haribo Favoritos Mini Bolsitas 1 kg"]],
  ],

  "bolsas-cumpleanos-cajitas-recuerdos": [
    ["mejores-bolsas-cumpleanos-infantiles-regalos", "top-ranking", "mejores bolsas cumpleanos infantiles regalos", "Mejores Bolsas de Cumpleaños Infantiles para Invitados", ["Blue Panda Bolsas Papel Kraft 36 uds", "Meri Meri Bolsas Troqueladas", "JOYIN Mochilas Cuerdas Reutilizables", "Baker Ross Bolsas Colorear", "Procos Bolsas Licencia FSC"]],
    ["mejores-cajitas-sorpresa-recuerdos-cumpleanos", "top-ranking", "mejores cajitas sorpresa cumpleanos", "Mejores Cajitas Sorpresa y Gable Boxes con Asa en Amazon", ["Blue Panda Cajitas Gable Box 24 uds", "Ginger Ray Cajitas Kraft Pastel", "Meri Meri Cajas Temáticas", "Baker Ross Cajitas Cartón Fiesta", "Unique Party Cajas Palomitas y Dulces"]],
    ["blue-panda-bolsas-papel-kraft-36-uds", "single-product", "blue panda bolsas papel kraft cumpleanos", "Blue Panda Bolsas Papel Kraft 120 g/m²: Resistencia Real", ["Blue Panda Bolsas Kraft 36 uds", "Belle Vous Bolsas Kraft con Pegatinas", "Ginger Ray Bolsas Kraft Pastel"], true],
    ["joyin-mochilas-cuerdas-reutilizables-fiesta", "single-product", "joyin mochilas cuerdas cumpleanos", "JOYIN Mochilas de Cuerdas Reutilizables: Análisis para Fiestas", ["JOYIN Mochilas Drawstring 12/24 uds", "Baker Ross Mochilas Tela Pintar", "Amscan Bolsas Tela Temáticas"], true],
    ["meri-meri-bolsas-fiesta-troqueladas", "single-product", "meri meri bolsas fiesta infantiles", "Meri Meri Bolsas de Fiesta Troqueladas: Diseño y Acabado", ["Meri Meri Bolsas Safari y Dinosaurios", "Ginger Ray Bolsas Eco Pastel", "Blue Panda Bolsas Temáticas"]],
    ["blue-panda-cajitas-gable-box-asa", "single-product", "blue panda gable box cajitas fiesta", "Blue Panda Cajitas Gable Box con Asa: Capacidad y Montaje", ["Blue Panda Gable Box 24 uds", "Unique Party Cajas Picnic Fiesta", "Ginger Ray Cajas Regalo"]],
    ["baker-ross-bolsas-tela-colorear-ceras", "single-product", "baker ross bolsas para colorear cumpleanos", "Baker Ross Bolsas para Colorear con Ceras: 2 en 1 (Taller+Regalo)", ["Baker Ross Bolsas Algodón Pintar", "JOYIN Tote Bags DIY Colorear", "Blue Panda Bolsas Kraft DIY"]],
    ["belle-vous-bolsas-kraft-pegatinas-pack", "single-product", "belle vous bolsas kraft pegatinas", "Belle Vous Pack Bolsas Kraft con Pegatinas: Opiniones", ["Belle Vous Bolsas Kraft 50 uds", "Blue Panda Bolsas Kraft 36 uds", "Ginger Ray Bolsas Papel"]],
    ["procos-bolsas-regalo-licencia-papel", "single-product", "procos bolsas regalo cumpleanos papel", "Procos Bolsas de Papel con Licencias Oficiales FSC: Análisis", ["Procos Bolsas Papel Bluey/Stitch", "Amscan Loot Bags Oficiales", "Verbetena Bolsas Cumpleaños"]],
    ["ginger-ray-bolsas-eco-mix-it-up", "single-product", "ginger ray bolsas cumpleanos eco", "Ginger Ray Bolsas Eco Mix It Up Pastel: Ficha y Calidad", ["Ginger Ray Bolsas Eco Pastel", "Meri Meri Bolsas Festoneadas", "Blue Panda Bolsas Pastel"]],
    ["unique-party-cajas-palomitas-candy-bar", "single-product", "unique party cajas palomitas cumpleanos", "Unique Party Cajas de Palomitas y Chuches: Análisis", ["Unique Party Cajas Palomitas Rayas", "Ginger Ray Conos y Cajas Kraft", "Blue Panda Mini Cajas Dulces"]],
    ["bolsas-cumpleanos-papel-kraft-ecologicas", "product-type", "bolsas cumpleanos papel kraft ecologicas", "Mejores Bolsas de Cumpleaños de Papel Kraft Ecológicas", ["Blue Panda Kraft 120 g/m²", "Belle Vous Kraft Pack 50", "Ginger Ray Kraft Pastel", "Procos Papel FSC"]],
    ["mochilas-cuerdas-reutilizables-invitados", "product-type", "mochilas cuerdas regalos invitados cumpleanos", "Mejores Mochilas de Cuerdas Reutilizables para Invitados", ["JOYIN Mochilas Cuerdas Temáticas", "Baker Ross Mochilas Pintar", "Blue Panda Bolsas Tela", "Amscan Mochilas Licencias"]],
    ["bolsas-celofan-conos-chuches-transparentes", "product-type", "bolsas celofan conos chuches cumpleanos", "Mejores Conos y Bolsas Transparentes para Chuches y Galletas", ["Belle Vous Conos Celofán con Lazos", "Unique Party Bolsas Cono Fiesta", "Wilton Bolsas Celofán Repostería", "Blue Panda Bolsas Transparentes"]],
    ["recuerdos-utiles-colegio-menos-2-euros", "product-type", "recuerdos cumpleanos colegio baratos utiles", "Mejores Recuerdos Útiles para el Colegio por Menos de 2 €/$", ["Play-Doh Party Bag", "Baker Ross Bolsas Colorear", "JOYIN Mochilas Cuerdas", "Blue Panda Packs Papelería"]],
    ["pegatinas-etiquetas-personalizar-bolsas-fiesta", "product-type", "pegatinas etiquetas gracias por venir cumpleanos", "Mejores Pegatinas y Etiquetas 'Gracias por Venir' en Amazon", ["Blue Panda Pegatinas Gracias 120 uds", "Belle Vous Etiquetas Kraft Redondas", "Ginger Ray Stickers Pastel", "Baker Ross Pegatinas Espuma"]],
    ["mejores-bolsas-cajas-meri-meri", "brand", "meri meri bolsas y cajas fiesta", "Mejores Bolsas y Cajitas Meri Meri para Cumpleaños Premium", ["Meri Meri Bolsas Dinosaurios", "Meri Meri Bolsas Hadas", "Meri Meri Cajas Tesoro", "Meri Meri Bolsas Safari"]],
    ["mejores-empaques-fiesta-blue-panda", "brand", "blue panda bolsas y cajitas fiesta", "Mejores Bolsas Kraft y Gable Boxes Blue Panda en Amazon", ["Blue Panda Kraft 36 uds", "Blue Panda Gable Box 24 uds", "Blue Panda Bolsas Pastel", "Blue Panda Pegatinas Cierre"]],
    ["bolsas-papel-kraft-vs-cajitas-gable-box", "vs-comparison", "bolsas papel kraft vs cajitas gable box", "Bolsas Papel Kraft vs Cajitas Gable Box con Asa: Cuál Elegir", ["Blue Panda Bolsas Kraft", "Blue Panda Cajitas Gable Box"]],
    ["mochilas-reutilizables-vs-bolsas-papel-fiesta", "vs-comparison", "mochilas tela vs bolsas papel cumpleanos", "Mochilas Reutilizables vs Bolsas de Papel: Comparativa Real", ["JOYIN Mochilas Drawstring", "Meri Meri Bolsas Papel Troqueladas"]],
  ],

  "kits-tematicos-cumpleanos": [
    ["mejores-kits-decoracion-cumpleanos-tematicos", "top-ranking", "mejores kits decoracion cumpleanos tematicos", "Mejores Kits Completos de Decoración de Cumpleaños Infantil", ["Meri Meri Dinosaur Kingdom", "Ginger Ray Eco Mix It Up Pastel", "Procos Mega Kit Licencias", "Creative Converting Safari Adventure", "Amscan Kit Cumpleaños Completo"]],
    ["mejores-kits-cumpleanos-dinosaurios-safari", "top-ranking", "mejores kits cumpleanos dinosaurios safari", "Mejores Kits de Cumpleaños de Dinosaurios y Safari en Amazon", ["Meri Meri Dinosaur Kingdom", "Ginger Ray Roarsome Dinosaur", "Creative Converting Safari Adventure", "Blue Panda Dino Party Pack", "Amscan Jurassic Party Kit"]],
    ["kit-decoracion-cumpleanos-meri-meri-dinosaur-kingdom", "single-product", "meri meri dinosaur kingdom kit cumpleanos", "Meri Meri Dinosaur Kingdom: Análisis del Kit Más Cuidado", ["Meri Meri Dinosaur Kingdom", "Ginger Ray Roarsome Dinosaur", "Blue Panda Dino Kit 144 pcs"]],
    ["kit-cumpleanos-ginger-ray-teddy-bear-picnic", "single-product", "ginger ray teddy bear picnic decoracion", "Ginger Ray Teddy Bear Picnic: Ideal para 1 y 2 Años", ["Ginger Ray Teddy Bear Picnic", "Meri Meri Woodland Party", "Sweet Baby Co. Kit Osito Boho"], true],
    ["kit-cumpleanos-procos-bluey-oficial", "single-product", "kit cumpleanos bluey procos", "Procos Kit Cumpleaños Bluey Oficial: Qué Incluye y Calidad", ["Procos Kit Bluey Oficial", "Amscan Bluey Party Pack", "Unique Party Decoración Perros"]],
    ["kit-cumpleanos-procos-stitch-disney", "single-product", "kit cumpleanos stitch procos", "Procos Kit Cumpleaños Stitch Disney: Análisis en Amazon", ["Procos Kit Stitch Oficial", "Amscan Stitch Party Supplies", "Blue Panda Kit Tropical Aloha"]],
    ["kit-cumpleanos-amscan-minecraft-pixel", "single-product", "kit cumpleanos minecraft amscan", "Amscan Kit Cumpleaños Minecraft Oficial: Mesa y Decoración", ["Amscan Minecraft Party Kit", "Unique Party Gaming Kit", "Procos Kit Videojuegos Pixel"]],
    ["kit-cumpleanos-amscan-super-mario", "single-product", "kit cumpleanos super mario amscan", "Amscan Kit Cumpleaños Super Mario: Análisis para Gamers", ["Amscan Super Mario Party Pack", "Procos Kit Super Mario Bros", "Unique Party Arcade Party"]],
    ["kit-cumpleanos-meri-meri-space-odyssey", "single-product", "meri meri space odyssey cumpleanos", "Meri Meri Space Odyssey: Kit de Espacio Profundo al Detalle", ["Meri Meri Space Odyssey", "Creative Converting Space Blast", "Blue Panda Espacio Exterior Pack"]],
    ["kit-cumpleanos-ginger-ray-boho-rainbow", "single-product", "ginger ray boho rainbow cumpleanos", "Ginger Ray Boho Rainbow: Análisis de la Colección Pastel", ["Ginger Ray Boho Rainbow", "Meri Meri Pastel Rainbow", "Sweet Baby Co. Arcoíris Boho"]],
    ["kit-cumpleanos-creative-converting-mermaid", "single-product", "creative converting mermaid wishes kit", "Creative Converting Mermaid Wishes: Kit Sirena Completo", ["Creative Converting Mermaid Wishes", "Meri Meri Under the Sea", "Blue Panda Sirena Pastel"]],
    ["kit-cumpleanos-unique-party-gaming", "single-product", "unique party gaming party kit", "Unique Party Gaming Party Kit: Análisis para Niños 8–12 Años", ["Unique Party Gaming Party Kit", "Amscan Minecraft Kit", "Blue Panda Gamer Neón Kit"]],
    ["kits-cumpleanos-kpop-neon-glow-preadolescentes", "product-type", "kit decoracion fiesta neon glow kpop", "Mejores Kits de Fiesta Neón, Glow y K-Pop para 8–12 Años", ["Unique Party Glitz Neón", "JOYIN Glow Party Pack", "Amscan Disco Mirror Ball Kit", "Blue Panda Estrellas Neón"]],
    ["kits-cumpleanos-hadas-bosque-encantado", "product-type", "kit cumpleanos hadas bosque encantado", "Mejores Kits de Cumpleaños de Hadas y Bosque Encantado", ["Meri Meri Fairy Garden", "Ginger Ray Floral Pastel", "Blue Panda Bosque Hadas", "Creative Converting Enchanted"]],
    ["kits-cumpleanos-futbol-deportes-ninos", "product-type", "kit decoracion cumpleanos futbol", "Mejores Kits de Decoración de Cumpleaños de Fútbol", ["Unique Party Football Fever Kit", "Procos Kit Fútbol Campo", "Amscan Soccer Party Pack", "Blue Panda Balón Fútbol Pack"]],
    ["kits-cumpleanos-completos-menos-25-euros", "product-type", "kit cumpleanos completo barato menos 25 euros", "Mejores Kits de Cumpleaños Completos por Menos de 25 €/$", ["Blue Panda All-in-One 144 pcs", "Unique Party Glitz Kit", "Procos Pack 16 Invitados", "Amscan Value Birthday Set"]],
    ["mejores-colecciones-meri-meri-fiestas", "brand", "meri meri decoracion fiestas amazon", "Mejores Colecciones Meri Meri para Fiestas Infantiles", ["Meri Meri Dinosaur Kingdom", "Meri Meri Space Odyssey", "Meri Meri Fairy Garden", "Meri Meri Construction"]],
    ["mejores-kits-procos-licencias-amazon", "brand", "procos decoracion cumpleanos licencias", "Mejores Kits Procos de Licencias Infantiles en Amazon España", ["Procos Bluey", "Procos Stitch", "Procos Avengers", "Procos Barbie", "Procos Patrulla Canina"]],
    ["meri-meri-vs-ginger-ray-decoracion-fiestas", "vs-comparison", "meri meri vs ginger ray cumpleanos", "Meri Meri vs Ginger Ray: Qué Marca de Decoración Elegir", ["Meri Meri Colecciones Troqueladas", "Ginger Ray Colecciones Eco Modernas"]],
    ["amscan-vs-procos-kits-licencias-infantiles", "vs-comparison", "amscan vs procos kits cumpleanos", "Amscan vs Procos en Kits de Licencias: Comparativa Directa", ["Amscan Mega Kits Licenciados", "Procos Kits Papel FSC"]],
  ],

  "vajillas-desechables-manteles-candy-bar": [
    ["mejores-vajillas-desechables-cumpleanos-infantil", "top-ranking", "mejores vajillas desechables cumpleanos infantil", "Mejores Vajillas Desechables para Cumpleaños Infantiles", ["Ginger Ray Vajilla Eco Pastel", "Meri Meri Platos Troquelados", "Creative Converting Touch of Color", "Procos Vajilla FSC Licencias", "Blue Panda Pack Vajilla 144 Piezas"]],
    ["mejores-manteles-soportes-mesa-dulce-candy-bar", "top-ranking", "mejores manteles y soportes candy bar", "Mejores Manteles, Faldones y Soportes para Mesa Dulce", ["Wilton Soporte Cupcakes 3 Pisos", "Creative Converting Mantel PEVA", "Lifewit Soportes Acrílicos Escalonados", "Unique Party Faldón Mesa Tul", "Relaxdays Bandeja Pisos Madera"]],
    ["ginger-ray-vajilla-eco-plastic-free-pastel", "single-product", "ginger ray vajilla eco sin plastico", "Ginger Ray Vajilla Eco Plastic-Free Pastel: Rigidez y Diseño", ["Ginger Ray Vajilla Eco Mix It Up", "Meri Meri Platos Pastel", "Procos Vajilla Papel FSC"], true],
    ["wilton-soporte-cupcakes-3-pisos-candy-bar", "single-product", "wilton soporte cupcakes 3 pisos", "Wilton Soporte para Cupcakes de 3 Pisos: Estabilidad Real", ["Wilton Cupcake Stand 3 Pisos", "Meri Meri Stand Temático", "Lifewit Elevadores Acrílicos"], true],
    ["creative-converting-platos-heavy-weight-touch-of-color", "single-product", "creative converting platos touch of color", "Creative Converting Platos Heavy-Weight: ¿Aguantan Tarta?", ["Creative Converting Touch of Color", "Unique Party Platos Papel 23 cm", "Blue Panda Platos Cartón Grueso"]],
    ["meri-meri-platos-troquelados-borde-festoneado", "single-product", "meri meri platos festoneados oro", "Meri Meri Platos Troquelados con Borde Dorado: Análisis", ["Meri Meri Scalloped Pastel Plates", "Ginger Ray Platos Dorados", "Blue Panda Platos Festoneados"]],
    ["lifewit-soportes-acrilicos-escalonados-candy-bar", "single-product", "lifewit soportes acrilicos mesa dulce", "Lifewit Elevadores Acrílicos para Candy Bar: Análisis Real", ["Lifewit Acrylic Risers 6 pcs", "Relaxdays Soporte Escalera Madera", "Wilton Stand 3 Pisos"]],
    ["creative-converting-mantel-impermeable-peva", "single-product", "creative converting mantel impermeable fiesta", "Creative Converting Mantel Impermeable PEVA: Reutilizable", ["Creative Converting Mantel PEVA", "Unique Party Mantel Plástico Grueso", "Blue Panda Manteles Desechables Pack 3"]],
    ["unique-party-faldon-mesa-tul-candy-bar", "single-product", "unique party faldon mesa tul cumpleanos", "Unique Party Faldón de Mesa Tul para Candy Bar: Instalación", ["Unique Party Table Skirt Tul", "Creative Converting Faldón Plisado", "Ginger Ray Guirnalda Mesa"]],
    ["relaxdays-dispensador-bebidas-cristal-grifo", "single-product", "relaxdays dispensador bebidas fiestas", "Relaxdays Dispensador de Bebidas con Grifo para Cumpleaños", ["Relaxdays Dispensador 4L/6L", "Wilton Jarra Zumo Fiesta", "Lifewit Dispensador Acrílico"]],
    ["blue-panda-pack-vajilla-24-invitados", "single-product", "blue panda pack vajilla 24 invitados", "Blue Panda Pack Vajilla Completa para 24 Invitados: Reseña", ["Blue Panda Vajilla 144 Piezas", "Creative Converting Pack 24", "Unique Party Set 24 Personas"]],
    ["vajillas-biodegradables-cana-azucar-bambu-fiestas", "product-type", "vajilla biodegradable fiestas infantiles", "Mejores Vajillas Biodegradables de Caña de Azúcar y Cartón", ["Ginger Ray Plastic-Free", "Procos Papel FSC", "Platos Bagazo Caña 23 cm", "Cubiertos Madera Abedul Pack"]],
    ["manteles-impermeables-reutilizables-fiestas-ninos", "product-type", "manteles impermeables fiestas infantiles", "Mejores Manteles Impermeables y Antimanchas para Cumpleaños", ["Creative Converting PEVA", "Blue Panda Pack 3 Manteles", "Unique Party Mantel Rollo", "Mantel Papel Kraft Pintable"]],
    ["vasos-pajitas-papel-reutilizables-ninos", "product-type", "vasos y pajitas papel resistentes ninos", "Mejores Vasos y Pajitas de Papel Grueso que No se Deshacen", ["Meri Meri Vasos Papel Grueso", "Ginger Ray Pajitas Papel Rayas", "Procos Vasos 200 ml FSC", "Creative Converting Vasos 266 ml"]],
    ["toppers-velas-tarta-cumpleanos-infantil", "product-type", "toppers y velas tarta cumpleanos infantil", "Mejores Velas de Número y Cake Toppers para Tartas", ["Wilton Velas Número Metalizadas", "Meri Meri Cake Toppers", "Ginger Ray Topper Happy Birthday", "Unique Party Velas Mágicas"]],
    ["tarros-pinzas-bolsas-mesa-dulce-candy-bar", "product-type", "tarros y pinzas candy bar cumpleanos", "Mejores Tarros, Pinzas y Palas para Montar un Candy Bar", ["Relaxdays Set Tarros Chuches", "Lifewit Tarros Acrílicos con Palas", "Unique Party Pinzas Buffet", "Blue Panda Bolsitas Candy Bar"]],
    ["mejores-productos-ginger-ray-vajilla-mesa", "brand", "ginger ray vajilla y decoracion mesa", "Mejores Vajillas y Accesorios de Mesa Ginger Ray en Amazon", ["Ginger Ray Eco Mix It Up", "Ginger Ray Boho Rainbow", "Ginger Ray Teddy Bear", "Ginger Ray Soportes Papel"]],
    ["mejores-accesorios-wilton-mesa-dulce", "brand", "wilton soportes cupcakes y decoracion", "Mejores Soportes y Accesorios Wilton para Mesas Dulces", ["Wilton Stand 3 Pisos", "Wilton Moldes Cupcakes", "Wilton Velas y Toppers", "Wilton Bolsas Celofán"]],
    ["vajilla-papel-fsc-vs-cana-azucar-cumpleanos", "vs-comparison", "platos papel vs platos cana de azucar", "Platos de Cartón FSC vs Caña de Azúcar: Comparativa Real", ["Ginger Ray Platos Cartón FSC", "Platos Biodegradables Bagazo Caña"]],
    ["creative-converting-vs-blue-panda-vajillas", "vs-comparison", "creative converting vs blue panda vajilla", "Creative Converting vs Blue Panda en Vajillas Desechables", ["Creative Converting Touch of Color", "Blue Panda Pack 144 Piezas"]],
  ],

  "globos-arcos-infladores": [
    ["mejores-kits-arco-globos-organico-cumpleanos", "top-ranking", "mejores kits arco globos organico cumpleanos", "Mejores Kits de Arcos de Globos Orgánicos en Amazon", ["Sweet Baby Co. Sage Green & Gold", "Sweet Baby Co. Pastel Rainbow", "Amandir Kit Arco Boho Nude", "Sempertex Pack Látex Profesional", "Ginger Ray Kit Arco Globos Pastel"]],
    ["mejores-infladores-electricos-globos-fiestas", "top-ranking", "mejores infladores electricos de globos", "Mejores Infladores Eléctricos de Globos Rápidos en Amazon", ["Idaodan Inflador 600W Doble Boquilla", "Lagenda B231 Calibrador Digital", "Borbela Inflador Portátil 600W", "Qualatex Bomba Manual Doble Acción", "Idaodan Bomba 3-en-1 Globos y Foil"]],
    ["idaodan-inflador-electrico-globos-600w", "single-product", "idaodan inflador electrico globos 600w", "Idaodan Inflador Eléctrico 600W: Análisis del Nº1 en Amazon", ["Idaodan Inflador 600W Doble Boquilla", "Lagenda B231 Inflador Digital", "Borbela Bomba 600W"], true],
    ["lagenda-b231-inflador-calibrador-globos", "single-product", "lagenda b231 inflador globos", "Lagenda B231 Inflador Digital con Temporizador: ¿Vale la Pena?", ["Lagenda B231 Inflador Digital", "Idaodan Inflador 600W", "Lagenda B322 Recargable"], true],
    ["sweet-baby-co-kit-arco-globos-verde-salvia", "single-product", "sweet baby co arco globos verde salvia", "Sweet Baby Co. Kit Arco Verde Salvia y Oro: Análisis Real", ["Sweet Baby Co. Sage Green Garland", "Ginger Ray Kit Arco Botánico", "Amandir Arco Eucalipto"]],
    ["sempertex-globos-latex-pastel-matte-pack", "single-product", "sempertex globos pastel matte", "Sempertex Globos Látex Pastel Matte: Por Qué Son Referencia", ["Sempertex Pastel Matte 12\" y 5\"", "Kalisan Globos Mate Profesional", "Qualatex Globos Látex"]],
    ["sweet-baby-co-kit-arco-pastel-rainbow", "single-product", "sweet baby co arco globos pastel arcoiris", "Sweet Baby Co. Arco Pastel Rainbow 140 Globos: Reseña", ["Sweet Baby Co. Pastel Rainbow", "Ginger Ray Pastel Arch", "Amandir Kit Arcoíris Mate"]],
    ["oaktree-globo-gigante-numero-foil-100cm", "single-product", "oaktree globo numero gigante 100cm", "Oaktree Globo Gigante Número Foil 100 cm: Helio y Aire", ["Oaktree Número Foil 40\" / 100 cm", "Amandir Globo Número Mate", "Unique Party Número Foil Dorado"]],
    ["kalisan-globos-profesionales-cromados-pack", "single-product", "kalisan globos cromados arco", "Kalisan Globos Cromados y Retro para Arcos: Análisis", ["Kalisan Globos Cromados 12\"", "Sempertex Reflex Oro/Plata", "Qualatex Chrome Balloons"]],
    ["ginger-ray-kit-arco-globos-boho-nude", "single-product", "ginger ray arco globos boho", "Ginger Ray Kit Arco de Globos Boho Nude: Calidad del Látex", ["Ginger Ray Boho Balloon Arch", "Sweet Baby Co. Neutral Arch", "Amandir Kit Arena y Crema"]],
    ["amandir-kit-arco-globos-azul-espacio", "single-product", "amandir kit arco globos espacio azul", "Amandir Kit Arco Globos Azul Marino y Plata (Deep Space)", ["Amandir Arco Espacio Profundo", "Blue Panda Kit Globos Galaxia", "Sweet Baby Co. Navy & Gold"]],
    ["zibi-cinta-perforada-puntos-adhesivos-globos", "single-product", "cinta perforada puntos pegamento globos", "Kit Cinta Perforada 5m, Puntos Adhesivos y Anudador Globos", ["Zibi Kit Herramientas Arco Globos", "Glue Dots Puntos Adhesivos", "Sweet Baby Co. Accesorios Arco"]],
    ["globos-latex-biodegradable-doble-capa-mate", "product-type", "globos latex biodegradable doble capa", "Mejores Globos de Látex Biodegradable Grueso y Doble Capa", ["Sempertex Pastel Matte", "Kalisan Standard Matte", "Qualatex Látex 100% Natural", "Sweet Baby Co. Double-Stuffed"]],
    ["globos-numeros-gigantes-helio-aire-100cm", "product-type", "globos numeros gigantes 100cm cumpleanos", "Mejores Globos Gigantes de Número (100 cm) con Válvula", ["Oaktree Número Foil 100 cm", "Amandir Número Crema/Oro", "Unique Party Número Glitz", "Ginger Ray Número Gigante"]],
    ["soportes-arco-metalico-columnas-globos", "product-type", "soporte arco metalico columna globos", "Mejores Soportes Metálicos y Bases de Agua para Arcos", ["Soporte Arco Circular Metal 2m", "Columnas Telescópicas Base Agua", "Kit Base Mesa para Globos", "Ganchos Comando Sin Clavos"]],
    ["bombonas-helio-desechables-globos-fiesta", "product-type", "bombona helio desechable globos cumpleanos", "Mejores Bombonas de Helio Desechables 30 y 50 Globos", ["Bombona Helio 30 Globos Amazon", "Bombona Helio 50 Globos Fiesta", "Oaktree Kit Helio + Globos", "Unique Party Helio Doméstico"]],
    ["mejores-globos-sempertex-gamas-colores", "brand", "sempertex globos colores gamas", "Mejores Globos Sempertex en Amazon: Gamas Matte, Reflex y Satin", ["Sempertex Pastel Matte", "Sempertex Reflex Cromados", "Sempertex Fashion", "Sempertex 5\" y 18\""]],
    ["mejores-kits-arcos-sweet-baby-co", "brand", "sweet baby co kits arco globos", "Mejores Kits de Arcos de Globos Sweet Baby Co. en Amazon", ["Sweet Baby Co. Sage Green", "Sweet Baby Co. Pastel Rainbow", "Sweet Baby Co. Boho Nude", "Sweet Baby Co. Dino Jungle"]],
    ["idaodan-600w-vs-lagenda-b231-inflador", "vs-comparison", "idaodan 600w vs lagenda b231", "Idaodan 600W vs Lagenda B231: Qué Inflador de Globos Comprar", ["Idaodan Inflador Eléctrico 600W", "Lagenda B231 Calibrador Digital"]],
    ["sempertex-vs-kalisan-globos-profesionales", "vs-comparison", "sempertex vs kalisan globos", "Sempertex vs Kalisan: Mejores Globos Profesionales para Arcos", ["Sempertex Látex Profesional", "Kalisan Látex Profesional"]],
  ],

  "accesorios-animacion-maquinas-fiesta": [
    ["mejores-maquinas-burbujas-algodon-palomitas-fiestas", "top-ranking", "mejores maquinas burbujas algodon palomitas fiestas", "Mejores Máquinas de Burbujas, Algodón y Palomitas para Fiestas", ["Gazillion Tornado Bubble Machine", "Cecotec Fun Candy Cotton Maker", "Cecotec Fun&Taste P'Corn Classic", "Gadgy Máquina Algodón Retro", "Cecotec Fun Chocolate Fountain"]],
    ["mejores-kits-pintacaras-manualidades-cumpleanos", "top-ranking", "mejores kits pintacaras manualidades cumpleanos", "Mejores Kits de Pintacaras y Talleres DIY para Cumpleaños", ["Snazaroo Ultimate Party Pintacaras", "Baker Ross Kit Máscaras y Coronas", "Play-Doh Mega Pack Taller", "Snazaroo Kit Princesas y Piratas", "Baker Ross Tote Bags Pintar"]],
    ["snazaroo-kit-pintacaras-ultimate-party", "single-product", "snazaroo kit pintacaras ultimate party", "Snazaroo Ultimate Party: Análisis del Pintacaras Hipoalergénico", ["Snazaroo Ultimate Party Pack", "Snazaroo Classic 8 Colores", "Jovi Maquillaje Infantil al Agua"], true],
    ["gazillion-tornado-maquina-burbujas", "single-product", "gazillion tornado maquina burbujas", "Gazillion Tornado Máquina de Burbujas: Potencia y Consumo", ["Gazillion Tornado Bubble Machine", "Gazillion Mega Bubble Blaster", "Líquido Burbujas Gazillion 2L"], true],
    ["cecotec-fun-candy-cotton-maker-algodon", "single-product", "cecotec fun candy cotton maker", "Cecotec Fun Candy Cotton Maker: Análisis para Cumpleaños", ["Cecotec Fun Candy Cotton Maker", "Gadgy Máquina Algodón Retro", "Ariete Party Time Cotton Candy"]],
    ["cecotec-fun-taste-pcorn-classic-palomitero", "single-product", "cecotec fun taste pcorn classic", "Cecotec Fun&Taste P'Corn Classic: Palomitas Sin Aceite", ["Cecotec Fun&Taste P'Corn Classic", "Gadgy Palomitero Retro", "Ariete Party Time Popcorn"]],
    ["gadgy-maquina-algodon-azucar-retro", "single-product", "gadgy maquina algodon azucar retro", "Gadgy Máquina de Algodón de Azúcar Retro: Pros y Contras", ["Gadgy Cotton Candy Retro", "Cecotec Fun Candy Cotton Maker", "Palitos y Azúcar Colores Fiesta"]],
    ["cecotec-fun-chocolate-fountain-fiestas", "single-product", "cecotec fuente chocolate fiestas", "Cecotec Fun Chocolate Fountain: ¿Es Práctica con Niños?", ["Cecotec Fun Chocolate Fountain", "Gadgy Fuente de Chocolate 3 Pisos", "Wilton Candy Melts Fondue"]],
    ["joyin-set-carrera-sacos-lanzamiento-aros", "single-product", "joyin carrera de sacos lanzamiento aros", "JOYIN Set Carrera de Sacos y Aros: Juegos de Jardín 4-en-1", ["JOYIN Set Juegos Jardín 4-en-1", "Neliblu Juego Lanzamiento Aros", "Hasbro Twister Clásico"]],
    ["baker-ross-kit-coronas-varitas-taller-fiesta", "single-product", "baker ross kit coronas varitas taller", "Baker Ross Kit Coronas y Varitas DIY: Taller para 10–12 Niños", ["Baker Ross Pack Coronas Espuma", "Baker Ross Máscaras Superhéroes", "Meri Meri Coronas Fiesta"]],
    ["hasbro-twister-juego-cumpleanos-infantil", "single-product", "hasbro twister cumpleanos ninos", "Hasbro Twister para Cumpleaños Infantiles: Edades y Variantes", ["Hasbro Twister Clásico", "JOYIN Juegos Jardín", "Jenga Giant Bloques Madera"]],
    ["photocall-accesorios-marcos-fotos-cumpleanos", "product-type", "accesorios photocall marcos fotos cumpleanos", "Mejores Kits de Photocall, Marcos y Atrezo para Cumpleaños", ["Ginger Ray Marco Photocall", "Blue Panda 40 Props Photocall", "Unique Party Cortina Flecos Foil", "Amscan Fondo Temático Pared"]],
    ["juegos-exterior-jardin-cumpleanos-infantiles", "product-type", "juegos exterior jardin cumpleanos ninos", "Mejores Juegos de Exterior y Jardín para Fiestas Infantiles", ["JOYIN Carrera Sacos 4-en-1", "Gazillion Tornado Burbujas", "Paracaídas Arcoíris Juegos 3m", "Lanzamiento Bolsas Cornhole Infantil"]],
    ["kits-taller-pulseras-glitter-bar-cumpleanos", "product-type", "kit taller pulseras glitter bar ninas", "Mejores Kits de Glitter Bar Biodegradable y Taller de Pulseras", ["Kit Pulseras Cuentas Arcilla 3000 uds", "Brillantina Biodegradable Facial Niños", "Snazaroo Pinceles y Purpurina", "Baker Ross Cuentas Alfabeto"]],
    ["altavoces-karaoke-microfonos-fiestas-ninos", "product-type", "microfono karaoke infantil fiesta cumpleanos", "Mejores Mini Karaokes y Micrófonos Bluetooth para Fiestas", ["Bonaok Micrófono Karaoke LED", "JBL PartyBox Encore Mini", "Mini Karaoke 2 Micrófonos Infantil", "Bola Disco Luces LED Fiesta"]],
    ["cadenas-luces-led-cortinas-flecos-decoracion", "product-type", "cortinas flecos foil luces led cumpleanos", "Mejores Cortinas de Flecos Metálicos y Luces LED para Fondo", ["Unique Party Cortina Foil 1x2m", "Blue Panda Cortinas Oro Rosa/Azul", "Guirnalda Luces LED Pilas 10m", "Ginger Ray Cortina Pastel"]],
    ["mejores-pintacaras-snazaroo-catalogo", "brand", "snazaroo pintacaras kits amazon", "Mejores Kits de Pintacaras Snazaroo: Gamas y Pinceles", ["Snazaroo Ultimate Party", "Snazaroo Classic 8 Colores", "Snazaroo Pack Purpurina Gel", "Snazaroo Esponjas y Pinceles"]],
    ["mejores-maquinas-fiesta-cecotec-fun", "brand", "cecotec fun maquinas fiesta palomitas algodon", "Mejores Máquinas de Fiesta Cecotec Fun: Palomitas y Dulces", ["Cecotec Fun&Taste P'Corn Classic", "Cecotec Fun Candy Cotton Maker", "Cecotec Fun Chocolate Fountain", "Cecotec Fun Crepestone"]],
    ["cecotec-fun-candy-vs-gadgy-algodon-azucar", "vs-comparison", "cecotec fun candy vs gadgy algodon", "Cecotec Fun Candy vs Gadgy Retro: Máquinas Algodón Azúcar", ["Cecotec Fun Candy Cotton Maker", "Gadgy Máquina Algodón Retro"]],
    ["snazaroo-vs-pintacaras-lapices-cera-infantil", "vs-comparison", "snazaroo agua vs lapices maquillaje infantil", "Pintacaras al Agua Snazaroo vs Lápices de Cera: Comparativa", ["Snazaroo Maquillaje al Agua", "Jovi / Alpino Lápices Pintacaras"]],
  ],
};

// 160 unique Google-Trends-driven Spanish informational articles (20 per cluster, 0 images)
// Format: [slug, primaryKeyword, title, amazonRefModel, day1?]
const CLUSTER_INFO = {
  "pinatas-infantiles-golpear": [
    ["como-hacer-pinata-carton-paso-a-paso", "como hacer una pinata de carton paso a paso", "Cómo Hacer una Piñata de Cartón Resistente Paso a Paso", "Relaxdays Palo y Antifaz Piñata", true],
    ["como-hacer-engrudo-sin-moho-pinatas", "como hacer engrudo para pinatas que no huela mal", "Receta de Engrudo Casero para Piñatas sin Moho ni Mal Olor", "Boland Papel Crepé Colores Fiesta", true],
    ["como-colgar-pinata-sin-taladrar-techo", "como colgar una pinata sin taladrar el techo", "Cómo Colgar una Piñata en Casa o Jardín sin Taladrar", "Unique Party Cuerda y Gancho Piñata", true],
    ["peso-maximo-soporta-pinata-carton", "cuanto peso soporta una pinata de carton", "Cuánto Peso Soporta una Piñata de Cartón sin Romperse Sola", "Relaxdays Piñata Unicornio XXL", true],
    ["como-hacer-pinata-globo-papel-mache", "como hacer pinata con globo y papel mache", "Cómo Hacer una Piñata con Globo y Papel Maché (Secado Real)", "Baker Ross Cola Blanca Manualidades"],
    ["tecnica-flecos-papel-crepe-pinata-tupida", "tecnica flecos papel crepe pinata", "Técnica de Flecos (Fringe) en Papel Crepé para Piñatas Tupidas", "Blue Panda Rollos Papel Crepé"],
    ["como-hacer-pinata-estrella-7-picos-mexicana", "como hacer pinata estrella mexicana 7 picos", "Cómo Hacer una Piñata Estrella Mexicana de 7 Picos en Casa", "Unique Party Estrella Foil"],
    ["como-hacer-pinata-tambor-redonda-facil", "como hacer pinata tambor redonda facil", "Cómo Hacer una Piñata de Tambor Redonda en 90 Minutos", "Boland Papel Seda Colores"],
    ["medidas-ideales-pinata-segun-numero-ninos", "que tamano de pinata comprar segun invitados", "Qué Tamaño de Piñata Elegir Según el Número de Niños", "JOYIN Jumbo Piñata 3D"],
    ["como-decorar-palo-pinata-seguro-casa", "como hacer un palo de pinata seguro", "Cómo Hacer un Palo de Piñata Decorado y Seguro para Niños", "Amscan Piñata Buster Kit"],
    ["reglas-seguridad-distancia-romper-pinata", "reglas de seguridad para romper la pinata", "Reglas de Seguridad y Turnos al Romper la Piñata sin Accidentes", "Relaxdays Antifaz y Palo Piñata"],
    ["cuanto-tiempo-tarda-secar-pinata-casera", "cuanto tarda en secar una pinata de papel mache", "Cuánto Tarda en Secar una Piñata Casera Según Clima y Capas", "Baker Ross Kit Manualidades Cartón"],
    ["como-reforzar-asa-cuerda-pinata-comprada", "como reforzar cuerda de pinata para que no caiga", "Cómo Reforzar el Asa de una Piñata Comprada Antes de Llenarla", "Unique Party Piñata Burrito"],
    ["como-hacer-sistema-polea-mover-pinata", "como hacer polea para subir y bajar pinata", "Cómo Montar una Polea Sencilla para Subir y Bajar la Piñata", "Boland Cuerda Resistente Fiesta"],
    ["que-hacer-si-pinata-es-muy-dura-no-rompe", "que hacer si la pinata no se rompe", "Qué Hacer si la Piñata Es Demasiado Dura y los Niños No la Rompen", "Amscan Piñata Plegable"],
    ["historia-tradicion-pinata-cumpleanos-infantil", "origen y significado de la pinata de 7 picos", "Origen de la Piñata y Cómo Adaptar la Tradición a Fiestas Hoy", "Unique Party Estrella 7 Picos"],
    ["como-hacer-pinata-balon-futbol-casera", "como hacer pinata balon de futbol casera", "Cómo Hacer una Piñata de Balón de Fútbol con Globo Gigante", "Relaxdays Piñata Balón Fútbol"],
    ["como-guardar-transportar-pinata-coche-parque", "como transportar una pinata al parque sin aplastarla", "Cómo Transportar una Piñata en Coche al Parque sin Dañarla", "Amscan Piñata Plegable 3D"],
    ["errores-comunes-al-fabricar-pinata-primera-vez", "errores al hacer una pinata casera", "7 Errores al Hacer tu Primera Piñata Casera y Cómo Evitarlos", "Blue Panda Papel Crepé Surtido"],
    ["como-reparar-pinata-abollada-antes-fiesta", "como arreglar una pinata rota o abollada", "Cómo Reparar una Piñata Abollada o Rasgada Antes de la Fiesta", "Relaxdays Piñata 3D"],
  ],

  "pinatas-cintas-numeros-tematicas": [
    ["como-funciona-pinata-cintas-pull-string", "como funciona una pinata de cintas pull string", "Cómo Funciona una Piñata de Cintas (Pull-String) por Dentro", "Blue Panda Pull-String Nube", true],
    ["como-hacer-pinata-cintas-trampilla-casera", "como hacer una pinata de cintas pull string casera", "Cómo Hacer una Piñata de Cintas con Trampilla Segura en Casa", "Blue Panda Cintas Raso Colores", true],
    ["como-hacer-pinata-numero-carton-plantilla", "como hacer pinata de numero en carton", "Cómo Hacer una Piñata de Número con Plantilla y Medidas", "Blue Panda Piñata Número Pastel", true],
    ["a-que-edad-usar-pinata-cintas-vs-palo", "a que edad conviene pinata de cintas o de palo", "A Qué Edad Conviene Piñata de Cintas frente a Piñata de Palo", "Amscan Patrulla Canina Cintas", true],
    ["cuantas-cintas-debe-tener-pinata-pull-string", "cuantas cintas poner en una pinata pull string", "Cuántas Cintas Poner en una Piñata Pull-String Según Invitados", "Blue Panda Dinosaurio Pull-String"],
    ["como-preparar-primer-cumpleanos-bebe-1-ano", "como organizar primer cumpleanos bebe 1 ano", "Cómo Organizar un Primer Cumpleaños (1 Año) Sin Agobiar al Bebé", "Blue Panda Piñata Número 1"],
    ["como-hacer-que-todas-cintas-no-abran-a-la-vez", "truco cinta ganadora pinata pull string", "Truco para Configurar la Cinta Ganadora en Piñatas Pull-String", "Nislai Piñata Cintas"],
    ["ideas-pinatas-escultoricas-minimalistas-tendencia", "pinatas minimalistas y ecologicas tendencia", "Tendencia en Piñatas Escultóricas y Minimalistas para Fotos", "Meri Meri Piñata Estrella"],
    ["como-reutilizar-pinata-cintas-decoracion-habitacion", "como reutilizar pinata de cintas despues del cumple", "Cómo Reutilizar una Piñata de Cintas como Decoración Infantil", "Blue Panda Nube Arcoíris"],
    ["como-hacer-mini-pinatas-individuales-invitados", "como hacer mini pinatas con rollos de carton", "Cómo Hacer Mini Piñatas Individuales para Cada Invitado", "Blue Panda Pack 6 Mini Piñatas"],
    ["como-organizar-turnos-pinata-ninos-2-3-anos", "como organizar turnos pinata ninos pequenos", "Cómo Organizar el Momento de la Piñata con Niños de 2 a 3 Años", "Amscan Peppa Pig Pull-String"],
    ["que-relleno-pesa-menos-trampilla-cintas", "que relleno usar en pinata de cintas para que no se abra", "Qué Relleno Ligero Usar para que la Trampilla No Ceda Antes", "Baker Ross Aviones Planeadores"],
    ["como-hacer-pinata-arcoiris-colores-pastel", "como hacer pinata arcoiris pastel diy", "Cómo Hacer una Piñata Arcoíris Pastel con Papel de Seda", "Blue Panda Nube Arcoíris"],
    ["ideas-pinata-cumpleanos-colegio-aula", "como llevar pinata al colegio normativa", "Cómo Hacer una Piñata en el Colegio sin Incidentes ni Desorden", "Play-Doh Party Bag 15 Botes"],
    ["como-hacer-pinata-huevo-dinosaurio-casera", "como hacer pinata huevo dinosaurio", "Cómo Hacer una Piñata Huevo de Dinosaurio Texturizado DIY", "Blue Panda Dinosaurio Pull-String"],
    ["como-combinar-pinata-numero-con-globo-foil", "combinar pinata numero y globo gigante", "Cómo Combinar la Piñata de Número con el Globo Gigante en Fotos", "Oaktree Globo Número 100 cm"],
    ["alternativas-creativas-a-la-pinata-tradicional", "alternativas a la pinata en cumpleanos infantiles", "5 Alternativas Creativas a la Piñata Tradicional en Interiores", "JOYIN Cápsulas Sorpresa"],
    ["como-hacer-pinata-estrella-dorada-navidad-cumple", "como hacer pinata estrella metalizada dorada", "Cómo Forrar una Piñata con Papel Metalizado sin que se Rompa", "Unique Party Estrella Foil"],
    ["cuanto-espacio-necesitas-pinata-piso-pequeno", "espacio minimo para pinata en salon pequeno", "Espacio Mínimo para Colgar una Piñata en un Piso Pequeño", "Blue Panda Pull-String"],
    ["como-involucrar-hermanos-mayores-pinata-bebe", "pinata con ninos de distintas edades", "Cómo Gestionar una Piñata cuando Hay Niños de 2 a 10 Años", "Relaxdays Piñata 3D"],
  ],

  "rellenos-pinata-juguetes-premios": [
    ["cuantos-dulces-juguetes-poner-pinata-por-nino", "cuantos dulces poner en una pinata por nino", "Cuántos Dulces y Juguetes Poner en una Piñata por Niño (Tabla)", "JOYIN Lote 150 Juguetes Piñata", true],
    ["ideas-relleno-pinata-sin-azucar-saludable", "que meter en una pinata sin dulces ni chucherias", "25 Ideas de Relleno de Piñata Sin Azúcar ni Chucherías", "Play-Doh Party Bag 15 Botes", true],
    ["como-repartir-botin-pinata-sin-peleas-llantos", "como repartir dulces de pinata sin peleas", "Cómo Repartir el Botín de la Piñata sin Peleas ni Llantos", "Blue Panda Bolsas Kraft 36 uds", true],
    ["peligros-atragantamiento-relleno-pinata-1-3-anos", "que no meter en pinata ninos menores 3 anos", "Qué NO Meter Jamás en una Piñata para Menores de 3 Años", "Partywind Pegatinas Grandes", true],
    ["cuantos-kilos-caramelos-pinata-15-20-30-ninos", "cuantos kilos de dulces para pinata 20 ninos", "Cuántos Kilos de Dulces Comprar para 15, 20 o 30 Niños", "Haribo Favoritos Mini 1 kg"],
    ["como-elegir-golosinas-aptas-celiacos-alergias", "chuches sin gluten ni alergenos para pinatas", "Guía de Golosinas sin Gluten, sin Leche ni Frutos Secos", "Fini Fiesta Mix Sin Gluten"],
    ["como-evitar-que-chocolates-se-derritan-pinata-verano", "dulces que no se derriten en pinata verano", "Qué Dulces NO se Derriten en una Piñata al Aire Libre en Verano", "Chupa Chups The Best Of 100"],
    ["proporcion-ideal-juguetes-vs-dulces-pinata", "proporcion juguetes y caramelos en pinata", "Proporción Ideal entre Mini Juguetes y Dulces Según la Edad", "JOYIN Lote 150 Juguetes"],
    ["ideas-relleno-pinata-ninos-9-a-12-anos", "que meter en una pinata para ninos de 10 a 12 anos", "Qué Meter en una Piñata para Preadolescentes de 9 a 12 Años", "Neliblu Caja 100 Fidget Toys"],
    ["como-hacer-vales-cupones-premio-dentro-pinata", "vales de premio caseros para meter en pinata", "Cómo Usar Cupones de Premio Dentro de la Piñata (Cero Basura)", "LEGO Creator Polybags"],
    ["como-embolsar-dulces-sueltos-higienicos-pinata", "como envolver dulces para pinata higiene", "Cómo Preparar Bolsitas Higiénicas de Dulces para la Piñata", "Belle Vous Bolsas Celofán"],
    ["juguetes-pequenos-educativos-no-acaban-basura", "juguetes pequenos utiles para pinatas", "Juguetes Pequeños Útiles que No se Rompen a los 5 Minutos", "Baker Ross Aviones Planeadores"],
    ["presupuesto-relleno-pinata-economico-20-ninos", "cuanto cuesta rellenar una pinata para 20 ninos", "Cuánto Cuesta Rellenar una Piñata para 20 Niños (3 Presupuestos)", "JOYIN Lote 150 Juguetes"],
    ["confeti-biodegradable-papel-seda-para-pinatas", "como hacer confeti biodegradable para pinatas", "Cómo Hacer Confeti Biodegradable de Papel de Seda para Piñatas", "Boland Papel Seda Colores"],
    ["que-hacer-con-exceso-chuches-despues-cumpleanos", "como gestionar exceso de dulces cumpleanos", "Cómo Dosificar las Chuches del Cumpleaños Sin Conflictos en Casa", "Play-Doh Party Bag"],
    ["ideas-relleno-pinata-tematica-dinosaurios", "relleno pinata tematica dinosaurios", "Ideas de Relleno 100% Temático para una Piñata de Dinosaurios", "Partywind Tatuajes Dinosaurios"],
    ["ideas-relleno-pinata-tematica-unicornio-hadas", "relleno pinata tematica unicornio", "Ideas de Relleno Temático para Piñatas de Unicornio y Hadas", "Partywind Tatuajes Unicornios"],
    ["ideas-relleno-pinata-tematica-futbol-deporte", "relleno pinata tematica futbol", "Ideas de Relleno para Piñatas de Fútbol y Deportes Infantiles", "Baker Ross Pelotas Saltarinas"],
    ["como-equilibrar-peso-relleno-pinata-colgada", "como distribuir peso dentro de una pinata", "Cómo Distribuir el Peso Dentro de la Piñata para que Cuelgue Recta", "Unique Party Piñata 3D"],
    ["etiquetado-alergenos-bolsitas-relleno-colegio", "etiquetar alergenos chuches cumpleanos colegio", "Cómo Etiquetar Alérgenos en los Detalles del Cumpleaños Escolar", "Fini Fiesta Mix Sin Gluten"],
  ],

  "bolsas-cumpleanos-cajitas-recuerdos": [
    ["que-poner-en-bolsas-cumpleanos-segun-edad", "que poner en las bolsas de cumpleanos infantiles", "Qué Poner en las Bolsas de Cumpleaños Según Cada Edad", "Blue Panda Bolsas Kraft 36 uds", true],
    ["ideas-recuerdos-cumpleanos-menos-2-euros", "ideas detalles cumpleanos baratos por nino", "18 Ideas de Recuerdos de Cumpleaños por Menos de 2 €/$ por Niño", "Play-Doh Party Bag 15 Botes", true],
    ["como-personalizar-bolsas-kraft-sin-impresora", "como decorar bolsas papel kraft cumpleanos diy", "Cómo Personalizar Bolsas de Papel Kraft con Sellos y Pegatinas", "Belle Vous Bolsas Kraft Pegatinas", true],
    ["cuando-entregar-bolsas-recuerdos-fiesta", "cuando se entregan las bolsas de cumpleanos", "Cuándo Entregar las Bolsas de Recuerdos (Antes o al Despedir)", "JOYIN Mochilas Cuerdas", true],
    ["como-hacer-cajitas-regalo-cartulina-molde", "como hacer cajitas sorpresa cumpleanos cartulina", "Cómo Hacer Cajitas Sorpresa con Cartulina y Plantilla Casera", "Blue Panda Gable Box 24 uds"],
    ["ideas-recuerdos-ecologicos-cero-plastico", "recuerdos cumpleanos infantiles ecologicos zero waste", "Recuerdos Ecológicos Sin Plástico (Semillas, Libros y Madera)", "Ginger Ray Bolsas Eco Pastel"],
    ["cuantas-bolsas-extra-preparar-hermanos-invitados", "cuantas bolsas de cumpleanos extra hacer", "Cuántas Bolsas Extra Preparar para Hermanos e Imprevistos", "Blue Panda Bolsas Kraft 36 uds"],
    ["como-armar-estacion-bolsas-autoservicio-candy-bar", "mesa bolsas autoservicio candy bar ninos", "Cómo Montar una Estación de Autoservicio de Bolsitas Sin Caos", "Unique Party Cajas Palomitas"],
    ["ideas-detalles-cumpleanos-ninos-1-a-3-anos", "que regalar en bolsas cumpleanos guarderia 2 anos", "Qué Poner en las Bolsas de Cumpleaños de Guardería (1–3 Años)", "Baker Ross Bolsas Colorear"],
    ["ideas-recuerdos-cumpleanos-preadolescentes-10-12", "detalles invitados cumpleanos 10 11 12 anos", "Recuerdos que Sí Gustan a Preadolescentes de 10 a 12 Años", "JOYIN Mochilas Drawstring"],
    ["como-etiquetar-bolsas-con-nombre-evitar-confusiones", "etiquetas con nombre bolsas cumpleanos", "Cómo Etiquetar Cada Bolsa con el Nombre para Evitar Confusiones", "Blue Panda Pegatinas Gracias"],
    ["como-doblar-cerrar-bolsas-papel-kraft-bonito", "como cerrar bolsas de papel kraft para regalo", "5 Formas Bonitas de Cerrar Bolsas de Papel Kraft sin Grapas", "Belle Vous Bolsas Kraft"],
    ["detalles-cumpleanos-manualidad-hecha-en-fiesta", "usar manualidad del taller como recuerdo fiesta", "Cómo Convertir la Manualidad de la Fiesta en el Recuerdo Final", "Baker Ross Bolsas Tela Pintar"],
    ["como-hacer-conos-chuches-papel-seda-casa", "como hacer conos de chuches caseros", "Cómo Hacer Conos de Chuches de Papel Seda Paso a Paso", "Belle Vous Conos Celofán"],
    ["etiqueta-cumpleanos-es-obligatorio-dar-bolsa-regalo", "es obligatorio dar bolsitas en cumpleanos infantil", "Protocolo Actual: ¿Es Obligatorio Dar Bolsa de Regalos?", "Meri Meri Bolsas Troqueladas"],
    ["como-hacer-bolsas-tematicas-dinosaurio-orejas", "manualidad bolsas cumpleanos dinosaurios", "Cómo Decorar Bolsas Lisas con Temática Dinosaurio o Unicornio", "Meri Meri Bolsas Dinosaurios"],
    ["cuanto-peso-aguanta-bolsa-papel-kraft-120g", "gramaje recomendado bolsas papel cumpleanos", "Qué Gramaje de Papel Kraft Necesitas para que No se Rompa el Asa", "Blue Panda Bolsas Kraft 120g"],
    ["ideas-bolsas-recuerdos-fiesta-pijamas", "bolsas recuerdo fiesta de pijamas ninas", "Qué Incluir en el Kit de Bienvenida de una Fiesta de Pijamas", "JOYIN Mochilas Cuerdas"],
    ["como-transportar-25-bolsas-cumpleanos-parque", "como llevar bolsas cumpleanos al parque", "Cómo Transportar 25 Bolsas de Recuerdos al Parque sin Aplastarlas", "Blue Panda Gable Box"],
    ["errores-al-preparar-bolsas-invitados-cumpleanos", "errores tipicos bolsas de cumpleanos infantiles", "6 Errores al Preparar las Bolsas de Invitados que Hacen Gastar Más", "Procos Bolsas Papel FSC"],
  ],

  "kits-tematicos-cumpleanos": [
    ["tendencias-tematicas-cumpleanos-infantiles", "tematicas cumpleanos infantiles en tendencia", "Tendencias en Temáticas de Cumpleaños Infantiles (Guía Actual)", "Meri Meri Dinosaur Kingdom", true],
    ["como-organizar-fiesta-dino-adventure-excavacion", "como organizar fiesta dinosaurios excavacion fosiles", "Fiesta Dino Adventure Inmersiva: Excavación de Fósiles Casera", "Ginger Ray Roarsome Dinosaur", true],
    ["como-organizar-fiesta-kpop-glow-preadolescentes", "como organizar fiesta kpop glow dance ninas", "Cómo Organizar una Fiesta K-Pop & Glow Dance para 8–12 Años", "Unique Party Glitz Neón", true],
    ["como-organizar-fiesta-teddy-bear-tonos-tierra", "fiesta tematica teddy bear ositos tonos tierra", "Fiesta Teddy Bear Picnic en Tonos Tierra para 1 y 2 Años", "Ginger Ray Teddy Bear Picnic", true],
    ["como-organizar-fiesta-espacio-profundo-deep-space", "como organizar fiesta espacio planetas casa", "Fiesta Espacio Profundo (Deep Space): Decoración y Retos", "Meri Meri Space Odyssey"],
    ["como-organizar-fiesta-gamer-arcade-sin-pantallas", "fiesta tematica gamer sin pantallas retos", "Cómo Hacer una Fiesta Gamer & Arcade con Retos Físicos", "Amscan Minecraft Party Kit"],
    ["como-organizar-fiesta-bosque-hadas-natural", "fiesta tematica bosque encantado hadas", "Fiesta Bosque Encantado y Hadas con Decoración Sostenible", "Meri Meri Fairy Garden"],
    ["como-organizar-fiesta-laboratorio-cientifico-ninos", "fiesta tematica cientificos experimentos ninos", "Fiesta Laboratorio Científico: 5 Experimentos Seguros en Casa", "Baker Ross Kits Científicos"],
    ["como-organizar-fiesta-safari-jungla-pasaporte", "fiesta tematica safari jungla actividades", "Fiesta Safari en la Jungla con Pasaporte de Explorador", "Creative Converting Safari"],
    ["como-organizar-fiesta-futbol-parque-jardin", "como organizar cumpleanos tematica futbol", "Cómo Organizar un Cumpleaños de Fútbol en Jardín o Parque", "Unique Party Football Fever"],
    ["como-organizar-fiesta-sirenas-bajo-el-mar", "fiesta tematica sirenas decoracion pastel", "Fiesta Bajo el Mar y Sirenas con Paleta Pastel y Tornasol", "Creative Converting Mermaid"],
    ["como-organizar-fiesta-construccion-excavadoras", "fiesta tematica construccion excavadoras ninos", "Fiesta de Construcción y Excavadoras para Niños de 2 a 5 Años", "Meri Meri Construction Kit"],
    ["regla-focus-point-decorar-cumpleanos-poco-dinero", "tecnica focus point decorar cumpleanos barato", "Técnica Focus Point: Decorar Como Profesional con Mitad de Gasto", "Ginger Ray Eco Mix It Up"],
    ["paletas-colores-sofisticadas-fiestas-infantiles", "combinaciones colores decoracion cumpleanos infantil", "8 Paletas de Colores Modernas que Elevan Cualquier Cumpleaños", "Ginger Ray Boho Rainbow"],
    ["como-elegir-tematica-cumpleanos-hermanos-conjunta", "tematicas cumpleanos conjunto dos hermanos", "Cómo Elegir una Temática Conjunta para Dos Hermanos", "Blue Panda Arcoíris Pastel"],
    ["como-hacer-invitaciones-digitales-coherentes-fiesta", "que poner en invitacion digital cumpleanos", "Qué Datos Incluir en la Invitación Digital y Cuándo Enviarla", "Procos Kit Cumpleaños"],
    ["como-organizar-cumpleanos-infantil-en-parque-publico", "organizar cumpleanos en parque publico checklist", "Cumpleaños en Parque Público: Checklist, Transporte y Permisos", "Creative Converting Manteles"],
    ["cronograma-minuto-a-minuto-fiesta-3-horas", "cronograma horarios cumpleanos infantil 3 horas", "Cronograma Minuto a Minuto de un Cumpleaños Infantil de 3 Horas", "Amscan Kit Cumpleaños"],
    ["como-hacer-fiesta-pijamas-tipis-en-casa", "como organizar fiesta pijamas tipis ninos", "Cómo Organizar una Fiesta de Pijamas con Tipis sin Caos", "Unique Party Luces LED"],
    ["presupuesto-completo-cumpleanos-casa-15-20-30", "cuanto cuesta organizar cumpleanos infantil casa", "Presupuesto Real de un Cumpleaños Infantil en Casa (15, 20 y 30)", "Blue Panda Pack 24 Invitados"],
  ],

  "vajillas-desechables-manteles-candy-bar": [
    ["cuanta-comida-bebida-tarta-calcular-cumpleanos", "cuanta comida y bebida calcular cumpleanos infantil", "Cuánta Comida, Bebida y Tarta Calcular por Niño y Adulto", "Creative Converting Vajilla", true],
    ["como-montar-mesa-dulce-candy-bar-doble-altura", "como montar mesa dulce candy bar en casa", "Cómo Montar una Mesa Dulce (Candy Bar) a Doble Altura", "Wilton Soporte Cupcakes 3 Pisos", true],
    ["como-adaptar-cumpleanos-alergias-celiacos-aplv", "menu cumpleanos infantil alergias sin gluten aplv", "Cómo Adaptar un Cumpleaños a Celíacos, APLV y Alergias", "Ginger Ray Vajilla Eco", true],
    ["como-calcular-medida-mantel-segun-mesa", "que medida de mantel comprar para mesa cumpleanos", "Cómo Calcular la Medida Exacta del Mantel y Faldón por Mesa", "Creative Converting Mantel PEVA", true],
    ["ideas-snacks-saludables-divertidos-cumpleanos", "merienda saludable divertida cumpleanos infantil", "15 Ideas de Merienda Saludable y Vistosa que Sí Comen los Niños", "Meri Meri Platos Troquelados"],
    ["como-conservar-tarta-chocolate-cumpleanos-verano", "como conservar tarta cumpleaños calor exterior", "Cómo Conservar la Tarta y Dulces en Cumpleaños de Verano", "Relaxdays Dispensador Bebidas"],
    ["cumpleanos-cero-residuos-zero-waste-sin-plastico", "como organizar cumpleanos zero waste sin plastico", "Guía de Cumpleaños Zero Waste: Alternativas al Plástico", "Ginger Ray Plastic-Free"],
    ["cuantos-platos-vasos-servilletas-por-invitado", "cuantos platos vasos servilletas comprar fiesta", "Fórmula Exacta de Platos, Vasos y Servilletas por Invitado", "Blue Panda Pack 144 Piezas"],
    ["como-senalar-alergenos-etiquetas-mesa-dulce", "carteles alergenos mesa dulce cumpleanos", "Cómo Señalizar Alérgenos en el Candy Bar de Forma Visual", "Lifewit Soportes Acrílicos"],
    ["como-sujetar-manteles-en-exterior-con-viento", "como evitar que vuele mantel cumpleanos jardin", "Cómo Fijar Manteles en Jardín o Parque sin que los Levante el Viento", "Unique Party Faldón Mesa"],
    ["que-mesa-poner-ninos-vs-mesa-padres-separadas", "organizar mesa ninos y mesa padres cumpleanos", "Cómo Organizar Mesa de Niños y Rincón de Padres sin Duplicar Gasto", "Creative Converting Touch of Color"],
    ["cuantas-raciones-salen-de-tarta-segun-diametro", "cuantas raciones tiene una tarta segun diametro", "Tabla de Raciones de Tarta Según Diámetro (18, 22, 26 y 30 cm)", "Wilton Velas y Toppers"],
    ["como-presentar-bebidas-sin-derrames-ninos", "como servir bebidas en cumpleanos sin derrames", "Cómo Servir Bebidas a Niños Pequeños Minimizando Derrames", "Relaxdays Dispensador 4L"],
    ["ideas-estacion-mini-pizzas-cupcakes-merienda", "estacion decorar cupcakes merienda cumpleanos", "Estación de Mini Pizzas o Cupcakes: Merienda y Actividad 2 en 1", "Wilton Moldes y Stand"],
    ["como-reutilizar-vajilla-decoracion-otros-eventos", "que decoracion de cumpleanos se puede reutilizar", "Qué Elementos de Mesa Dulce Conviene Comprar Reutilizables", "Lifewit Elevadores Acrílicos"],
    ["como-hacer-caminos-mesa-papel-kraft-dibujar", "mantel papel kraft para pintar cumpleanos", "El Truco del Mantel de Papel Kraft para que los Niños Dibujen", "Baker Ross Ceras Infantiles"],
    ["orden-colocacion-comida-dulce-salado-candy-bar", "como colocar comida en mesa dulce candy bar", "Orden Visual para Colocar Salado, Dulce y Tarta en la Mesa", "Meri Meri Platos Festoneados"],
    ["cuanto-hielo-necesitas-bebidas-fiesta-infantil", "cuanto hielo comprar para cumpleanos 30 personas", "Cuánto Hielo y Agua Calcular en Fiestas de Verano e Interior", "Relaxdays Dispensador Bebidas"],
    ["como-limpiar-recoger-fiesta-infantil-20-minutos", "como recoger cumpleanos en casa rapido", "Sistema de 3 Zonas para Recoger la Fiesta en 20 Minutos", "Blue Panda Bolsas Kraft"],
    ["errores-al-montar-candy-bar-con-ninos-pequenos", "errores al montar mesa dulce cumpleanos", "5 Errores al Montar un Candy Bar a la Altura de Niños de 3 Años", "Wilton Stand 3 Pisos"],
  ],

  "globos-arcos-infladores": [
    ["como-hacer-arco-globos-organico-paso-a-paso", "como hacer arco de globos organico paso a paso", "Cómo Hacer un Arco de Globos Orgánico Paso a Paso (Proporciones)", "Sweet Baby Co. Sage Green", true],
    ["cuanto-tiempo-antes-inflar-globos-latex-sin-oxidar", "cuanto tiempo antes inflar globos para arco", "Cuánto Tiempo Antes Inflar Globos de Látex sin que se Oxiden", "Idaodan Inflador 600W", true],
    ["como-fijar-arco-globos-pared-sin-danar-pintura", "como pegar arco de globos en la pared sin danarla", "Cómo Fijar un Arco de Globos a la Pared sin Arrancar la Pintura", "Zibi Kit Cinta y Puntos", true],
    ["tecnica-double-stuffing-colores-globos-pastel", "que es tecnica double stuffing globos colores", "Técnica Double-Stuffing: Crea Colores Pastel Mate Personalizados", "Sempertex Pastel Matte", true],
    ["cuantos-globos-necesitas-por-metro-arco-organico", "cuantos globos por metro lleva un arco", "Tabla de Globos por Metro Lineal Según Calibres (5\", 10\", 12\", 18\")", "Sweet Baby Co. Pastel Rainbow"],
    ["como-inflar-desinflar-reutilizar-globo-foil-numero", "como desinflar y reutilizar globo numero foil", "Cómo Inflar y Reutilizar un Globo Foil de Número con Pajita", "Oaktree Número Foil 100 cm"],
    ["cuanto-dura-helio-globos-latex-vs-foil", "cuanto dura un globo con helio latex vs foil", "Cuánto Dura el Helio en Globos de Látex frente a Globos Foil", "Bombona Helio 30 Globos"],
    ["como-evitar-que-exploten-globos-sol-exterior", "por que explotan los globos al sol y como evitarlo", "Por Qué Explotan los Globos al Sol y Cómo Evitarlo en Jardín", "Kalisan Globos Profesionales"],
    ["como-hacer-guirnalda-globos-sin-cinta-perforada", "como unir globos para arco con hilo de pescar", "Cómo Armar un Arco de Globos con Cuartetos e Hilo sin Cinta", "Sempertex Globos 12\""],
    ["cuanto-tarda-inflar-100-globos-boca-vs-inflador", "cuanto se tarda en inflar 100 globos inflador electrico", "Tiempo Real de Inflado de 100 Globos: Manual vs Inflador 600W", "Idaodan Inflador 600W"],
    ["como-calibrar-globos-mismo-tamano-profesional", "como medir globos del mismo tamano caja", "Cómo Calibrar Globos al Mismo Tamaño (Caja Casera o Lagenda)", "Lagenda B231 Inflador Digital"],
    ["como-hacer-globos-confeti-se-peguen-paredes", "truco para que confeti se pegue al globo", "Truco de Estática para que el Confeti se Pegue por Dentro", "Ginger Ray Kit Arco Pastel"],
    ["seguridad-globos-ninos-pequenos-alternativas", "seguridad globos ninos menores 3 anos", "Seguridad con Globos en Niños Pequeños y Alternativas de Papel", "Meri Meri Guirnaldas Papel"],
    ["como-hacer-columna-globos-sin-helio-base-agua", "como hacer columna de globos sin helio", "Cómo Hacer Columnas de Globos Sin Helio para Entrada o Photocall", "Columnas Telescópicas Globos"],
    ["como-dar-brillo-globos-latex-oxidados-mate", "como quitar aspecto mate oxidado globos", "Por Qué los Globos se Vuelven Opacos y Cómo Mantener su Acabado", "Sempertex Reflex Cromados"],
    ["cuanta-cinta-y-puntos-adhesivos-lleva-arco-3m", "cuantos metros cinta perforada arco 3 metros", "Cálculo de Cinta Perforada y Puntos Adhesivos para Arcos de 2–4 m", "Zibi Kit Accesorios Arco"],
    ["como-transportar-arco-globos-armado-coche", "como transportar guirnalda de globos en coche", "Cómo Transportar una Guirnalda de Globos en Coche en 2 Tramos", "Amandir Kit Arco Globos"],
    ["como-combinar-flores-hojas-artificiales-arco-globos", "como poner hojas eucalipto en arco de globos", "Cómo Integrar Hojas de Eucalipto o Flores en un Arco Orgánico", "Sweet Baby Co. Sage Green"],
    ["que-hacer-con-globos-despues-fiesta-reciclaje", "como desechar globos latex biodegradable", "Cómo Desechar Globos de Látex Biodegradable de Forma Responsable", "Sempertex Látex Natural"],
    ["errores-al-armar-primer-arco-globos-casa", "errores frecuentes al hacer arco de globos", "6 Errores al Hacer tu Primer Arco de Globos (y Cómo Corregirlos)", "Idaodan Inflador 600W"],
  ],

  "accesorios-animacion-maquinas-fiesta": [
    ["juegos-cumpleanos-ninos-3-a-5-anos-espacio-pequeno", "juegos cumpleanos ninos 3 a 5 anos casa", "12 Juegos para Cumpleaños de 3 a 5 Años en Espacios Pequeños", "Gazillion Tornado Burbujas", true],
    ["juegos-cumpleanos-ninos-6-a-8-anos-aire-libre", "juegos cumpleanos ninos 6 a 8 anos jardin", "12 Juegos y Gymkhanas al Aire Libre para Niños de 6 a 8 Años", "JOYIN Carrera Sacos 4-en-1", true],
    ["dinamicas-retos-cumpleanos-9-a-12-anos", "juegos y retos cumpleanos 9 a 12 anos", "10 Dinámicas y Retos Cooperativos para Cumpleaños de 9–12 Años", "Hasbro Twister Clásico", true],
    ["como-organizar-busqueda-tesoro-casa-pistas", "como hacer busqueda del tesoro cumpleanos pistas", "Cómo Organizar una Búsqueda del Tesoro en Casa con Pistas", "Relaxdays Piñata Cofre Pirata", true],
    ["como-montar-taller-glitter-bar-infantil-seguro", "como montar glitter bar infantil cumpleanos", "Cómo Montar un Glitter Bar Infantil con Brillantina Biodegradable", "Snazaroo Ultimate Party"],
    ["como-organizar-taller-tote-bags-pintadas-fiesta", "taller pintar bolsas tela cumpleanos infantil", "Taller de Tote Bags Pintadas: Tiempos de Secado y Materiales", "Baker Ross Bolsas Pintar"],
    ["receta-slime-seguro-sin-borax-taller-cumpleanos", "receta slime seguro sin borax cumpleanos", "Taller de Slime Seguro sin Bórax para Cumpleaños (Paso a Paso)", "Play-Doh Mega Pack"],
    ["como-pintar-caras-ninos-disenos-faciles-3-minutos", "disenos pintacaras faciles rapidos cumpleanos", "6 Diseños de Pintacaras Fáciles en 3 Minutos para Principiantes", "Snazaroo Ultimate Party"],
    ["juegos-sin-eliminados-cooperativos-fiestas", "juegos cooperativos sin eliminados cumpleanos", "Juegos Cooperativos sin Eliminados para Evitar Frustraciones", "Paracaídas Arcoíris Juegos"],
    ["juegos-sin-ruido-ninos-sensibles-globos", "juegos cumpleanos sin globos que exploten", "Juegos Sensoriales sin Estallidos para Niños Sensibles al Ruido", "Gazillion Tornado Burbujas"],
    ["como-montar-photobooth-interactivo-casa", "como hacer photocall casero cumpleanos infantil", "Cómo Montar un Photobooth Interactivo en Casa con Poco Presupuesto", "Ginger Ray Marco Photocall"],
    ["como-organizar-taller-pulseras-cuentas-fiesta", "taller pulseras cuentas cumpleanos ninas", "Cómo Organizar un Taller de Pulseras de Cuentas sin Enredos", "Kit Pulseras Arcilla 3000 uds"],
    ["receta-liquido-burbujas-gigantes-casero", "receta liquido pompas de jabon resistentes", "Receta de Líquido de Burbujas Resistentes y Cómo Evitar Resbalones", "Gazillion Solución 2L"],
    ["cuanto-maiz-azucar-maquina-palomitas-algodon", "cuanto azucar lleva maquina algodon cumpleanos", "Cuánto Maíz o Azúcar Calcular para 20 Niños en Máquinas de Fiesta", "Cecotec Fun Candy Cotton Maker"],
    ["juegos-musicales-estatuas-variantes-modernas", "juegos musicales cumpleanos infantil", "7 Variantes Modernas de Juegos Musicales y Estatuas para Fiestas", "Bonaok Micrófono Karaoke"],
    ["como-hacer-taller-mascaras-superheroes-fieltro", "taller mascaras super heroes cumpleanos", "Taller de Máscaras de Superhéroes y Coronas sin Coser", "Baker Ross Coronas y Máscaras"],
    ["cuanto-debe-durar-cada-juego-segun-edad", "duracion juegos cumpleanos segun edad ninos", "Duración Ideal de Cada Juego Según la Edad para No Perder Atención", "JOYIN Set Juegos Jardín"],
    ["juegos-lluvia-plan-b-cumpleanos-exterior", "plan b juegos lluvia cumpleanos interior", "Plan B de Emergencia si Llueve en un Cumpleaños al Aire Libre", "Hasbro Twister Clásico"],
    ["como-organizar-show-magia-casero-padres", "trucos magia faciles padres cumpleanos", "5 Trucos de Magia Caseros para Sorprender en 15 Minutos", "Snazaroo Pintacaras"],
    ["playlist-volumen-musica-fiesta-infantil", "como elegir musica cumpleanos infantil", "Cómo Armar la Playlist por Momentos (Llegada, Juegos y Piñata)", "Bonaok Micrófono Karaoke"],
  ],
};

const CLUSTERS = Object.keys(CLUSTER_TX);

// Build raw objects per cluster
const day1Items = [];
const vaultQueuesByCluster = new Map();

for (const cluster of CLUSTERS) {
  const txList = CLUSTER_TX[cluster];
  const infoList = CLUSTER_INFO[cluster];
  if (txList.length !== 20 || infoList.length !== 20) {
    throw new Error(`Cluster ${cluster} mismatch: tx=${txList.length}, info=${infoList.length}`);
  }

  const cVaultTx = [];
  const cVaultInfo = [];

  for (const [slug, subtype, primaryKeyword, title, amazonBrandsModels, day1Bonus] of txList) {
    const requiresImage = Boolean(IMAGE_BRIEFS[slug]);
    const isDay1 = requiresImage || Boolean(day1Bonus);
    const shortModels = amazonBrandsModels.slice(0, 2).join(" y ");
    const metaDescription =
      subtype === "single-product"
        ? `Análisis honesto de ${primaryKeyword}: medidas reales, capacidad, pros, contras y alternativas como ${amazonBrandsModels[1] || "modelos top"} en Amazon.`
        : subtype === "vs-comparison"
          ? `Comparativa directa ${primaryKeyword}: enfrentamos ${shortModels} en resistencia, capacidad y precio en Amazon España y USA.`
          : subtype === "brand"
            ? `Guía de marca ${primaryKeyword}: comparamos ${shortModels} y qué modelos reales merece la pena comprar en Amazon.`
            : `Comparativa de ${primaryKeyword}: analizamos ${shortModels} y más productos reales en Amazon España y USA/Latam.`;

    const entry = {
      id: 0,
      type: "transactional",
      transactionalSubtype: subtype,
      cluster,
      slug,
      primaryKeyword,
      secondaryKeywords: [
        ...amazonBrandsModels.slice(0, 3).map((m) => m.toLowerCase()),
        "amazon espana",
        "fiestas infantiles",
      ],
      searchIntentSummary: `Guía comercial (${subtype}) de ${primaryKeyword} con modelos reales en Amazon`,
      title,
      metaDescription: metaDescription.slice(0, 158),
      relatedClusterSlugs: [],
      amazonBrandsModels,
      minWords: 1100,
      targetWords: "1200-1800",
      requiresImage,
      uniqueVisualBrief: requiresImage ? IMAGE_BRIEFS[slug] : null,
      seoStatus: isDay1 ? "indexed" : "vault",
      releaseAt: isDay1 ? LAUNCH_DATE : "",
      status: "pending",
    };

    if (isDay1) day1Items.push(entry);
    else cVaultTx.push(entry);
  }

  for (const [slug, primaryKeyword, title, amazonRefModel, isDay1] of infoList) {
    const metaDescription = `Guía práctica paso a paso sobre ${primaryKeyword}: cantidades reales, trucos seguros por edades, tabla útil y recomendación en Amazon.`.slice(
      0,
      158
    );
    const entry = {
      id: 0,
      type: "informational",
      transactionalSubtype: null,
      cluster,
      slug,
      primaryKeyword,
      secondaryKeywords: [
        primaryKeyword.split(" ").slice(0, 3).join(" "),
        amazonRefModel.toLowerCase(),
        "cumpleanos infantil",
        "guia paso a paso",
      ],
      searchIntentSummary: `Guía informativa sobre ${primaryKeyword} basada en tendencias de búsqueda en español`,
      title,
      metaDescription,
      relatedClusterSlugs: [],
      amazonBrandsModels: [amazonRefModel],
      minWords: 850,
      targetWords: "900-1300",
      requiresImage: false,
      uniqueVisualBrief: null,
      seoStatus: isDay1 ? "indexed" : "vault",
      releaseAt: isDay1 ? LAUNCH_DATE : "",
      status: "pending",
    };

    if (isDay1) day1Items.push(entry);
    else cVaultInfo.push(entry);
  }

  // Interleave TX and INFO within cluster queue (16 TX + 16 INFO = 32 vault items per cluster)
  const interleaved = [];
  const maxLen = Math.max(cVaultTx.length, cVaultInfo.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < cVaultTx.length) interleaved.push(cVaultTx[i]);
    if (i < cVaultInfo.length) interleaved.push(cVaultInfo[i]);
  }
  vaultQueuesByCluster.set(cluster, interleaved);
}

// Round-Robin across all 8 clusters -> 256 vault items
const vaultOrdered = [];
for (let round = 0; round < 32; round++) {
  for (const cluster of CLUSTERS) {
    const q = vaultQueuesByCluster.get(cluster);
    if (q[round]) vaultOrdered.push(q[round]);
  }
}

// Schedule 256 vault items over 120 days (64/month = 20% monthly):
// 104 days get 2 articles, 16 evenly spaced days get 3 articles (104*2 + 16*3 = 256)
let cursor = 0;
for (let dayOffset = 1; dayOffset <= 120; dayOffset++) {
  const isThreeDay = dayOffset % 7 === 0 && dayOffset <= 112; // 16 days
  const quota = isThreeDay ? 3 : 2;
  const dateIso = addDays(LAUNCH_DATE, dayOffset);
  for (let k = 0; k < quota && cursor < vaultOrdered.length; k++) {
    vaultOrdered[cursor].releaseAt = dateIso;
    cursor++;
  }
}

// Sort Day-1: all 20 requiresImage first, then remaining TX, then INFO
day1Items.sort((a, b) => {
  if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
  if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
  return a.cluster.localeCompare(b.cluster);
});

const allPlan = [...day1Items, ...vaultOrdered];
allPlan.forEach((item, idx) => {
  item.id = idx + 1;
});

// Assign safe relatedClusterSlugs strictly pointing to items with releaseAt <= item.releaseAt
const day1ByCluster = new Map();
for (const c of CLUSTERS) {
  day1ByCluster.set(
    c,
    day1Items.filter((a) => a.cluster === c).map((a) => a.slug)
  );
}
const globalPillars = day1Items
  .filter((a) => a.transactionalSubtype === "top-ranking")
  .map((a) => a.slug);

for (const item of allPlan) {
  const sameDay1 = (day1ByCluster.get(item.cluster) || []).filter((s) => s !== item.slug);
  const picks = [];
  for (const s of sameDay1) {
    if (picks.length < 4) picks.push(s);
  }
  for (const gp of globalPillars) {
    if (picks.length >= 5) break;
    if (gp !== item.slug && !picks.includes(gp)) picks.push(gp);
  }
  item.relatedClusterSlugs = picks;
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
const compact = "[\n" + allPlan.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n";
fs.writeFileSync(OUT_PATH, compact, "utf8");
console.log(
  `Wrote ${OUT_PATH}: total=${allPlan.length} (Day-1=${day1Items.length}, Vault=${vaultOrdered.length})`
);
