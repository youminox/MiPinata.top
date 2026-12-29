import type { Metadata } from "next";
import PartyPinataCalculator from "@/components/PartyPinataCalculator";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Calculadora de Dulces, Juguetes, Piñata y Presupuesto Infantil",
  description: `Calcula cuántos gramos de dulces, mini juguetes, bolsas de recuerdos, vajilla desechable y globos necesitas para tu fiesta infantil según invitados, edades y presupuesto en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/calculadora-fiesta/` },
};

export default function CalculatorPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  return <PartyPinataCalculator publishedSlugs={publishedSlugs} standalone />;
}
