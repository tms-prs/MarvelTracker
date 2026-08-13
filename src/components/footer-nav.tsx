"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth-provider";

/**
 * Liens de pied de page. Client uniquement pour la même raison que l'en-tête :
 * « Ma liste » n'existe que pour un compte connecté.
 */
export function FooterNav() {
  const { account } = useAuth();

  const links = [
    { href: "/ordre", label: "Ordre" },
    { href: "/heros", label: "Héros" },
    ...(account ? [{ href: "/ma-liste", label: "Ma liste" }] : []),
  ];

  return (
    <nav className="flex gap-6">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="kicker text-neutral-700 no-underline transition hover:text-accent"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
