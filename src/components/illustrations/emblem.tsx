import { EMBLEM_BY_SLUG, type EmblemId } from "@/data/emblems";

/**
 * Emblèmes vectoriels dessinés à la main : ils illustrent les héros sans
 * dépendre d'images externes et prennent la couleur du contexte
 * (`currentColor`), donc le thème de chaque personnage.
 */
const GLYPHS: Record<EmblemId, React.ReactNode> = {
  "arc-reactor": (
    <>
      <circle cx="50" cy="50" r="30" />
      <circle cx="50" cy="50" r="14" />
      <path d="M50 20v10M50 70v10M20 50h10M70 50h10M29 29l7 7M71 29l-7 7M29 71l7-7M71 71l-7-7" />
    </>
  ),
  shield: (
    <>
      <path d="M50 12 82 24v24c0 20-14 33-32 40C32 81 18 68 18 48V24z" />
      <path d="m50 34 5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" />
    </>
  ),
  hammer: (
    <>
      <path d="M20 18h60v32H20z" />
      <path d="M32 18v32M68 18v32" />
      <path d="M50 50v28" />
      <circle cx="50" cy="84" r="7" />
    </>
  ),
  fist: (
    <>
      <path d="M28 44c0-7 5-12 12-12h22c7 0 12 5 12 12v20c0 9-7 16-16 16H44c-9 0-16-7-16-16z" />
      <path d="M40 44v12M52 44v12M64 44v12" />
      <path d="M28 54h-5a7 7 0 0 0 0 14h5" />
    </>
  ),
  hourglass: (
    <>
      <path d="M28 16h44M28 84h44" />
      <path d="M32 16h36L50 50l18 34H32l18-34z" />
    </>
  ),
  arrow: (
    <>
      <path d="M18 82 78 22" />
      <path d="M58 22h20v20" />
      <path d="m18 82 4-16 16-4" />
    </>
  ),
  ant: (
    <>
      <circle cx="50" cy="28" r="10" />
      <ellipse cx="50" cy="50" rx="9" ry="11" />
      <ellipse cx="50" cy="74" rx="12" ry="13" />
      <path d="M41 44 24 34M59 44 76 34M41 54 22 58M59 54 78 58M44 22l-6-10M56 22l6-10" />
    </>
  ),
  gem: (
    <>
      <path d="M50 12 78 40 50 88 22 40z" />
      <path d="M22 40h56M50 12v76" />
    </>
  ),
  wing: (
    <>
      <path d="M50 18v64" />
      <path d="M50 28 20 44l30 6M50 28l30 16-30 6M50 56 24 68l26 6M50 56l26 12-26 6" />
    </>
  ),
  "red-star": (
    <>
      <circle cx="50" cy="50" r="34" />
      <path d="m50 26 7 17h18l-14 12 5 18-16-11-16 11 5-18-14-12h18z" />
    </>
  ),
  "star-burst": (
    <>
      <path d="M50 8 61 39l31 11-31 11-11 31-11-31-31-11 31-11z" />
      <path d="M50 30v40M30 50h40" />
    </>
  ),
  headphones: (
    <>
      <path d="M22 62V50a28 28 0 0 1 56 0v12" />
      <rect x="12" y="58" width="18" height="26" rx="9" />
      <rect x="70" y="58" width="18" height="26" rx="9" />
    </>
  ),
  blade: (
    <>
      <path d="M50 88V30" />
      <path d="M50 30 36 12h28z" />
      <path d="M30 42h40" />
    </>
  ),
  daggers: (
    <>
      <path d="M22 86 66 20l10 8-42 62z" />
      <path d="M78 86 34 20l-10 8 42 62z" />
    </>
  ),
  rocket: (
    <>
      <path d="M50 10c12 11 19 25 19 40l-6 20H37l-6-20c0-15 7-29 19-40z" />
      <circle cx="50" cy="40" r="8" />
      <path d="M37 70 24 88l14-7M63 70l13 18-14-7" />
    </>
  ),
  tree: (
    <>
      <circle cx="50" cy="26" r="14" />
      <path d="M50 88V38" />
      <path d="M50 54 30 36M50 46 70 28M50 70 32 54M50 62 68 48" />
    </>
  ),
  circuit: (
    <>
      <circle cx="50" cy="50" r="11" />
      <path d="M50 39V16M50 61v23M39 50H16M61 50h23M42 42 26 26M58 42l16-16M42 58 26 74M58 58l16 16" />
      <circle cx="26" cy="26" r="5" />
      <circle cx="74" cy="74" r="5" />
    </>
  ),
  eye: (
    <>
      <path d="M12 50s15-22 38-22 38 22 38 22-15 22-38 22S12 50 12 50z" />
      <circle cx="50" cy="50" r="10" />
      <path d="M50 14v-8M18 24l-6-6M82 24l6-6" />
    </>
  ),
  chaos: (
    <>
      <path d="M20 86 34 32l16 22 16-22 14 54" />
      <path d="M34 32 26 12M66 32l8-20" />
    </>
  ),
  horns: (
    <>
      <path d="M34 86V56c0-12 7-20 16-20s16 8 16 20v30" />
      <path d="M34 56 20 22c15 2 22 12 24 22M66 56l14-34c-15 2-22 12-24 22" />
    </>
  ),
  crescent: (
    <>
      <path d="M64 14a36 36 0 1 0 0 72 32 32 0 0 1 0-72z" />
      <path d="M76 30h12M82 24v12" />
    </>
  ),
  sigil: (
    <>
      <circle cx="50" cy="50" r="32" />
      <path d="M50 20 76 66H24z" />
      <circle cx="50" cy="52" r="8" />
    </>
  ),
  panther: (
    <>
      <path d="M50 88 20 60V24l18 14h24l18-14v36z" />
      <path d="M34 48h10M56 48h10" />
    </>
  ),
  spear: (
    <>
      <path d="M50 92V34" />
      <path d="M50 8 62 34H38z" />
      <path d="M38 46h24" />
    </>
  ),
  devil: (
    <>
      <ellipse cx="50" cy="58" rx="24" ry="28" />
      <path d="M30 40 18 14l18 12M70 40l12-26-18 12" />
      <path d="M38 54h8M54 54h8" />
    </>
  ),
  hand: (
    <>
      <rect x="32" y="50" width="36" height="34" rx="12" />
      <path d="M40 50V30M50 50V22M60 50V30M68 58V44" />
    </>
  ),
  web: (
    <>
      <path d="M50 10v80M10 50h80M22 22l56 56M78 22 22 78" />
      <path d="M50 26 30 34l-8 16 8 16 20 8 20-8 8-16-8-16z" />
      <path d="M50 42 40 46l-4 8 4 8 10 4 10-4 4-8-4-8z" />
    </>
  ),
  bolt: (
    <>
      <path d="M58 8 24 56h20l-4 36 34-50H52z" />
    </>
  ),
  mask: (
    <>
      <path d="M50 12c18 0 31 13 31 31 0 19-15 32-31 45-16-13-31-26-31-45 0-18 13-31 31-31z" />
      <path d="M30 44c6-7 14-7 19 0-5 7-13 7-19 0zM70 44c-6-7-14-7-19 0 5 7 13 7 19 0z" />
    </>
  ),
  claws: (
    <>
      <path d="M30 74V26M50 74V16M70 74V26" />
      <rect x="20" y="72" width="60" height="16" rx="8" />
    </>
  ),
  rings: (
    <>
      <circle cx="35" cy="40" r="19" />
      <circle cx="65" cy="40" r="19" />
      <circle cx="50" cy="66" r="19" />
    </>
  ),
  star: (
    <>
      <path d="m50 10 12 26 28 4-20 19 5 28-25-13-25 13 5-28-20-19 28-4z" />
    </>
  ),
};

interface HeroEmblemProps {
  slug: string;
  className?: string;
  strokeWidth?: number;
}

export function HeroEmblem({ slug, className, strokeWidth = 5 }: HeroEmblemProps) {
  const glyph = GLYPHS[EMBLEM_BY_SLUG[slug] ?? "star"];

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {glyph}
    </svg>
  );
}
