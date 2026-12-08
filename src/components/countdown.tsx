"use client";

import { useEffect, useState } from "react";

/**
 * Compte à rebours vers une date de sortie.
 *
 * Le serveur et le premier rendu client n'affichent que des tirets : l'heure
 * courante n'existe pas à la génération statique, et la rendre là ferait
 * diverger le HTML de l'hydratation. Le vrai décompte démarre après le montage.
 *
 * La cible est minuit, heure locale du visiteur, le jour de `releaseDate` :
 * la date du catalogue n'a pas de fuseau, et une heure de sortie précise
 * serait fausse selon le pays.
 */
function useCountdown(releaseDate: string) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (now === null) return null;

  const remaining = Math.max(0, new Date(`${releaseDate}T00:00:00`).getTime() - now);
  const totalSeconds = Math.floor(remaining / 1000);
  return {
    released: remaining === 0,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Quatre cellules murées par des filets de 2px, comme la grille des chiffres clés. */
export function CountdownCells({ releaseDate, label }: { releaseDate: string; label: string }) {
  const time = useCountdown(releaseDate);

  if (time?.released) {
    return (
      <div className="flex items-center px-5 py-7 sm:px-10">
        <p className="display-3">{label} est en salles.</p>
      </div>
    );
  }

  const cells = [
    { value: time ? String(time.days) : "--", unit: "jours" },
    { value: time ? pad(time.hours) : "--", unit: "heures" },
    { value: time ? pad(time.minutes) : "--", unit: "minutes" },
    { value: time ? pad(time.seconds) : "--", unit: "secondes" },
  ];

  return (
    // `role="timer"` sans `aria-live` : un décompte à la seconde ne doit pas
    // être annoncé en continu par un lecteur d'écran.
    <div role="timer" aria-label={`Compte à rebours avant ${label}`} className="grid grid-cols-4">
      {cells.map((cell, index) => (
        <div
          key={cell.unit}
          className={`flex flex-col justify-center px-3 py-7 sm:px-8 ${index < 3 ? "border-r-2 border-divider" : ""}`}
        >
          <div className={`stat-num tabular-nums ${index === 0 ? "text-accent" : ""}`}>{cell.value}</div>
          <div className="kicker mt-1.5 text-neutral-700">{cell.unit}</div>
        </div>
      ))}
    </div>
  );
}

/** Une ligne, pour les barres où la place compte : « 9 j 04 h 12 min 33 s ». */
export function CountdownInline({ releaseDate }: { releaseDate: string }) {
  const time = useCountdown(releaseDate);
  if (!time) return <span className="tabular-nums">— j -- h -- min -- s</span>;
  if (time.released) return <span>En salles</span>;
  return (
    <span className="tabular-nums">
      {time.days} j {pad(time.hours)} h {pad(time.minutes)} min {pad(time.seconds)} s
    </span>
  );
}
