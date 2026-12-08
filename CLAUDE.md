# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Keep this file current

The repository owner expects this file to be updated **in the same turn as the change that makes it
stale** — not later, not on request. After any work that alters something described here, revisit it
before reporting done.

Update when you: add or remove a page, route or top-level directory; change how data flows
(`catalog.ts`, `heroes.ts`, `media.generated.json`, the watch store); change a layout or theming rule
other components must follow; add a script or npm command; or discover a non-obvious gotcha that cost
you time. Skip it for copy edits, styling tweaks inside one component, and data-row additions.

Record the rule and its reason, not a changelog. This file is read cold by someone with no memory of
the session, so drop anything that stopped being true rather than appending a correction.

## Commands

```bash
npm run dev      # dev server, http://localhost:3000
npm run build    # production build (also the only type-check gate — no separate tsc script)
npm run lint     # eslint (flat config, next/core-web-vitals + next/typescript)
npm run data     # regenerate src/data/media.generated.json + cast.generated.json from TMDB
```

No test runner is configured. `npm run build` is what catches type and prerender errors.

**Never run `npm run build` while `npm run dev` is running.** Both write `.next`; the build wins and
the dev server then serves 500s with `Cannot find module './xxx.js'`. Recovery: stop dev, delete
`.next`, restart dev.

`npm run data` needs `TMDB_API_KEY` in `.env.local` (see `.env.example`). It exits 1 with setup
instructions when the key is missing. `.env*` is gitignored.

Accounts need `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the same file, and
`supabase/schema.sql` run once in the project's SQL editor. **Without them the site still builds and
serves every public page** — only sign-in is unavailable, and the dialog says so. Keep it that way:
never make a public page depend on the session.

Google sign-in additionally needs, in the Supabase dashboard: the Google provider enabled with a
client id/secret from a Google Cloud OAuth client, that client's « Authorized redirect URI » set to
`https://<ref>.supabase.co/auth/v1/callback`, and `http://localhost:3000/**` plus the Vercel domain
listed under Authentication → URL Configuration → Redirect URLs. Missing any of it fails at Google or
at the redirect back, not at build time.

Playwright MCP writes screenshots to the repo root and to `.playwright-mcp/`. Delete them when you
are done — only `.playwright-mcp/` is gitignored.

## Architecture

French-language Next.js 15 App Router site (React 19, TypeScript strict, Tailwind v4) that guides
users through the MCU viewing order and tracks what they have watched. All *content* is static and
build-time; the only runtime service is Supabase, and only for accounts and the personal watch list.
The look is the « Modernist » system described below — flat, editorial, light ground, one red accent —
not a comic-book pastiche.

Any poster or title opens the work sheet described below; it is the only overlay besides sign-in.

