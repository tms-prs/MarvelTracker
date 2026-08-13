import Image from "next/image";
import { posterUrl } from "@/lib/media";
import type { Work } from "@/data/types";

const KIND_LABEL: Record<Work["kind"], string> = {
  film: "Film",
  serie: "Série",
  special: "Spécial",
};

/** Aplats neutres attribués de façon déterministe à partir de l'identifiant. */
const FILLS = [
  "var(--neutral-200)",
  "var(--neutral-300)",
  "var(--neutral-400)",
  "var(--surface)",
];

function fillFor(id: string): string {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) % 100_000;
  }
  return FILLS[hash % FILLS.length];
}

interface PosterProps {
  work: Work;
  sizes?: string;
  priority?: boolean;
  className?: string;
}

/**
 * Affiche TMDB, ou composition de secours : un aplat neutre, le type de
 * l'œuvre en surtitre et l'année en gros caractères. Le site reste donc
 * présentable tant que `npm run data` n'a pas été lancé.
 *
 * Le noir et blanc est posé par le conteneur (`print-bw`), pas ici : c'est
 * la carte qui décide si l'image se recolore au survol.
 */
export function Poster({ work, sizes = "180px", priority, className }: PosterProps) {
  const url = posterUrl(work.id);

  if (!url) {
    return (
      <div
        className={`flex h-full w-full flex-col justify-between ${className ?? ""}`}
        style={{ background: fillFor(work.id) }}
      >
        <p className="kicker p-2.5 text-neutral-800">{KIND_LABEL[work.kind]}</p>
        <p
          className="border-t-2 border-neutral-900/70 px-2.5 py-1.5 text-3xl font-extrabold leading-none tracking-[-0.03em] text-neutral-900"
          aria-hidden
        >
          {work.year}
        </p>
      </div>
    );
  }

  return (
    <Image
      src={url}
      alt={`Affiche de ${work.title}`}
      fill
      sizes={sizes}
      priority={priority}
      className={`object-cover ${className ?? ""}`}
    />
  );
}
