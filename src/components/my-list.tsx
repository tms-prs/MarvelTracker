"use client";

import { useMemo, useState } from "react";
import { Poster } from "@/components/poster";
import { WatchToggle } from "@/components/watch-toggle";
import { Btn, Kicker, Meter, StatCell } from "@/components/ui";
import { useWatchlist } from "@/hooks/use-watchlist";
import { PHASES, RELEASED_WORKS, WORKS } from "@/data/catalog";
import { getMedia } from "@/lib/media";
import type { Work } from "@/data/types";

export function MyList() {
  const { watched, isWatched, ready, error, reset, countIn } = useWatchlist();
  const [confirming, setConfirming] = useState(false);

  const remaining = useMemo(
    () => RELEASED_WORKS.filter((work) => !(work.id in watched)),
    [watched],
  );

  const seenWorks = useMemo(
    () =>
      RELEASED_WORKS.filter((work) => work.id in watched).sort(
        (a, b) => (watched[b.id] ?? 0) - (watched[a.id] ?? 0),
      ),
    [watched],
  );

  const total = RELEASED_WORKS.length;
  const seen = ready ? seenWorks.length : 0;
  const percent = total ? Math.round((seen / total) * 100) : 0;
  const nextUp = remaining.slice().sort((a, b) => a.release - b.release).slice(0, 4);

  const minutesWatched = useMemo(
    () =>
      seenWorks.reduce((minutes, work) => {
        // 45 min par épisode et 2 h par film quand TMDB n'a pas fourni la durée.
        if (work.kind === "serie") return minutes + (work.episodes ?? 0) * 45;
        return minutes + (getMedia(work.id)?.runtime ?? 120);
      }, 0),
    [seenWorks],
  );

  if (!ready) {
    return (
      <p className="px-5 py-16 text-sm text-neutral-700 sm:px-10">Chargement de votre liste…</p>
    );
  }

  return (
    <div className="flex flex-col">
      {error && (
        <p
          role="alert"
          className="border-b-2 border-divider bg-accent-100 px-5 py-3 text-sm text-accent-800 sm:px-10"
        >
          {error} Vérifiez votre connexion, puis rechargez la page.
        </p>
      )}

      {/* ── Chiffres ─────────────────────────────────────────────── */}
      <section className="grid grid-cols-2 border-b-2 border-divider sm:grid-cols-4">
        {[
          { value: `${seen} / ${total}`, label: "œuvres vues" },
          { value: `${percent} %`, label: "de l'univers couvert" },
          { value: `${Math.round(minutesWatched / 60)} h`, label: "de visionnage cumulé" },
          { value: remaining.length, label: "restent à voir" },
        ].map((stat, index) => (
          <div
            key={stat.label}
            className={`border-divider ${index < 2 ? "border-b-2 sm:border-b-0" : ""} ${
              index % 2 === 0 ? "border-r-2" : "sm:border-r-2 sm:last:border-r-0"
            }`}
          >
            <StatCell value={stat.value} label={stat.label} />
          </div>
        ))}
      </section>

      {/* ── Progression par phase ────────────────────────────────── */}
      <section className="border-b-2 border-divider px-5 py-12 sm:px-10">
        <Kicker tone="ink" className="mb-6">
          Progression par phase
        </Kicker>
        <ul className="flex flex-col">
          {PHASES.map((phase) => {
            const ids = WORKS.filter((work) => work.phase === phase.id && !work.upcoming).map(
              (work) => work.id,
            );
            const done = countIn(ids);
            const ratio = ids.length ? Math.round((done / ids.length) * 100) : 0;
            return (
              <li
                key={phase.id}
                className="flex items-center gap-5 border-b border-hairline py-3 last:border-b-0"
              >
                <span className="kicker w-20 shrink-0">{phase.label}</span>
                <Meter percent={ratio} label={`Progression ${phase.label}`} className="flex-1" />
                <span className="w-16 shrink-0 text-right text-xs tabular-nums text-neutral-700">
                  {done}/{ids.length}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── À voir ensuite ───────────────────────────────────────── */}
      {nextUp.length > 0 && (
        <section className="border-b-2 border-divider px-5 py-12 sm:px-10">
          <Kicker className="mb-3">La suite</Kicker>
          <h2 className="display-3">À voir ensuite</h2>
          <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-neutral-700">
            Les prochaines étapes dans l&apos;ordre de sortie, d&apos;après ce que vous avez déjà
            coché.
          </p>
          <div className="mt-9 grid grid-cols-2 gap-7 sm:grid-cols-4">
            {nextUp.map((work) => (
              <NextCard key={work.id} work={work} />
            ))}
          </div>
        </section>
      )}

      {/* ── Déjà vu ──────────────────────────────────────────────── */}
      <section className="border-b-2 border-divider px-5 py-12 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="display-3">Déjà vu ({seenWorks.length})</h2>
          {seenWorks.length > 0 &&
            (confirming ? (
              <span className="flex items-center gap-3 text-xs">
                <span className="text-neutral-700">Effacer toute la progression ?</span>
                <Btn
                  tone="primary"
                  className="px-3 py-1.5 text-xs"
                  onClick={() => {
                    reset();
                    setConfirming(false);
                  }}
                >
                  Confirmer
                </Btn>
                <Btn tone="secondary" className="px-3 py-1.5 text-xs" onClick={() => setConfirming(false)}>
                  Annuler
                </Btn>
              </span>
            ) : (
              <Btn tone="ghost" onClick={() => setConfirming(true)}>
                Réinitialiser
              </Btn>
            ))}
        </div>

        {seenWorks.length === 0 ? (
          <p className="mt-6 text-sm text-neutral-700">
            Rien de coché pour l&apos;instant. Rendez-vous sur l&apos;ordre de visionnage pour
            commencer.
          </p>
        ) : (
          <ul className="mt-6 flex flex-wrap gap-2">
            {seenWorks.map((work) => (
              <li key={work.id}>
                <span className="flex items-center gap-2 bg-accent-100 py-1 pl-3 pr-1 text-sm text-accent-800">
                  {work.title}
                  <WatchToggle id={work.id} title={work.title} variant="icon" />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ── Pas encore vu ────────────────────────────────────────── */}
      <section className="px-5 py-12 sm:px-10">
        <h2 className="display-3">Pas encore vu ({remaining.length})</h2>
        {remaining.length === 0 ? (
          <p className="mt-6 bg-accent px-5 py-8 text-sm text-ground">
            Tout est vu. Sérieusement, tout. Il ne reste plus qu&apos;à attendre la prochaine phase.
          </p>
        ) : (
          <ul className="mt-6 flex flex-wrap gap-2">
            {remaining.map((work) => (
              <li key={work.id}>
                <span className="flex items-center gap-2 border border-divider py-1 pl-3 pr-1 text-sm text-neutral-800">
                  {work.title}
                  <WatchToggle id={work.id} title={work.title} variant="icon" />
                </span>
              </li>
            ))}
          </ul>
        )}

        {isWatched("endgame") && (
          <p className="mt-10 text-xs text-neutral-700">
            « Je t&apos;aime 3000 » — vous avez vu Endgame, le plus dur est derrière vous.
          </p>
        )}
      </section>
    </div>
  );
}

function NextCard({ work }: { work: Work }) {
  return (
    <article className="group flex flex-col gap-3">
      <div className="relative aspect-2/3 border-2 border-transparent bg-surface transition group-hover:border-accent">
        <div className="print-bw-hover absolute inset-0 group-hover:filter-none">
          <Poster work={work} sizes="(max-width: 640px) 45vw, 220px" />
        </div>
        <span className="absolute right-1.5 top-1.5">
          <WatchToggle id={work.id} title={work.title} variant="icon" />
        </span>
      </div>
      <h3 className="text-[15px] font-extrabold leading-[1.15] tracking-[-0.015em]">
        {work.title}
      </h3>
    </article>
  );
}
