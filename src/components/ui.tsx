import Link from "next/link";

/*
  Primitives du système « Modernist ».
  Aucune n'utilise de hook : elles sont donc utilisables telles quelles
  dans un composant serveur comme dans un composant client.
  Règles non négociables du système : angles droits, filets de 2px,
  libellés alignés à gauche, accent rouge employé avec parcimonie.
*/

/** Surtitre du système (le « h6 » : 11px, capitales, interlettrage large). */
export function Kicker({
  children,
  tone = "accent",
  className,
}: {
  children: React.ReactNode;
  tone?: "accent" | "muted" | "ink";
  className?: string;
}) {
  const color = tone === "accent" ? "text-accent" : tone === "muted" ? "text-neutral-700" : "";
  return <p className={`kicker ${color} ${className ?? ""}`}>{children}</p>;
}

/** Titre de section : surtitre, titre display, chapeau optionnel. */
export function SectionHead({
  overline,
  title,
  lead,
  className,
  children,
}: {
  overline?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  className?: string;
  /** Contenu aligné à droite du titre (filtres, compteur, action). */
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`flex flex-wrap items-end justify-between gap-x-10 gap-y-6 ${className ?? ""}`}
    >
      <div className="min-w-0">
        {overline && <Kicker className="mb-4">{overline}</Kicker>}
        <h2 className="display-3 text-balance">{title}</h2>
        {lead && (
          <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-neutral-700 text-pretty">
            {lead}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

/** Filet fort de 2px : la séparation par défaut entre deux blocs. */
export function Rule({ className }: { className?: string }) {
  return <hr className={`h-0.5 border-0 bg-divider ${className ?? ""}`} />;
}

type TagTone = "accent" | "neutral" | "outline";

export function Tag({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: TagTone;
  className?: string;
}) {
  const tones: Record<TagTone, string> = {
    accent: "bg-accent-100 text-accent-800",
    neutral: "bg-neutral-200 text-neutral-800",
    outline: "border border-accent text-accent",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-[3px] text-[11px] tracking-[0.02em] ${tones[tone]} ${className ?? ""}`}
    >
      {children}
    </span>
  );
}

type BtnTone = "primary" | "secondary" | "ghost";

const BTN_BASE =
  "inline-flex items-center gap-1.5 text-sm font-extrabold leading-tight transition disabled:cursor-not-allowed disabled:opacity-45";

const BTN_TONES: Record<BtnTone, string> = {
  primary: "bg-accent text-ground px-5 py-3 hover:bg-accent-600 active:bg-accent-700",
  secondary: "border border-divider px-5 py-3 hover:bg-ink/7 active:bg-ink/15",
  ghost: "text-accent px-1 py-1 hover:bg-accent/10 active:bg-accent/20",
};

/** Bouton-lien. Le libellé reste collé au bord gauche, jamais centré. */
export function BtnLink({
  href,
  children,
  tone = "primary",
  className,
}: {
  href: string;
  children: React.ReactNode;
  tone?: BtnTone;
  className?: string;
}) {
  return (
    <Link href={href} className={`${BTN_BASE} ${BTN_TONES[tone]} ${className ?? ""}`}>
      {children}
    </Link>
  );
}

export function Btn({
  children,
  tone = "secondary",
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: BtnTone }) {
  return (
    <button type="button" className={`${BTN_BASE} ${BTN_TONES[tone]} ${className ?? ""}`} {...rest}>
      {children}
    </button>
  );
}

/**
 * Contrôle segmenté : un seul cadre, des cloisons de 1px, l'option active
 * en aplat d'accent. Remplace partout les anciennes pilules de filtres.
 */
export function Seg<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  /** Étiquette en capitales posée devant le contrôle. */
  label?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-2.5 ${className ?? ""}`}>
      {label && <span className="kicker text-neutral-700">{label}</span>}
      <div className="inline-flex border border-divider">
        {options.map((option) => {
          const active = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              aria-pressed={active}
              className={`whitespace-nowrap border-l border-divider px-3 py-[7px] text-[13px] transition first:border-l-0 ${
                active ? "bg-accent text-ground" : "hover:bg-ink/7"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Menu déroulant du système : le même rectangle que `SearchField`, l'apparence
 * native retirée et le chevron redessiné, sans quoi le navigateur impose son
 * propre arrondi. Préféré à `Seg` dès qu'il y a plus de trois choix : six
 * boutons de phase mangeraient toute la barre.
 */
export function SelectField<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  /** Étiquette en capitales posée devant le contrôle. */
  label?: string;
  className?: string;
}) {
  return (
    <label className={`flex items-center gap-2.5 ${className ?? ""}`}>
      {label && <span className="kicker shrink-0 text-neutral-700">{label}</span>}
      <span className="relative inline-flex">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className="min-h-9 w-full appearance-none border border-divider bg-surface py-1.5 pl-2.5 pr-8 text-[13px] outline-none transition hover:border-ink/45 focus-visible:border-accent focus-visible:outline-offset-0"
        >
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 20 20"
          className="pointer-events-none absolute right-2 top-1/2 size-3.5 -translate-y-1/2"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          aria-hidden
        >
          <path d="m4 7 6 6 6-6" />
        </svg>
      </span>
    </label>
  );
}

/** Champ de recherche du système : rectangle sur `surface`, caret accent. */
export function SearchField({
  value,
  onChange,
  placeholder,
  label,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  className?: string;
}) {
  return (
    <label className={`flex items-center gap-2 ${className ?? ""}`}>
      <span className="sr-only">{label}</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-h-9 w-full border border-divider bg-surface px-2.5 py-1.5 text-sm caret-accent outline-none transition placeholder:text-neutral-600 hover:border-ink/45 focus-visible:border-accent focus-visible:outline-offset-0"
      />
    </label>
  );
}

/**
 * Cellule de grille modulaire : un chiffre fort et son étiquette.
 * Les cloisons sont posées par le conteneur, pas par la cellule.
 */
export function StatCell({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="px-5 py-7 sm:px-10">
      <div className="stat-num">{value}</div>
      <div className="kicker mt-1.5 text-neutral-700">{label}</div>
    </div>
  );
}

/** Barre de progression : rail neutre, remplissage accent, angles droits. */
export function Meter({
  percent,
  label,
  className,
}: {
  percent: number;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={`h-2 bg-neutral-300 ${className ?? ""}`}
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className="h-full bg-accent transition-[width] duration-[260ms]"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
