"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { Work } from "@/data/types";

/**
 * La fiche elle-même est chargée à la demande : elle emmène avec elle
 * `cast.generated.json`, soit ~70 ko qui n'ont rien à faire dans le bundle
 * d'une page tant que personne n'a cliqué sur une affiche.
 */
const WorkSheet = dynamic(() => import("@/components/work-sheet"));

const WorkDialogContext = createContext<{ open: (work: Work) => void } | null>(null);

function useWorkDialog() {
  const value = useContext(WorkDialogContext);
  if (!value) throw new Error("WorkTrigger utilisé hors de WorkDialogProvider");
  return value;
}

/**
 * Monté par le layout autour de `main`, comme `AuthProvider` : n'importe quelle
 * affiche et n'importe quel titre peuvent donc ouvrir la fiche d'une œuvre.
 *
 * Rien n'est rendu au chargement — la fenêtre n'existe qu'après un clic, donc
 * aucun risque de divergence entre le HTML du serveur et le premier rendu
 * client, et les pages restent toutes générées statiquement.
 */
export function WorkDialogProvider({ children }: { children: React.ReactNode }) {
  const [work, setWork] = useState<Work | null>(null);
  const open = useCallback((next: Work) => setWork(next), []);
  const close = useCallback(() => setWork(null), []);
  const value = useMemo(() => ({ open }), [open]);

  return (
    <WorkDialogContext.Provider value={value}>
      {children}
      {work && <WorkSheet work={work} onClose={close} />}
    </WorkDialogContext.Provider>
  );
}

/**
 * Déclencheur de la fiche. Sans enfant, il sert de calque transparent posé
 * sur une affiche (`absolute inset-0`) : c'est ce qui évite d'imbriquer un
 * bouton dans un bouton, la case « vu » vivant déjà sur la même affiche. Elle
 * doit alors passer au-dessus (`z-20`) pour garder la priorité au clic.
 */
export function WorkTrigger({
  work,
  className,
  children,
}: {
  work: Work;
  className?: string;
  children?: React.ReactNode;
}) {
  const { open } = useWorkDialog();

  return (
    <button
      type="button"
      onClick={() => open(work)}
      title={`Fiche de ${work.title}`}
      aria-label={children ? undefined : `Fiche de ${work.title}`}
      aria-haspopup="dialog"
      className={`cursor-pointer text-left ${className ?? ""}`}
    >
      {children}
    </button>
  );
}
