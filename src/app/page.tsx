import Image from "next/image";
import { CountdownCells } from "@/components/countdown";
import { HeroCard } from "@/components/hero-card";
import { ProfileCta } from "@/components/profile-cta";
import { BtnLink, Kicker, SectionHead, StatCell, Tag } from "@/components/ui";
import { WorkCard } from "@/components/work-card";
import { PHASES, RELEASED_WORKS, SAGAS, WORKS, getWorks } from "@/data/catalog";
import { DOOMSDAY_ID } from "@/data/doomsday";
import { HEROES, getHero } from "@/data/heroes";
import { backdropUrl } from "@/lib/media";

const FILM_COUNT = RELEASED_WORKS.filter((work) => work.kind === "film").length;
const SERIE_COUNT = RELEASED_WORKS.filter((work) => work.kind === "serie").length;
const EPISODE_COUNT = RELEASED_WORKS.reduce((total, work) => total + (work.episodes ?? 0), 0);

const DOOMSDAY = WORKS.find((work) => work.id === DOOMSDAY_ID);
const DOOMSDAY_DATE = DOOMSDAY
  ? new Date(`${DOOMSDAY.releaseDate}T12:00:00`).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  : "";

const SPOTLIGHT_HEROES = [
  "iron-man",
  "spider-man",
  "thor",
  "captain-america",
  "doctor-strange",
  "black-panther",
]
  .map(getHero)
  .filter((hero) => hero !== undefined);

const STARTERS = getWorks([
  "iron-man",
  "winter-soldier",
  "gotg",
  "infinity-war",
  "wandavision",
  "deadpool-wolverine",
]);

const PATHS = [
  {
    title: "Ordre de sortie",
    tag: "Recommandé la première fois",
    text: "Vous découvrez l'univers comme le public l'a découvert. Les révélations tombent au moment prévu, les scènes post-génériques gardent leur effet.",
  },
  {
    title: "Ordre chronologique",
    tag: "Pour un second visionnage",
    text: "De 1943 à nos jours. Passionnant quand on connaît déjà l'histoire, mais quelques retournements perdent leur surprise en route.",
  },
  {
    title: "Parcours essentiel",
    tag: "Le plus rapide",
    text: "Uniquement les étapes qui font avancer l'intrigue principale. Environ moitié moins d'œuvres, sans perdre le fil narratif.",
  },
];

/** Format à deux chiffres du mockup : 01, 02, 06… */
const pad = (value: number) => String(value).padStart(2, "0");

