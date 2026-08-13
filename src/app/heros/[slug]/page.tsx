import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HeroProgress } from "@/components/hero-progress";
import { HeroEmblem } from "@/components/illustrations/emblem";
import { Kicker } from "@/components/ui";
import { WorkCard } from "@/components/work-card";
import { PHASES, getWorks } from "@/data/catalog";
import { HEROES, HERO_CATEGORIES, getHero, heroesByCategory } from "@/data/heroes";
import { heroStillUrl } from "@/lib/media";
import type { Work } from "@/data/types";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return HEROES.map((hero) => ({ slug: hero.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const hero = getHero(slug);
  if (!hero) return { title: "Héros introuvable" };

  return {
    title: hero.name,
    description: `${hero.name} (${hero.realName}) : histoire, pouvoirs, films et séries où le personnage tient le premier rôle et ceux où il apparaît.`,
  };
}

export default async function HeroPage({ params }: PageProps) {
  const { slug } = await params;
  const hero = getHero(slug);
  if (!hero) notFound();

  const category = HERO_CATEGORIES.find((item) => item.id === hero.category)!;
  const lead = sortByRelease(getWorks(hero.leadIn));
  const featured = sortByRelease(getWorks(hero.appearsIn));
  const all = [...lead, ...featured];
  const trackable = all.filter((work) => !work.upcoming).map((work) => work.id);
  // Même visuel que la carte : le personnage seul, sans les révélations que
  // portent les photos promotionnelles du film de signature.
  const banner = heroStillUrl(hero, "original");
  const siblings = heroesByCategory(hero.category).filter((item) => item.slug !== hero.slug);

  const firstPhase = all.length
    ? PHASES.find((item) => item.id === Math.min(...all.map((work) => work.phase)))
    : undefined;

  return (
    <div
      style={
        {
          "--hero-from": hero.theme.from,
          "--hero-to": hero.theme.to,
          "--hero-accent": hero.theme.accent,
        } as React.CSSProperties
      }
      className="hero-invert flex flex-col"
    >
      {/* ── Barre de retour ──────────────────────────────────────── */}
      <div className="flex items-center gap-4 border-b-2 border-ink px-5 py-5 sm:px-10">
        <Link
          href={`/heros#${category.id}`}
          className="text-[13px] font-extrabold text-accent no-underline transition hover:text-ink"
        >
          ← Tous les héros
        </Link>
        <span className="kicker ml-auto text-neutral-700">{category.label}</span>
      </div>

      {/* ── Bloc d'ouverture : image pleine hauteur / identité ───── */}
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div className="relative min-h-[320px] min-w-0 overflow-hidden bg-neutral-200 lg:h-[520px] lg:border-r-2 lg:border-ink">
          {banner ? (
            <Image
              src={banner}
              alt=""
              fill
              priority
              /* Bloc plus haut que large : `object-cover` déborde sur les côtés,
                 les `sizes` déclarent la largeur réellement peinte. */
              sizes="(max-width: 640px) 150vw, (max-width: 1024px) 100vw, 60vw"
              style={{ objectPosition: hero.stillPosition }}
              className="print-bw object-cover"
            />
          ) : (
            <div className="grid h-full w-full place-items-center">
              <HeroEmblem slug={hero.slug} strokeWidth={2.5} className="size-1/2 text-neutral-500" />
            </div>
          )}
        </div>

        {/* Le contenu est plafonné : sur un très grand écran, la colonne
            s'élargit sans que les cellules de données perdent leur échelle. */}
        <div className="animate-rise flex min-w-0 max-w-[880px] flex-col justify-between gap-10 px-5 py-12 sm:px-12">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <HeroEmblem slug={hero.slug} strokeWidth={3} className="size-7 text-accent" />
              <p className="text-xs uppercase tracking-[0.18em] text-accent">{hero.realName}</p>
            </div>
            <h1 className="text-[clamp(44px,6.2vw,88px)] font-extrabold uppercase leading-[0.9] tracking-[-0.045em]">
              {hero.name}
            </h1>
            <div className="my-7 h-1.5 w-[180px] bg-accent" aria-hidden />
            <p className="max-w-[48ch] text-[17px] leading-[1.55] text-neutral-800 text-pretty">
              « {hero.tagline} »
            </p>
          </div>

          {/* Cellules de données : les filets sont dessinés par le fond. */}
          <dl className="grid gap-0.5 bg-ink sm:grid-cols-2">
            {[
              { label: "Équipe", value: category.label },
              { label: "Première apparition", value: hero.firstAppearance },
              {
                label: "Rôle principal",
                value: `${lead.length} œuvre${lead.length > 1 ? "s" : ""}`,
              },
              { label: "Entre en scène", value: firstPhase?.label ?? "—" },
            ].map((cell) => (
              <div key={cell.label} className="bg-ground px-5 py-4">
                <dt className="text-[10px] uppercase tracking-[0.12em] text-neutral-600">
                  {cell.label}
                </dt>
                <dd className="mt-1.5 text-[15px] font-extrabold leading-[1.2]">{cell.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* ── Bandeau d'accent : la signature du personnage ─────────── */}
      <div className="animate-wipe overflow-hidden whitespace-nowrap bg-accent px-5 py-6 text-ground sm:px-10">
        <span className="text-[clamp(32px,5.5vw,58px)] font-extrabold uppercase leading-none tracking-[-0.04em] opacity-90">
          {hero.realName}
        </span>
      </div>

      {/* ── Son histoire ─────────────────────────────────────────── */}
      <section className="grid gap-12 border-b-2 border-divider px-5 py-12 sm:px-10 lg:grid-cols-[1fr_2.2fr]">
        <div>
          <h2 className="display-3">Son histoire</h2>
          <p className="mt-3 text-[13px] leading-relaxed text-neutral-700">
            {lead.length} œuvre{lead.length > 1 ? "s" : ""} où le personnage porte le récit,{" "}
            {featured.length} où il apparaît.
          </p>
        </div>
        <div className="max-w-[1040px] text-pretty text-[15px] leading-[1.6] text-neutral-800 lg:columns-2 lg:gap-10 lg:[column-rule:1px_solid_var(--divider)]">
          {hero.story.map((paragraph, index) => (
            <p key={index} className="mb-3.5 last:mb-0">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      {/* ── Pouvoirs et progression ──────────────────────────────── */}
      <section className="grid border-b-2 border-divider lg:grid-cols-2">
        <div className="border-b-2 border-divider px-5 py-12 sm:px-10 lg:border-b-0 lg:border-r-2">
          <Kicker className="mb-5">Pouvoirs et équipement</Kicker>
          <ul className="flex flex-col">
            {hero.powers.map((power) => (
              <li
                key={power}
                className="flex items-baseline gap-3 border-b border-hairline py-2.5 text-[15px] last:border-b-0"
              >
                <span className="mt-1.5 size-1.5 shrink-0 bg-accent" aria-hidden />
                {power}
              </li>
            ))}
          </ul>
        </div>

        <div className="px-5 py-12 sm:px-10">
          {trackable.length > 0 ? (
            <HeroProgress ids={trackable} name={hero.name} />
          ) : (
            <p className="text-sm text-neutral-700">
              Aucune œuvre sortie pour l&apos;instant : rien à cocher.
            </p>
          )}
        </div>
      </section>

      {/* ── Rôle principal ───────────────────────────────────────── */}
      {lead.length > 0 && (
        <section className="border-b-2 border-divider px-5 py-12 sm:px-10">
          <Kicker className="mb-3">Rôle principal</Kicker>
          <h2 className="display-3 text-balance">Où {hero.name} est le héros</h2>
          <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-neutral-700">
            Les films et séries construits autour du personnage. C&apos;est le cœur de son arc.
          </p>
          <div className="mt-9 grid grid-cols-2 gap-7 sm:grid-cols-3 lg:grid-cols-6">
            {lead.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        </section>
      )}

      {/* ── Apparitions ──────────────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="border-b-2 border-divider px-5 py-12 sm:px-10">
          <Kicker className="mb-3">Second plan</Kicker>
          <h2 className="display-3 text-balance">Ses autres apparitions</h2>
          <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-neutral-700">
            Second rôle, équipe élargie ou simple caméo — le personnage y intervient sans porter
            l&apos;histoire.
          </p>
          <div className="mt-9 grid grid-cols-2 gap-7 sm:grid-cols-3 lg:grid-cols-6">
            {featured.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        </section>
      )}

      {/* ── Suite de la catégorie ────────────────────────────────── */}
      {siblings.length > 0 && (
        <section className="px-5 py-12 sm:px-10">
          <Kicker className="mb-5">Dans la même équipe</Kicker>
          <div className="flex flex-wrap gap-2">
            {siblings.map((sibling) => (
              <Link
                key={sibling.slug}
                href={`/heros/${sibling.slug}`}
                className="border border-divider px-4 py-2 text-sm font-extrabold no-underline transition hover:border-accent hover:text-accent"
              >
                {sibling.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function sortByRelease(works: Work[]): Work[] {
  return [...works].sort((a, b) => a.release - b.release);
}
