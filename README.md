# MiPinata.top

Plataforma especializada en español sobre organización de fiestas infantiles, piñatas y celebraciones temáticas. Incluye una portada interactiva inspirada en **Ravel Scroll Film** adaptada a piñatas y celebraciones (escenario fijado por scroll a 60fps con curva monótona cúbica de Hermite, riel derecho con esfera de papel crepé giratoria y cinta carmesí continua SVG auto-dibujable), una **Calculadora Interactiva de Dulces, Juguetes, Piñata y Presupuesto** y **320 guías SEO verificadas** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa `server-only`).
- **Calculadora de Fiestas y Piñatas (`/calculadora-fiesta/` y Home `#calculadora`):** 5 presets temáticos/edad (`1–3 años Pull-String`, `4–6 años Unicornio/Dino`, `7–9 años Fútbol`, `10–12 años Gamer/K-Pop`, `Escolar Sin Azúcar`) más modo personalizado por número de niños, adultos, tramo de edad, formato de piñata (`Pull-String`, `3D Estándar`, `XXL`), tipo de relleno y nivel de presupuesto (`€` / `USD`). Calcula gramos/kg de caramelos, mini juguetes (+15% margen), capacidad y peso máximo seguro de la piñata, bolsas de recuerdos, vajilla desechable, manteles y globos por calibre (`5"`, `10"`, `12"`, `18"`).
- **320 Artículos Únicos (0% Canibalización · 8 Clusters × 40 artículos):**
  - **160 artículos transaccionales** (`16 top-ranking`, `76 single-product`, `36 product-type`, `16 brand`, `16 vs-comparison`) con mínimo estricto de `1,100` palabras, tablas comparativas reales, pros/contras y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **160 artículos informativos** enfocados en tendencias de Google Trends en español (manualidades de piñatas, engrudo sin moho, fórmulas de dulces por edad, rellenos sin azúcar/alergias, temáticas inmersivas, juegos por edades, arcos de globos orgánicos y cronogramas) con mínimo estricto de `850` palabras y `0` imágenes.
- **Imágenes WebP (`< 100 KB`):** exactamente **20 fotografías realistas** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`) asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial para la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **64 artículos activos el Día 1 (20% = 8 por cluster)** + **256 artículos en bóveda (80%)** liberándose automáticamente en goteo diario (~2/día, 20% mensual = 64/mes) durante 120 días en orden Round-Robin.
- **Chat IA en Español (`gpt-4o-mini`) + Rastreo Global 0 ms de Clics Amazon:** conectado a Supabase (`mipinata-chat` y `mipinata_chat_clicks`) y gestionable en tiempo real desde `charlielingan.com/es/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads limpio (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página de propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario de goteo de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 320 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica completa (320 artículos, 20 WebP `< 100 KB`, Amazon, `track_click`, AdSense, Footer, `/carlos-eden-lingan-borja/` y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de artículos activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope estricto de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