Pages: `/` (masthead + modular grid), `/ordre` (a single list view — the horizontal rail was removed on the owner's request, do not bring it back),
`/heros` (filterable index), `/heros/[slug]` (per-character page in an inverted palette),
`/profil` (avatar, editable pseudonym, four stats, three poster strips — the only private route).

### Two hand-curated datasets drive everything

`src/data/catalog.ts` (58 films/series) and `src/data/heroes.ts` (37 characters) are the source of
truth. Pages, static params and stats are all derived from them — adding an entry to either file is
usually the whole feature.

- `Work.release` and `Work.chrono` are **manual rank integers**, not computed. Inserting a work means
  renumbering the ones after it in both sequences.
- `Work.essential` drives the "parcours essentiel" mode; `Work.upcoming` excludes a work from every
  progress denominator and disables its watch toggle.
- `Hero.leadIn` / `Hero.appearsIn` hold `Work.id` strings. `getWorks()` **silently drops unknown
  ids** — a typo produces a missing card, not an error.
- `Hero.signature` names the work whose TMDB backdrop illustrates that hero (there are no character
  images in TMDB, so a signature film stands in). It still drives the banner on `/heros/[slug]`.
- `Hero.still` carries the character's own photo: a raw TMDB image path (`"/abc.jpg"`), not a work id,
  so a hero can borrow a frame from any film. All are filled, each unique, each showing that hero
  alone — the point of the field. `Hero.stillPosition` is an `object-position` for the handful whose
  subject is off-centre. `heroStillUrl()` in `src/lib/media.ts` resolves still → signature backdrop →
  `null` (the drawn emblem), and feeds both `HeroCard` and the `/heros/[slug]` banner.
  Picking one is a **visual** job, not a lookup: fetch `/{movie|tv}/{id}/images?include_image_language=null,en,fr`,
  keep the entries with no `iso_639_1` (those carry no burnt-in text), sort by `vote_average`, build a
  contact sheet and look at it. Store the `file_path` — never an index into that list, whose order
  moves between runs.
  Judge the candidate in **both** frames, not in the thumbnail: the card crops 3/4 and the banner
  ~1.3, so the banner keeps far more width and can reveal a co-star the card cut off. Two heroes are
  the known limits of what TMDB offers — Nebula has no solo frame at all (hers keeps War Machine in
  the banner) and Vision's only solo frame is a soft-focus one.

### TMDB media is build-time, not runtime

`npm run data` writes **two** committed files: `src/data/media.generated.json` (imported statically by
`src/lib/media.ts`) and `src/data/cast.generated.json` (imported only by `src/lib/cast.ts`). Together
they hold all 58 works — posters, backdrops, French synopses, runtimes, ratings, and the top 8 billed
cast. Rerun the script after adding a catalog entry, since a missing entry silently degrades to the
fallback instead of erroring.

The split is a bundle-size rule, not tidiness: `media.generated.json` (~38 kB) reaches every page
because `Poster` reads it, while the cast (~65 kB) is only ever read by the work sheet, which is
lazily imported. Import `@/lib/cast` from anywhere else and that 65 kB lands in every page's bundle.

The site must keep working when either file is `{}` — every consumer handles a missing entry (`Poster`
falls back to a flat neutral plate, `HeroCard` and the hero page fall back to the drawn emblem,
synopses and the cast strip are hidden). Do not introduce runtime TMDB fetches.

A series has no usable global `credits` (the cast changes per episode), so `fetchCast` reads the
season's credits when `Work.season` is set and the series' `aggregate_credits` otherwise — the latter
puts the role in `roles[0].character`, not in `character`.

A TV work with a `season` field resolves the series once and then overrides poster and overview from
that season's endpoint, which is how Loki S1 and S2 get distinct artwork from one TMDB id.

`scripts/fetch-tmdb.mjs` reads `catalog.ts` **by regex**, not by importing it, to avoid a TS runtime
in the script. It only matches lines whose trimmed form starts with `{ id:`. Keep every catalog entry
as a single-line object literal or the script will skip it.

### « Avant Doomsday » on `/ordre`

`src/data/doomsday.ts` maps `Work.id` → `{ level, why, disney? }`; the « Avant Doomsday » toolbar button
filters the list to those works and shows the `why` line and level tags on each row. It **replaces**
the Essentiel mode while on (same question, intersecting them is meaningless) but still obeys
Sortie/Chrono ordering and the filter panel, and the progress meter then counts that list. The
`disney` flag comes from a secondary source (9to5Marvel's article), not from Disney+ itself — recheck
it if Disney publishes a precise list. Keys are not validated: a typo drops the row silently. Keep the
`why` lines spoiler-free (same rule as hero copy). Once Doomsday is out, retire the button and file
rather than leaving a « before » guide for a film that has released.

The same film drives a **countdown** (`src/components/countdown.tsx`): `CountdownCells` is the band on the
home page under the opening block, `CountdownInline` the one-liner in the `/ordre` Doomsday strip. Both
read `Work.releaseDate` of `DOOMSDAY_ID` and aim at local midnight of that day (the catalog date has no
timezone). They render dashes until mounted — the current time does not exist at static generation, and
rendering it would break hydration. The home band's « Que regarder avant ? » links to
`/ordre?avant=doomsday`, which `OrderExplorer` reads in an effect on mount, **not** via `useSearchParams`:
that would need a Suspense boundary and deopt `/ordre` from static. After release the cells switch to
« est en salles » by themselves; delete the band then.

### Accounts

Supabase Auth (e-mail + password, or Google) holds the accounts; `supabase/schema.sql` is the whole backend and
is meant to be pasted into the project's SQL editor — it is idempotent, so re-run the whole file
after any change to it. Three tables, all under RLS: `profiles` (the unique pseudonym, created by an
`on auth.users` trigger from the signUp metadata), `watched` and `watchlist` (both `user_id` +
`work_id`). **RLS is the actual privacy guarantee**, not the client code — the anon key ships to the
browser by design. Never add the `service_role` key to this project.

`work_id` has no foreign key on purpose: the catalog lives in `src/data/catalog.ts`, so adding a work
never needs a migration.

**Google accounts arrive without a pseudonym** — the OAuth screen asks for nothing — so
`handle_new_user` invents one from the Google display name or the e-mail's local part, strips it to
the CHECK's character set and suffixes it until free. It then copies the result back into
`auth.users.raw_user_meta_data`, because the session reads the display name from the metadata and a
Google account would otherwise show as « Compte » everywhere. Do not weaken that copy: the profile row
alone is not enough. GoTrue mints the first token before the trigger's write lands, so `AuthProvider`
also asks for one fresh token (once) when a session arrives with no `username` in its metadata.

`src/app/auth/callback/route.ts` is the OAuth return: it exchanges the one-time `code` for a session
server-side, so the cookies the middleware later refreshes are set by the server. It is the only route
handler in the project — it renders nothing, so static generation is untouched. Its `?next=` is
filtered to internal paths; keep that filter or the route becomes an open redirect. On any failure it
sends the user to `/?connexion=echec`, which `AuthProvider` turns into an open dialog carrying an
error, the same way `connexion=requise` opens an empty one.

Display name and avatar live in the account's **user metadata**, not in `profiles`: they come back
with the session, so showing them costs no query. `profiles` exists solely to enforce pseudonym
uniqueness — which makes renaming a **two-write operation**, `profiles` first and metadata second
(`renameAccount`). That order is the point: only the table can refuse a taken name, and letting the
metadata win would leave the screen claiming a pseudonym the base never granted. Map PostgREST
`23505` to « déjà pris » rather than pre-checking with `username_available`, which two simultaneous
renames would both pass. The avatar is a hero slug (`avatar_hero`) — no file is hosted anywhere, and adding photo
upload later means Supabase Storage, not a schema change.

Auth runs entirely in the browser (`src/components/auth-provider.tsx` over
`src/lib/supabase/client.ts`), which is what keeps every content page statically generated — reading
cookies in the root layout would turn the whole site dynamic. The visible cost is that « Ma liste »
appears just after hydration rather than in the initial HTML. Gate on `useAuth().ready` before
rendering anything that would flip.

The private route is closed server-side in `src/middleware.ts`, which also refreshes the access token
on every navigation (it expires hourly; without the refresh the list empties itself). It redirects to
`/?connexion=requise`, which the provider turns into an open sign-in dialog.

The middleware only runs **on a request**, so it cannot react to a session ending while the user is
already standing on a private page — signing out from `/profil` left the page rendered and empty
until the next load. `AuthProvider` therefore leaves the route itself whenever the session drops,
using `router.replace("/")` so Back cannot return to the dead page. Both sides ask the same
`isPrivatePath()` in `src/lib/routes.ts` — add a private route there, never in one of them alone.

`AuthDialog` is mounted by the layout *beside* `AuthProvider`, not inside it — it consumes `useAuth`,
so importing it from the provider would create a module cycle.

Password and pseudonym rules live in `src/lib/auth-rules.ts` for the form's sake only. The rules that
bind are the `profiles_username_format` CHECK plus the unique index, and the project's own
« Password Requirements » settings. Change one, change the other.

### Watch state — two stores, deliberately separate

Two module-level external stores, same shape, both consumed through `useSyncExternalStore`:

| Module | Hook | Table | Question it answers |
| --- | --- | --- | --- |
| `src/lib/watched.ts` | `useWatched()` | `watched` | have I already seen it? |
| `src/lib/watchlist.ts` | `useWatchlist()` | `watchlist` | do I want to watch it later? |

Do not conflate them — an earlier version called the *watched* store "watchlist", which is exactly the
trap this split exists to remove. A work may sit in both tables; `/profil` ranks it as seen first, so
un-ticking it returns it to the Watchlist instead of losing the bookmark.

`AuthProvider` calls both `setUser()` functions on every auth change, which reloads or empties them.
Writes are optimistic and a failure triggers a full reload rather than a rollback, so the screen can
never drift from the table.

Nothing is stored in `localStorage` any more — the pre-account key is deleted on first load and was
deliberately not migrated. A signed-out visitor therefore sees every box unchecked, and clicking one
opens the sign-in dialog instead of toggling (`WatchToggle`, and the same guard in `HeroProgress`,
`OrderExplorer` and `ProfileCta`). Keep new watch actions behind that guard.

The Watchlist bookmark is reachable **only from `/profil`**, on the "À voir" and "Watchlist" strips —
a deliberate scope limit, not an oversight. Widening it means adding the guard everywhere the toggle
would appear.

`getServerSnapshot()` returns an empty map and `getServerReady()` returns false on purpose. Components
must gate rendered counts and checked states on the hook's `ready` flag, otherwise server HTML and
first client render disagree and React throws a hydration mismatch.

### The work sheet — one dialog, three entry points

Clicking a poster or a title opens `WorkSheet`: name, poster, release date, runtime (or episode
count), TMDB rating, synopsis and billed cast. Entry points are the home poster grid (`WorkCard`), the
`/profil` strips (`WorkStrip`), and the whole row in the `/ordre` list. Adding one means rendering a `WorkTrigger`, nothing else.

- `WorkDialogProvider` (`work-dialog.tsx`) is mounted by the layout around `main` and holds the open
  work. It renders nothing until a click, so pages stay static and there is no hydration risk.
- The panel lives in a separate module (`work-sheet.tsx`) loaded with `next/dynamic`, because it drags
  `cast.generated.json` with it. Never import `work-sheet` directly.
- `WorkTrigger` with no children is a transparent `absolute inset-0` layer over a poster. That shape
  exists because the poster already carries the watch (and watchlist) buttons: a wrapping button would
  nest buttons. Those buttons must therefore sit at `z-20` above the trigger's `z-10`, and any
  non-interactive badge over the poster needs `pointer-events-none` or it swallows the click.
- The sheet carries **no watch toggle on purpose**: inside the red glass the accent is the system's
  yellow, which would read as the watchlist bookmark. The toggle stays on the card behind it.
- Because the sheet now shows the synopsis, the `/ordre` list row no longer has its own « Synopsis »
  disclosure — the row itself opens the sheet. Do not add the disclosure back.

### Design system: « Modernist »

The whole site implements the design system in `Marvel Universe Website Mockups/` (its `readme.md` is
the written spec, `styles.css` the token sheet, `Marvel Universe Index.dc.html` the reference page).
That folder is reference material only: it is never imported, never built, and is excluded from
eslint. Read it before changing anything visual.

The non-negotiables, all enforced in `src/app/globals.css`:

- Light ground `#f3f2f2`, ink `#201e1d`, **one** accent `#ec3013` used sparingly. Both roles carry a
  100–900 ramp; tinted fills come from 100–300, text on those fills from 700–900.
  The single exception is `--bookmark` (`#ffc244`, exposed as `bg-bookmark`), which colours the
  watchlist toggle and **nothing else** — the red already means "seen", so a work sitting in both
  states needed a second colour to stay readable on one poster. It always takes ink on top, never
  ground: white on that yellow fails contrast. Do not spend it on anything but that toggle.
  The other exception is the Google « G » in `auth-dialog.tsx`, whose four brand colours may not be
  altered by their terms of use. It is a third-party mark, not a site colour — do not derive anything
  from it.
- The work sheet is the site's **only translucent surface** (`@utility work-glass`), a red veil over
  the film's own backdrop. It rethemes its subtree exactly like `hero-invert` — same trick, same
  reason — with two traps: `--ground` stays an *opaque* dark red because it is the ink on accent fills
  (`text-ground`), the translucency being painted by `background`; and `--accent` becomes the system's
  yellow, since red on red is invisible. Do not open a third glass surface.
- **Zero corner radius anywhere.** The `--radius-*` scale is 0 so a stray `rounded-md` is harmless,
  but never write one, and never use `rounded-full`.
- Sections are separated by **2px** rules (`border-divider`), never by whitespace or hairlines.
- Everything is **flush left**, including button labels and hero copy. Nothing is centered — the one
  sanctioned exception is the `/profil` banner, where the avatar and pseudonym are centred on the
  owner's explicit instruction. Do not treat it as a precedent.
- Archivo only (`--font-archivo`, loaded in `layout.tsx`), 800 for headings, 400 for body.
- Every content photograph goes through `print-bw` (grayscale). Interactive cards use
  `print-bw-hover` + `group-hover:filter-none` so colour returns on hover — the one deliberate
  departure from the mockup, which is grayscale throughout. The `/profil` avatar is the single
  photograph exempt from the filter, on the owner's instruction: it is an identity, not content.
  The work sheet's poster and cast portraits are exempt too, on the same instruction — inside the
  sheet they *are* the subject, not decor. Its backdrop stays `print-bw`: that one is decor, and it is
  the only image the red veil actually tints (the sheet's other images sit above the veil, so
  greyscaling them made them read as grey holes rather than duotone).

Type comes from the display utilities (`masthead`, `display-1/2/3`, `stat-num`, `kicker`), not from
hand-rolled `clamp()`. Their **caps sit below the mockup's on purpose**: the mockup was composed at
1440 CSS px, but a 1920 panel at Windows' default 125% scaling gives a ~1536 viewport, where the
original 118px masthead / 76px `display-1` read as zoomed and pushed the opening block past the fold.
Do not "restore" the mockup numbers without checking a 1536×864 viewport.

Photographs are `object-cover` inside blocks whose height stays near the source's 16/9, otherwise the
image is scaled up and loses its sides. If you change one of those heights, check that the subject
survives the crop.

When a block's aspect ratio is *narrower* than the source's, `sizes` must declare the width the image
is actually painted at, not the box width — `object-cover` overflows the sides, and Next's loader
picks its srcset entry from `sizes` alone, so a box-width `sizes` fetches a too-small file and the
image looks blurry. `HeroCard` is the case in point: a 16/9 backdrop in a 3/4 frame is drawn at
~2.37× the card width, hence its `vw`-based `sizes` and its `w1280` source.

Motion comes from `animate-rise` (460ms) and `animate-wipe` (700ms), both on the system's
`cubic-bezier(.16,1,.3,1)`.

Shared primitives live in `src/components/ui.tsx` (`Kicker`, `SectionHead`, `Tag`, `Btn`/`BtnLink`,
`Seg`, `SelectField`, `SearchField`, `StatCell`, `Meter`, `Rule`) and `src/components/page-header.tsx`. None of them
use hooks, so they work in server and client components alike. Build with these rather than inventing
a parallel set — but keep that constraint: `ModeSwitch` in `order-explorer.tsx` duplicates `Seg`'s
markup precisely because its hover tooltip needs state, which `Seg` may not have. Choose `Seg` up to
three options and `SelectField` beyond (the six phases on `/ordre`): a fourth segment starts pushing
the toolbar onto a second row.

### Layout: full-bleed by default

`main` has **no max-width and no padding**. Sections are edge-to-edge and carry the system's own
gutter (`px-5 sm:px-10`); modular grids draw their cell walls with `border-r-2` / `border-b-2`.
`<Container>` (`src/components/container.tsx`) is for the few blocks that need a reading width —
`narrow` / `default` / `wide`, plus `flush` which only applies the gutter. Do not add a max-width
back onto `main`, and do not fake full-bleed with negative margins.

`--header-h` (globals.css) is the nav bar's height, applied as its `min-h`. A sticky toolbar anchors
to it with `md:sticky md:top-[var(--header-h)]` — never hard-code the offset, and never make one
sticky below `md`: on a phone an open panel would eat half the screen while scrolling. `/ordre` is
the reference implementation.

**Page chrome is the enemy on this site.** `/ordre` used to stack four blocks — title + lead, a
second paragraph + progress + two buttons, then six controls in a row — about 350px before the first
film. The rule now: one primary control visible, everything secondary behind a labelled toggle
carrying a count of what is active, and the progress compressed to one line. Prefer that shape over
adding another band.

### Theming, and how a hero page inverts it

Tailwind v4 — no `tailwind.config`. Everything is in `src/app/globals.css` under `@theme inline` /
`@utility`.

The mapping is deliberately indirect: raw variables (`--ground`, `--surface`, `--ink`, `--muted`,
`--divider`, `--accent`, the two ramps) are exposed as `@theme inline` colours, so `bg-surface`
compiles to `background: var(--surface)`. **Redefining a raw variable on any wrapper retheres its
whole subtree** with no extra CSS.

That is exactly how the hero pages work: `heros/[slug]/page.tsx` sets `--hero-from` / `--hero-to` /
`--hero-accent` inline and adds the `hero-invert` utility, which rewrites the ground, the ink, the
divider and both ramps for a dark ground. `WorkCard`, `Tag`, `Meter`, `Poster` and the buttons follow
automatically. Adding a hero requires no CSS.

`HeroCard` duplicates the ground formula in JS (`heroGround`) to animate its opening overlay — if you
retune `hero-invert`, retune that function in the same turn or the transition will flash.

The `/profil` banner borrows the same `Hero.theme` as a gradient, falling back to flat `bg-accent`
when the account has no avatar. It does **not** use the raw stops: `src/lib/banner-theme.ts` darkens
each one only as far as it must to clear 6:1 against the light text (`readable()`), because the themes
run from `#1a1a1f` to `#e5e7eb` and a single blend ratio either fails the pale ones or flattens every
other. It runs at build time — `profil/page.tsx` is a server component and ships two hex strings
per hero inside `AvatarChoice`. Adding a hero needs nothing here; retuning a theme needs nothing either.

### Transitions

Clicking a `HeroCard` grows an accent-topped plate from the card's rect to full screen in the target
page's ground colour, then navigates 430ms later (`src/components/hero-card.tsx`). It bails out on
modified clicks and when `prefers-reduced-motion` is set, both of which fall back to a plain link.

### Illustrations are hand-drawn SVG, not images

`src/components/illustrations/emblem.tsx` holds the per-hero glyphs; they draw in `currentColor` so
they inherit whatever palette surrounds them. `src/data/emblems.ts` maps a hero slug to a glyph id
and falls back to `star` for unmapped slugs.

This layer is the no-TMDB safety net: emblems stand in for missing hero artwork, and `Poster` falls
back to a flat neutral plate carrying the type and the year. The previous comic-book decor set
(halftone, bursts, speed lines) was deleted with the redesign — Modernist decorates nothing, so do
not reintroduce texture.

### Server vs client split

Pages are server components, and all of them are statically generated — keep it that way. `"use
client"` is limited to `auth-provider`, `auth-dialog`, `avatar-picker`, `profile-banner`, `profile`,
`work-strip`, `site-header`, `footer-nav`, `profile-cta`, `order-explorer`, `watch-toggle`,
`hero-progress`, `hero-index`, `hero-card`, `countdown`, `work-dialog` and `work-sheet` — session, watch state,
filters, the opening transition, or the work sheet. Keep new work in server components unless it needs
one of those.

`profil/page.tsx` builds `AVATAR_CHOICES` (slug, name, image URL) server-side for the same reason
`heros/page.tsx` slims its list: a client component must never import `@/data/heroes`.

`src/middleware.ts` and `src/app/auth/callback/route.ts` are the only server-side code that runs per
request, and the callback only on the OAuth return. Adding session reads anywhere else (a layout, a
page) would deopt static generation across the site.

`hero-index` is fed a **slimmed** list from `heros/page.tsx` (`IndexHero` / `HeroCardData`) instead of
importing `src/data/heroes.ts`, which would ship every hero story to the browser. `hero-card` takes
the same slim shape and receives its category label as a prop for the same reason — do not import
`@/data/heroes` from a client component. A new `Hero` field the card needs must be added to
`HeroCardData` **and** copied in `INDEX_HEROES`, otherwise it silently arrives undefined.

Route params are Promises in Next 15: `const { slug } = await params`.

## Conventions

- All user-facing copy is French, including comments in the data files. Match the existing tone.
- Hero stories are 3 paragraphs; taglines are one short line — the layouts assume this.
- **Hero copy is spoiler-free**, on purpose: the site is a guide for people who have not seen the
  films yet. `story`, `tagline` and `powers` stay on premise, origin and temperament — no deaths, no
  endings, no third-act reveals, no "in film X he discovers that…". Origins are fair game when the
  film states them in its first act. `Hero.still` follows the same rule, which is why the card and
  the `/heros/[slug]` banner both use it rather than the `signature` backdrop — those are the films'
  own promotional stills and several of them spoil outright.
