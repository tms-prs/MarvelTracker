"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HeroEmblem } from "@/components/illustrations/emblem";
import { heroStillUrl } from "@/lib/media";
import type { Hero } from "@/data/types";

/**
 * Le strict nécessaire pour dessiner une carte. `Hero` le satisfait, mais
 * cette forme réduite permet aussi de passer une liste allégée depuis un
 * composant serveur — `src/data/heroes.ts` (récits complets) reste ainsi
 * hors du bundle client.
 */
export type HeroCardData = Pick<
  Hero,
  "slug" | "name" | "realName" | "theme" | "signature" | "still" | "stillPosition"
>;

/** Fond de la fiche du héros — doit rester identique à l'utilitaire `hero-invert`. */
function heroGround(hero: HeroCardData): string {
  return `color-mix(in oklab, ${hero.theme.to} 22%, #17151a)`;
}

interface Overlay {
  x: number;
  y: number;
  w: number;
  h: number;
  grow: boolean;
}

/**
 * Carte personnage. Au clic, un aplat part du cadre de la carte et se
 * déploie en plein écran dans la couleur de la fiche visée avant la
 * navigation : la transition du mockup, à l'identique.
 */
export function HeroCard({
  hero,
  categoryLabel,
  priority,
}: {
  hero: HeroCardData;
  /** Libellé d'équipe affiché sous le nom. */
  categoryLabel?: string;
  priority?: boolean;
}) {
  const router = useRouter();
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const image = heroStillUrl(hero, "w1280");
  const href = `/heros/${hero.slug}`;

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    // Clic milieu, Ctrl/Cmd, nouvel onglet : on laisse le navigateur faire.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    setOverlay({ x: rect.left, y: rect.top, w: rect.width, h: rect.height, grow: false });
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        setOverlay((current) => (current ? { ...current, grow: true } : null)),
      ),
    );
    window.setTimeout(() => router.push(href), 430);
  };

  return (
    <>
      <Link
        href={href}
        onClick={handleClick}
        style={{ "--hero-accent": hero.theme.accent } as React.CSSProperties}
        className="group flex flex-col gap-3 no-underline transition-transform duration-[160ms] ease-out hover:-translate-y-1"
      >
        <div className="relative aspect-3/4 border-2 border-transparent bg-surface transition group-hover:border-accent">
          {image ? (
            /* La photo est en 16/9 et le cadre en 3/4 : `object-cover` l'étire
               à ~2,37× la largeur de la carte. Les `sizes` déclarent cette largeur
               réelle, sinon Next sert une image trop petite et l'image bave. */
            <div className="print-bw-hover absolute inset-0 group-hover:filter-none">
              <Image
                src={image}
                alt=""
                fill
                sizes="(max-width: 640px) 115vw, (max-width: 1024px) 75vw, (max-width: 1280px) 45vw, 38vw"
                priority={priority}
                style={{ objectPosition: hero.stillPosition }}
                className="object-cover"
              />
            </div>
          ) : (
            /* Sans visuel TMDB, l'emblème dessiné tient le cadre. */
            <div className="grid h-full w-full place-items-center bg-neutral-300">
              <HeroEmblem slug={hero.slug} strokeWidth={3} className="size-1/2 text-neutral-600" />
            </div>
          )}
          <span
            className="absolute bottom-0 left-0 h-2 w-[34px]"
            style={{ background: hero.theme.accent }}
            aria-hidden
          />
        </div>

        <div>
          <p className="kicker text-accent">{hero.realName}</p>
          <h3 className="mt-1 text-[22px] font-extrabold leading-[1.05] tracking-[-0.02em] text-balance">
            {hero.name}
          </h3>
          {categoryLabel && (
            <p className="mt-2">
              <span className="inline-flex items-center bg-neutral-200 px-2.5 py-[3px] text-[11px] text-neutral-800">
                {categoryLabel}
              </span>
            </p>
          )}
        </div>
      </Link>

      {overlay && (
        <div
          aria-hidden
          className="pointer-events-none fixed z-[200]"
          style={{
            left: overlay.grow ? 0 : overlay.x,
            top: overlay.grow ? 0 : overlay.y,
            width: overlay.grow ? "100vw" : overlay.w,
            height: overlay.grow ? "100vh" : overlay.h,
            background: heroGround(hero),
            borderTop: `6px solid ${hero.theme.accent}`,
            transition:
              "left 430ms cubic-bezier(.7,0,.15,1), top 430ms cubic-bezier(.7,0,.15,1), width 430ms cubic-bezier(.7,0,.15,1), height 430ms cubic-bezier(.7,0,.15,1)",
          }}
        />
      )}
    </>
  );
}
