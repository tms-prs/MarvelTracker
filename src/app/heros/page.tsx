import type { Metadata } from "next";
import { HeroIndex, type IndexHero } from "@/components/hero-index";
import { PageHeader } from "@/components/page-header";
import { HERO_CATEGORIES, HEROES } from "@/data/heroes";

export const metadata: Metadata = {
  title: "Les super-héros",
  description:
    "Tous les héros Marvel classés par équipe : Avengers, Gardiens de la Galaxie, Wakanda, justiciers urbains, magie et multivers, la relève et les électrons libres.",
};

/** Liste allégée : les récits complets restent côté serveur. */
const INDEX_HEROES: IndexHero[] = HEROES.map((hero) => ({
  slug: hero.slug,
  name: hero.name,
  realName: hero.realName,
  theme: hero.theme,
  signature: hero.signature,
  still: hero.still,
  stillPosition: hero.stillPosition,
  category: hero.category,
}));

export default function HeroesPage() {
  return (
    <>
      <PageHeader
        overline={`${HEROES.length} personnages`}
        title="Les super-héros"
        lead="Classés par équipe et par univers. Chaque fiche ouvre la page du personnage — son histoire, ses pouvoirs, les films où il tient le premier rôle et ceux où il ne fait que passer — posée dans ses propres couleurs."
      />
      <HeroIndex heroes={INDEX_HEROES} categories={HERO_CATEGORIES} />
    </>
  );
}
