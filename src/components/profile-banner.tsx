"use client";

import Image from "next/image";
import { useState } from "react";
import { AvatarPicker, type AvatarChoice } from "@/components/avatar-picker";
import { useAuth } from "@/components/auth-provider";

export interface BannerStat {
  value: React.ReactNode;
  label: string;
}

/**
 * Bandeau d'accueil du profil : aplat rouge plein cadre, avatar carré au
 * centre, deux chiffres de chaque côté.
 *
 * Le centrage de l'avatar et du pseudonyme est la seule entorse assumée à la
 * règle « tout est aligné à gauche » — c'est le geste demandé pour cette page.
 * Les libellés des chiffres, eux, restent flush left dans leur cellule. Le
 * carré respecte le rayon zéro : pas de pastille ronde.
 *
 * Les quatre chiffres sont calculés par `Profile` et reçus en props : c'est le
 * même jeu de données que les rangées d'affiches, il ne se compte qu'une fois.
 */
export function ProfileBanner({
  heroes,
  stats,
}: {
  heroes: AvatarChoice[];
  stats: BannerStat[];
}) {
  const { account } = useAuth();
  const [picking, setPicking] = useState(false);

  const chosen = heroes.find((hero) => hero.slug === account?.avatarHero);

  return (
    <>
      {/* Le bandeau prend les couleurs du héros choisi, comme sa fiche dans
          « Super-héros ». Sans avatar, il reste sur l'accent rouge du site.
          Le dégradé est déjà assombri au build (`bannerTheme`) : les teintes
          brutes ne garantissent pas la lisibilité du texte clair. */}
      <section
        className={`border-b-2 border-divider ${chosen?.banner ? "" : "bg-accent"}`}
        style={
          chosen?.banner
            ? {
                backgroundImage: `linear-gradient(118deg, ${chosen.banner.from} 0%, ${chosen.banner.to} 100%)`,
              }
            : undefined
        }
      >
        {/* Marge haute et basse serrée : la bande se règle sur le bloc central
            (avatar + pseudonyme), pas sur les chiffres. */}
        <div className="flex flex-col items-center gap-10 px-5 py-2.5 sm:px-10 lg:flex-row lg:justify-center lg:gap-14">
          {/* Sur mobile les deux paires se suivent sous l'avatar, qui passe en
              premier : d'où l'ordre explicite, inversé à partir de `lg`. */}
          <StatPair items={stats.slice(0, 2)} className="order-2 lg:order-1" />

          <div className="order-1 flex flex-col items-center gap-5 lg:order-2">
            <button
              type="button"
              onClick={() => setPicking(true)}
              className="group relative size-40 shrink-0 overflow-hidden border-2 border-ground bg-ground transition hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ground sm:size-[200px]"
              aria-label={
                chosen
                  ? `Changer la photo de profil (actuellement ${chosen.name})`
                  : "Choisir une photo de profil"
              }
            >
              {chosen?.image ? (
                <Image
                  src={chosen.image}
                  alt=""
                  fill
                  // Un 16/9 dans un carré est peint ~1,78× plus large que la
                  // boîte : `sizes` déclare la largeur réellement dessinée,
                  // sinon le loader choisit un fichier trop petit et ça bave.
                  sizes="(max-width: 640px) 285px, 356px"
                  className="object-cover"
                />
              ) : (
                <span className="grid h-full w-full place-items-center text-accent">
                  <svg
                    viewBox="0 0 24 24"
                    className="size-10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              )}

              {/* Invite au survol : l'avatar n'a rien qui dise qu'il est cliquable. */}
              <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ground opacity-0 transition group-hover:opacity-100">
                Modifier
              </span>
            </button>

            <div className="text-center">
              <p className="text-[26px] font-extrabold leading-none tracking-[-0.03em] text-ground">
                {account?.username ?? "Profil"}
              </p>
              <p className="kicker mt-2 text-ground/85">Votre progression, à vous seul</p>
            </div>
          </div>

          <StatPair items={stats.slice(2)} className="order-3" />
        </div>
      </section>

      <AvatarPicker heroes={heroes} open={picking} onClose={() => setPicking(false)} />
    </>
  );
}

/**
 * Deux cellules côte à côte. `StatCell` n'est pas réutilisable ici : ses gris
 * sont calibrés pour le fond clair et disparaîtraient sur l'aplat rouge.
 */
function StatPair({ items, className }: { items: BannerStat[]; className?: string }) {
  return (
    <div className={`grid w-full max-w-md grid-cols-2 lg:w-auto lg:max-w-none lg:flex-1 ${className ?? ""}`}>
      {items.map((stat) => (
        <div key={stat.label} className="border-l-2 border-ground/35 pl-4 sm:pl-5">
          <div className="stat-num text-ground">{stat.value}</div>
          <div className="kicker mt-1.5 text-ground/85">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
