import type { Metadata } from "next";
import { OrderExplorer } from "@/components/order-explorer";
import { PageHeader } from "@/components/page-header";
import { WORKS } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Ordre de visionnage",
  description:
    "Ordre de sortie, ordre chronologique ou parcours essentiel : choisissez comment regarder les films et séries Marvel et cochez ce que vous avez déjà vu.",
};

export default function OrderPage() {
  return (
    <>
      <PageHeader
        overline={`La ligne · ${WORKS.length} titres`}
        title="Ordre de visionnage"
        lead="Une seule ligne, lue de gauche à droite. Basculez entre l'ordre de sortie, la chronologie interne de l'univers et le parcours essentiel. Connectez-vous pour cocher ce que vous avez vu."
      />
      <OrderExplorer />
    </>
  );
}
