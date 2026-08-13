/**
 * Largeur de lecture commune à toutes les pages.
 * Le `main` est volontairement pleine largeur : chaque section décide
 * elle-même si elle est contenue (ce composant) ou si elle déborde
 * jusqu'aux bords de l'écran.
 *
 * `flush` ne contraint pas la largeur : il ne pose que la gouttière de
 * 40px du système. C'est la taille des grilles modulaires et des barres
 * de filtres, qui doivent tenir toute la largeur de l'écran.
 */
export function Container({
  children,
  className,
  size = "default",
}: {
  children: React.ReactNode;
  className?: string;
  size?: "default" | "wide" | "narrow" | "flush";
}) {
  const width =
    size === "flush"
      ? ""
      : size === "wide"
        ? "max-w-[1600px]"
        : size === "narrow"
          ? "max-w-3xl"
          : "max-w-[1320px]";

  return (
    <div className={`mx-auto w-full px-5 sm:px-10 ${width} ${className ?? ""}`}>{children}</div>
  );
}
