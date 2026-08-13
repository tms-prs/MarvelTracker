"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AvatarPicker, type AvatarChoice } from "@/components/avatar-picker";
import { useAuth } from "@/components/auth-provider";
import { USERNAME_MAX } from "@/lib/auth-rules";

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
              <UsernameField />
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
 * Le pseudonyme, cliquable pour être changé sur place.
 *
 * Édition en ligne plutôt qu'une fenêtre : c'est un seul champ, et la fenêtre
 * cacherait justement ce qu'on est en train de renommer. Rien n'est écrit tant
 * que « Enregistrer » n'est pas actionné ; Échap referme sans toucher à rien.
 *
 * Les primitives de `ui.tsx` ne servent pas ici pour la même raison que
 * `StatPair` : leurs gris sont calibrés pour le fond clair et se perdraient sur
 * le dégradé.
 */
function UsernameField() {
  const { account, renameAccount } = useAuth();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) input.current?.select();
  }, [editing]);

  if (!account) {
    return (
      <p className="text-[26px] font-extrabold leading-none tracking-[-0.03em] text-ground">
        Profil
      </p>
    );
  }

  const open = () => {
    setValue(account.username);
    setError(null);
    setEditing(true);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    const message = await renameAccount(value);
    setBusy(false);

    if (message) setError(message);
    else setEditing(false);
  };

  if (!editing) {
    return (
      <button
        type="button"
        onClick={open}
        title="Modifier le pseudonyme"
        className="text-[26px] font-extrabold leading-none tracking-[-0.03em] text-ground underline decoration-ground/40 decoration-2 underline-offset-[6px] transition hover:decoration-ground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ground"
      >
        {account.username}
        <span className="sr-only"> — modifier le pseudonyme</span>
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col items-center gap-3">
      <input
        ref={input}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setEditing(false);
        }}
        maxLength={USERNAME_MAX}
        autoCapitalize="none"
        spellCheck={false}
        aria-label="Pseudonyme"
        aria-invalid={error ? true : undefined}
        className="w-[280px] border-2 border-ground bg-ground px-3 py-1.5 text-center text-[26px] font-extrabold leading-none tracking-[-0.03em] text-ink caret-accent outline-none"
      />

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={busy}
          className="bg-ground px-4 py-2 text-[13px] font-extrabold text-ink transition hover:bg-ground/85 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {busy ? "Un instant…" : "Enregistrer"}
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="border-2 border-ground/60 px-4 py-2 text-[13px] font-extrabold text-ground transition hover:border-ground"
        >
          Annuler
        </button>
      </div>

      {error && (
        <p role="alert" className="max-w-[280px] bg-ground px-3 py-2 text-[12px] leading-snug text-accent-800">
          {error}
        </p>
      )}
    </form>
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
