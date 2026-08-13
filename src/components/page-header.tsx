import { Kicker } from "@/components/ui";

/**
 * En-tête de page : surtitre accent, titre display aligné à gauche, chapeau.
 * Fermé par le filet fort de 2px qui ouvre la section suivante.
 */
export function PageHeader({
  overline,
  title,
  lead,
  children,
}: {
  overline: string;
  title: string;
  lead?: string;
  /** Bloc aligné à droite du titre (progression, action). */
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-8 border-b-2 border-divider px-5 pb-6 pt-12 sm:px-10">
      <div className="min-w-0">
        <Kicker className="mb-3.5">{overline}</Kicker>
        <h1 className="display-2 animate-rise text-balance">{title}</h1>
        {lead && (
          <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-neutral-700 text-pretty">
            {lead}
          </p>
        )}
      </div>
      {children}
    </header>
  );
}
