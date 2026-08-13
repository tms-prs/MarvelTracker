"use client";

import { useMemo, useState } from "react";
import { HeroCard, type HeroCardData } from "@/components/hero-card";
import { Kicker, SearchField } from "@/components/ui";
import type { HeroCategoryId } from "@/data/types";

export interface IndexHero extends HeroCardData {
  category: HeroCategoryId;
}

export interface IndexCategory {
  id: HeroCategoryId;
  label: string;
  description: string;
  accent: string;
}

/**
 * Index des personnages : filtre par équipe, recherche, grille modulaire.
 * Les données arrivent en props allégées depuis la page serveur, pour ne pas
 * expédier les récits complets de `src/data/heroes.ts` dans le bundle client.
 */
export function HeroIndex({
  heroes,
  categories,
}: {
  heroes: IndexHero[];
  categories: IndexCategory[];
}) {
  const [team, setTeam] = useState<HeroCategoryId | "all">("all");
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();

  const matching = useMemo(
    () =>
      heroes.filter(
        (hero) =>
          (team === "all" || hero.category === team) &&
          (!needle || `${hero.name} ${hero.realName}`.toLowerCase().includes(needle)),
      ),
    [heroes, team, needle],
  );

  const labelOf = (id: HeroCategoryId) => categories.find((item) => item.id === id)?.label;
  const grouped = team === "all" && !needle;

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-b-2 border-divider px-5 py-4 sm:px-10">
        <div className="flex flex-wrap items-center gap-2">
          {[{ id: "all" as const, label: "Toutes les équipes" }, ...categories].map((option) => {
            const active = option.id === team;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setTeam(option.id)}
                aria-pressed={active}
                className={`whitespace-nowrap border border-divider px-3 py-1.5 text-xs transition ${
                  active ? "bg-accent text-ground" : "hover:bg-ink/7"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <SearchField
          label="Rechercher un héros"
          value={query}
          onChange={setQuery}
          placeholder="Nom ou identité civile"
          className="ml-auto w-[220px]"
        />
      </div>

      {matching.length === 0 && (
        <p className="px-5 py-16 text-sm text-neutral-700 sm:px-10">
          Aucun personnage ne correspond à ce filtre.
        </p>
      )}

      {grouped
        ? categories.map((category) => {
            const list = heroes.filter((hero) => hero.category === category.id);
            if (list.length === 0) return null;
            return (
              <section
                key={category.id}
                id={category.id}
                className="scroll-mt-24 border-b-2 border-divider px-5 py-12 sm:px-10"
              >
                <div className="border-l-4 pl-4" style={{ borderColor: category.accent }}>
                  <h2 className="display-3">{category.label}</h2>
                  <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-neutral-700 text-pretty">
                    {category.description}
                  </p>
                </div>
                <div className="mt-8 grid grid-cols-2 gap-7 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
                  {list.map((hero) => (
                    <HeroCard key={hero.slug} hero={hero} />
                  ))}
                </div>
              </section>
            );
          })
        : matching.length > 0 && (
            <section className="px-5 py-12 sm:px-10">
              {team !== "all" && (
                <Kicker tone="muted" className="mb-8">
                  {matching.length} personnage{matching.length > 1 ? "s" : ""} ·{" "}
                  {labelOf(team as HeroCategoryId)}
                </Kicker>
              )}
              <div className="grid grid-cols-2 gap-7 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
                {matching.map((hero) => (
                  <HeroCard
                    key={hero.slug}
                    hero={hero}
                    categoryLabel={team === "all" ? labelOf(hero.category) : undefined}
                  />
                ))}
              </div>
            </section>
          )}
    </div>
  );
}
