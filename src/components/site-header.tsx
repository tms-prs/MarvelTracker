"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/auth-provider";

const PUBLIC_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/ordre", label: "Ordre de visionnage" },
  { href: "/heros", label: "Super-héros" },
];

/** Réservé aux comptes : absent de la navigation tant qu'on n'est pas connecté. */
const PRIVATE_LINKS = [{ href: "/profil", label: "Profil" }];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { account, ready, openAuth, signOut } = useAuth();

  // Tant que la session n'est pas relue, on s'en tient aux liens publics :
  // afficher « Ma liste » puis le retirer serait plus déroutant que l'inverse.
  const links = account ? [...PUBLIC_LINKS, ...PRIVATE_LINKS] : PUBLIC_LINKS;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // `min-h-[var(--header-h)]` (bordure comprise, box-sizing border-box) fige la
  // hauteur de la barre : les barres d'outils collantes des pages s'y accrochent.
  return (
    <header className="sticky top-0 z-40 min-h-[var(--header-h)] border-b-2 border-divider bg-ground">
      <div className="flex items-center gap-6 px-5 py-3.5 sm:px-10 lg:gap-8">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-baseline gap-2.5 text-base font-extrabold tracking-[-0.01em] no-underline"
        >
          <span className="inline-block size-3 shrink-0 bg-accent" aria-hidden />
          <span className="uppercase">Marvel Tracker</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`whitespace-nowrap text-sm no-underline transition ${
                isActive(link.href) ? "text-accent" : "hover:text-accent"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-4 md:flex">
          {ready && account ? (
            <>
              {/* `ch` sous-estime la largeur réelle : le kicker est en
                  capitales avec 0.1em d'interlettrage. D'où une largeur en rem. */}
              <span className="kicker max-w-[11rem] truncate text-neutral-700" title={account.email}>
                {account.username}
              </span>
              <button
                type="button"
                onClick={() => void signOut()}
                className="whitespace-nowrap border border-divider px-3 py-1.5 text-xs transition hover:bg-ink/7"
              >
                Se déconnecter
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => openAuth("signin")}
              className="whitespace-nowrap bg-accent px-3.5 py-1.5 text-xs font-extrabold text-ground transition hover:bg-accent-600"
            >
              Se connecter
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label="Ouvrir le menu"
          className="ml-auto grid size-9 place-items-center border border-divider transition hover:bg-ink/7 md:hidden"
        >
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth={2}>
            {open ? (
              <path d="m5 5 10 10M15 5 5 15" />
            ) : (
              <path d="M3 6h14M3 10h14M3 14h14" />
            )}
          </svg>
        </button>
      </div>

      {open && (
        <nav className="flex flex-col border-t border-divider md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`border-b border-hairline px-5 py-3 text-sm no-underline transition last:border-b-0 ${
                isActive(link.href) ? "text-accent" : "hover:bg-ink/7"
              }`}
            >
              {link.label}
            </Link>
          ))}

          <div className="flex items-center justify-between gap-4 border-t border-divider px-5 py-3">
            {ready && account ? (
              <>
                <span className="kicker truncate text-neutral-700">{account.username}</span>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    void signOut();
                  }}
                  className="shrink-0 border border-divider px-3 py-1.5 text-xs transition hover:bg-ink/7"
                >
                  Se déconnecter
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openAuth("signin");
                }}
                className="bg-accent px-3.5 py-1.5 text-xs font-extrabold text-ground transition hover:bg-accent-600"
              >
                Se connecter
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
