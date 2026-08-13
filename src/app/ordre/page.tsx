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
      {/* Sans chapeau : le décor pesait un tiers du premier écran. Ce que
          fait chaque mode est expliqué au survol, dans la barre d'outils. */}
      <PageHeader overline={`La ligne · ${WORKS.length} titres`} title="Ordre de visionnage" />
      <OrderExplorer />
    </>
  );
}
