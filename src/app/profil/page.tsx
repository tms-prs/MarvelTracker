import type { Metadata } from "next";
import { Profile } from "@/components/profile";
import type { AvatarChoice } from "@/components/avatar-picker";
import { HEROES } from "@/data/heroes";
import { heroStillUrl } from "@/lib/media";
import { bannerTheme } from "@/lib/banner-theme";

export const metadata: Metadata = {
  title: "Profil",
  description:
    "Votre progression dans l'univers Marvel : ce que vous avez vu, ce qu'il reste à voir et votre watchlist.",
};

/**
 * Liste allégée pour le choix d'avatar : slug, nom et URL du visuel.
 * Comme pour `/heros`, on ne laisse pas un composant client importer
 * `@/data/heroes`, qui embarquerait tous les récits dans le bundle.
 */
const AVATAR_CHOICES: AvatarChoice[] = HEROES.map((hero) => ({
  slug: hero.slug,
  name: hero.name,
  image: heroStillUrl(hero, "w780"),
  banner: bannerTheme(hero.theme),
}));

export default function ProfilePage() {
  return <Profile heroes={AVATAR_CHOICES} />;
}