export default function HomePage() {
  const banner = backdropUrl("endgame", "original") ?? backdropUrl("avengers", "original");

  return (
    <div className="flex flex-col">
      {/* ── Manchette ────────────────────────────────────────────── */}
      <section className="px-5 pt-6 sm:px-10">
        <div className="kicker flex flex-wrap justify-between gap-x-8 gap-y-1 pb-2 text-neutral-700">
          <span>Guide de visionnage du MCU</span>
          <span>Édition 2026</span>
          <span>{WORKS.length} titres</span>
        </div>
        {/* Une seule ligne : la manchette doit laisser le bloc d'ouverture
            entrer dans le premier écran, y compris sur un 1080p. */}
        <div className="border-y-2 border-ink py-3">
          <h1 className="masthead animate-rise">L&apos;univers Marvel</h1>
        </div>
        <div className="kicker flex flex-wrap justify-between gap-x-8 gap-y-1 pt-2 text-accent">
          <span>Films &amp; séries</span>
          <span>Héros</span>
          <span>Ordre de visionnage</span>
          <span>2008 — 2026</span>
        </div>
      </section>

      {/* ── Ouverture : grille modulaire ─────────────────────────── */}
      <section className="mt-6 grid border-y-2 border-divider lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col justify-between gap-8 px-5 py-10 sm:px-10 lg:border-r-2 lg:border-divider">
          <div>
            <Kicker className="mb-5">Un guide de visionnage · 2008—2026</Kicker>
            <h2 className="display-1 max-w-[16ch] text-balance">
              Une seule continuité, d&apos;un bout à l&apos;autre.
            </h2>
            <p className="mt-6 max-w-[52ch] text-[17px] leading-[1.5] text-neutral-800 text-pretty">
              {FILM_COUNT} films et {SERIE_COUNT} séries, sortis sur six phases et deux sagas. Ce
              site indique qui joue dedans, comment tout se relie, et les trois ordres défendables
              pour les regarder.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <BtnLink href="/ordre">Ouvrir l&apos;ordre de visionnage</BtnLink>
            <BtnLink href="/heros" tone="secondary">
              Parcourir les héros
            </BtnLink>
          </div>
        </div>

        {/* La hauteur reste proche du rapport 16/9 de la source : au-delà,
            `object-cover` agrandit l'image et lui coupe les côtés. */}
        <div className="relative aspect-video min-w-0 overflow-hidden bg-surface lg:aspect-auto lg:h-[420px] xl:h-[500px]">
          {banner && (
            <Image
              src={banner}
              alt=""
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="print-bw object-cover object-[center_35%]"
            />
          )}
        </div>
      </section>

      {/* ── Prochaine sortie : compte à rebours ──────────────────────
          Juste sous l'ouverture : c'est l'événement du moment, et le bouton
          mène à la liste « Avant Doomsday » de l'ordre de visionnage. */}
      {DOOMSDAY && (
        <section className="grid border-b-2 border-divider lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <div className="flex flex-col justify-between gap-5 border-b-2 border-divider px-5 py-7 sm:px-10 lg:border-b-0 lg:border-r-2">
            <div>
              <Kicker className="mb-3">Prochaine sortie · {DOOMSDAY_DATE}</Kicker>
              <h2 className="display-3">{DOOMSDAY.title}</h2>
            </div>
            <div>
              <BtnLink href="/ordre?avant=doomsday">Que regarder avant ?</BtnLink>
            </div>
          </div>
          <CountdownCells releaseDate={DOOMSDAY.releaseDate} label={DOOMSDAY.title} />
        </section>
      )}

      {/* ── Chiffres clés ────────────────────────────────────────── */}
      <section className="grid grid-cols-2 border-b-2 border-divider sm:grid-cols-4">
        {[
          { value: FILM_COUNT, label: "films sortis" },
          { value: SERIE_COUNT, label: "séries" },
          { value: EPISODE_COUNT, label: "épisodes" },
          { value: HEROES.length, label: "héros référencés" },
        ].map((stat, index) => (
          <div
            key={stat.label}
            className={`border-divider ${index < 2 ? "border-b-2 sm:border-b-0" : ""} ${
              index % 2 === 0 ? "border-r-2" : "sm:border-r-2 sm:last:border-r-0"
            }`}
          >
            <StatCell value={stat.value} label={stat.label} />
          </div>
        ))}
      </section>

      {/* ── Ce que c'est ─────────────────────────────────────────── */}
      <section className="grid gap-12 border-b-2 border-divider px-5 py-12 sm:px-10 lg:grid-cols-[1fr_2.2fr]">
        <div>
          <h2 className="display-3 mb-3">C&apos;est quoi, au juste ?</h2>
          <p className="text-[13px] leading-relaxed text-neutral-700">
            Une référence simple pour une histoire racontée sur deux médias en presque vingt ans.
          </p>
        </div>
        <div className="max-w-[1040px] text-pretty text-[15px] leading-[1.6] text-neutral-900 lg:columns-2 lg:gap-10 lg:[column-rule:1px_solid_var(--divider)]">
          <p className="mb-3.5">
            <strong className="font-extrabold">Tout part d&apos;un film de 2008</strong> et
            l&apos;ensemble compte aujourd&apos;hui {WORKS.length} titres. Ce que Tony Stark fait
            dans son film a des conséquences dans celui de Captain America ; une scène
            post-générique plante une intrigue qui n&apos;éclatera que six ans plus tard.
          </p>
          <p className="mb-3.5">
            Le tout est découpé en phases, elles-mêmes regroupées en sagas. La Saga de l&apos;Infini
            raconte la traque des six Pierres d&apos;Infinité par Thanos. La Saga du Multivers, en
            cours, ouvre les réalités parallèles et fait cohabiter plusieurs versions des mêmes
            héros.
          </p>
          <p className="mb-0">
            Aucune obligation de tout voir : certaines œuvres sont des piliers, d&apos;autres des
            parenthèses autonomes. Chaque fiche héros est posée dans les couleurs du personnage —
            une démonstration que la grille tient même quand la palette change.
          </p>
        </div>
      </section>

      {/* ── Les deux sagas ───────────────────────────────────────── */}
      <section className="border-b-2 border-divider px-5 py-12 sm:px-10">
        <Kicker tone="ink" className="mb-6">
          Les deux sagas
        </Kicker>
        <div className="grid gap-10 lg:grid-cols-2">
          {SAGAS.map((saga, index) => {
            const cover = saga.phases.flatMap((phaseId) =>
              WORKS.filter((work) => work.phase === phaseId && work.essential),
            );
            const still = backdropUrl(
              (cover[Math.floor(cover.length / 2)] ?? cover[0])?.id ?? "avengers",
              "w1280",
            );
            return (
              <div key={saga.id} className="flex flex-col gap-3.5">
                <div className="relative aspect-video overflow-hidden bg-surface lg:aspect-auto lg:h-72 xl:h-80">
                  {still && (
                    <Image
                      src={still}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="print-bw object-cover"
                    />
                  )}
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="text-[13px] font-extrabold text-accent">{pad(index + 1)}</span>
                  <h3 className="text-[25px] font-extrabold leading-[1.12] tracking-[-0.015em]">
                    {saga.label}
                  </h3>
                </div>
                <p className="max-w-[46ch] text-sm text-neutral-800 text-pretty">{saga.blurb}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Tableau des phases ───────────────────────────────────── */}
      <section className="border-b-2 border-divider px-5 py-12 sm:px-10">
        <Kicker tone="ink" className="mb-4">
          Les phases
        </Kicker>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr>
                {["N°", "Phase", "Années", "Titres", "Saga"].map((head) => (
                  <th
                    key={head}
                    className="kicker border-b-2 border-divider px-2 py-2 text-left text-neutral-700"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PHASES.map((phase) => {
                const works = WORKS.filter((work) => work.phase === phase.id);
                const films = works.filter((work) => work.kind === "film").length;
                const series = works.length - films;
                const years = works.length
                  ? `${Math.min(...works.map((work) => work.year))}—${Math.max(
                      ...works.map((work) => work.year),
                    )}`
                  : "—";
                const saga = SAGAS.find((item) => item.phases.includes(phase.id));
                return (
                  <tr key={phase.id} className="transition hover:bg-ink/4">
                    <td className="border-b border-divider px-2 py-2 w-16">{pad(phase.id)}</td>
                    <td className="border-b border-divider px-2 py-2 font-extrabold">
                      {phase.label}
                    </td>
                    <td className="border-b border-divider px-2 py-2 tabular-nums">{years}</td>
                    <td className="border-b border-divider px-2 py-2">
                      {films} film{films > 1 ? "s" : ""}
                      {series > 0 && ` · ${series} série${series > 1 ? "s" : ""}`}
                    </td>
                    <td className="border-b border-divider px-2 py-2">
                      {saga && (
                        <Tag tone={saga.id === SAGAS[0].id ? "accent" : "neutral"}>{saga.label}</Tag>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Les trois parcours ───────────────────────────────────── */}
      <section className="grid border-b-2 border-divider md:grid-cols-3">
        {PATHS.map((card, index) => (
          <div
            key={card.title}
            className="flex flex-col gap-2 border-b-2 border-divider px-5 py-8 last:border-b-0 sm:px-10 md:border-b-0 md:border-r-2 md:last:border-r-0"
          >
            <Kicker>
              {card.tag} / {pad(index + 1)}
            </Kicker>
            <h3 className="text-xl font-extrabold leading-[1.12]">{card.title}</h3>
            <p className="text-[13px] leading-relaxed text-neutral-700 text-pretty">{card.text}</p>
          </div>
        ))}
      </section>

      {/* ── Portes d'entrée ──────────────────────────────────────── */}
      <section className="border-b-2 border-divider px-5 py-12 sm:px-10">
        <SectionHead
          overline="Six portes d'entrée"
          title="Commencez par l'un de ceux-là"
          lead="Six titres qui se tiennent presque seuls : de quoi tester l'univers avant de s'engager sur toute la ligne."
        >
          <BtnLink href="/ordre" tone="secondary">
            Voir la ligne complète
          </BtnLink>
        </SectionHead>
        <div className="mt-10 grid grid-cols-2 gap-7 sm:grid-cols-3 lg:grid-cols-6">
          {STARTERS.map((work, index) => (
            <WorkCard key={work.id} work={work} priority={index < 3} />
          ))}
        </div>
      </section>

      {/* ── Héros ────────────────────────────────────────────────── */}
      <section className="border-b-2 border-divider px-5 py-12 sm:px-10">
        <SectionHead
          overline={`${HEROES.length} personnages`}
          title="Ils portent l'univers"
          lead="Chaque fiche ouvre la page du personnage, posée dans sa propre palette."
        >
          <BtnLink href="/heros" tone="secondary">
            Voir les {HEROES.length} héros
          </BtnLink>
        </SectionHead>
        <div className="mt-10 grid grid-cols-2 gap-7 sm:grid-cols-3 lg:grid-cols-6">
          {SPOTLIGHT_HEROES.map((hero) => (
            <HeroCard key={hero.slug} hero={hero} />
          ))}
        </div>
      </section>

      {/* ── Affiche finale : le seul aplat rouge de la page ───────── */}
      <section className="flex flex-col items-start justify-between gap-10 bg-accent px-5 py-16 text-ground sm:px-10 lg:flex-row lg:items-end">
        <h2 className="display-2 max-w-[18ch] text-balance">
          {WORKS.length} titres. Trois ordres. Commencez où vous voulez.
        </h2>
        <ProfileCta />
      </section>
    </div>
  );
}
