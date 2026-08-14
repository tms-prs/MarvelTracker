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
      {/* Sans chapeau, sur instruction du propriétaire : la grille de héros
          arrive plus haut, et les cartes se passent d'explication. */}
      <PageHeader overline={`${HEROES.length} personnages`} title="Les super-héros" />
      <HeroIndex heroes={INDEX_HEROES} categories={HERO_CATEGORIES} />
    </>
  );
}
