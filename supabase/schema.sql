-- Schéma Supabase de Marvel Tracker.
--
-- À exécuter une fois, tel quel, dans l'éditeur SQL du projet Supabase
-- (Dashboard → SQL Editor → New query → coller → Run). Le script est
-- idempotent : le relancer ne casse rien.
--
-- Il crée deux tables et rien d'autre. Les comptes eux-mêmes vivent dans
-- `auth.users`, géré par Supabase : c'est lui qui hache les mots de passe et
-- signe les sessions, ce code n'y touche jamais.

-- ── Profils ───────────────────────────────────────────────────────────
-- Le pseudonyme public. Séparé de `auth.users` parce qu'une contrainte
-- d'unicité sur une table du schéma `auth` n'est pas de notre ressort.
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null,
  created_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[A-Za-z0-9_-]{3,24}$')
);

-- Unicité insensible à la casse : « Thomas » et « thomas » sont le même pseudo.
create unique index if not exists profiles_username_lower_key
  on public.profiles (lower(username));

alter table public.profiles enable row level security;

-- Chacun ne voit et ne modifie que sa propre ligne. Aucune politique
-- d'insertion : seul le trigger ci-dessous écrit, en security definer.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- ── Œuvres vues ───────────────────────────────────────────────────────
-- Une ligne par (utilisateur, œuvre). `work_id` reste un texte libre : la
-- source de vérité du catalogue est `src/data/catalog.ts`, pas la base, donc
-- aucune clé étrangère ici — ajouter une œuvre au catalogue ne demande
-- aucune migration.
create table if not exists public.watched (
  user_id uuid not null references auth.users on delete cascade,
  work_id text not null,
  watched_at timestamptz not null default now(),
  primary key (user_id, work_id)
);

create index if not exists watched_user_idx on public.watched (user_id);

alter table public.watched enable row level security;

-- La liste est privée : ces quatre politiques sont ce qui garantit qu'un
-- utilisateur ne peut ni lire ni toucher la progression d'un autre, même en
-- appelant l'API directement avec la clé anonyme.
drop policy if exists "watched_select_own" on public.watched;
create policy "watched_select_own" on public.watched
  for select using (auth.uid() = user_id);

drop policy if exists "watched_insert_own" on public.watched;
create policy "watched_insert_own" on public.watched
  for insert with check (auth.uid() = user_id);

drop policy if exists "watched_update_own" on public.watched;
create policy "watched_update_own" on public.watched
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "watched_delete_own" on public.watched;
create policy "watched_delete_own" on public.watched
  for delete using (auth.uid() = user_id);

-- ── Watchlist ─────────────────────────────────────────────────────────
-- « À regarder plus tard », distinct de `watched` qui dit ce qui est déjà vu.
-- Une œuvre peut être dans les deux : la page Profil considère qu'être vue
-- l'emporte, ce qui rend le décochage réversible sans perdre la mise de côté.
create table if not exists public.watchlist (
  user_id uuid not null references auth.users on delete cascade,
  work_id text not null,
  added_at timestamptz not null default now(),
  primary key (user_id, work_id)
);

create index if not exists watchlist_user_idx on public.watchlist (user_id);

alter table public.watchlist enable row level security;

drop policy if exists "watchlist_select_own" on public.watchlist;
create policy "watchlist_select_own" on public.watchlist
  for select using (auth.uid() = user_id);

drop policy if exists "watchlist_insert_own" on public.watchlist;
create policy "watchlist_insert_own" on public.watchlist
  for insert with check (auth.uid() = user_id);

drop policy if exists "watchlist_delete_own" on public.watchlist;
create policy "watchlist_delete_own" on public.watchlist
  for delete using (auth.uid() = user_id);

-- Note : l'avatar ne demande aucune colonne. Le slug du héros choisi vit dans
-- les métadonnées du compte (`auth.updateUser`), au même endroit que le
-- pseudonyme d'affichage — donc aucune requête supplémentaire pour l'afficher.

-- ── Création du profil à l'inscription ────────────────────────────────
-- Le pseudonyme arrive dans les métadonnées du signUp. Si le trigger échoue
-- (pseudo déjà pris, format invalide), toute la transaction est annulée :
-- pas de compte orphelin sans profil.
--
-- Une inscription Google, elle, n'en fournit aucun : le formulaire OAuth ne
-- demande rien. Le trigger en fabrique donc un à partir du nom Google ou de
-- l'adresse, nettoyé au format autorisé et suffixé jusqu'à être libre. Sans
-- cela la contrainte `not null` annulerait la création du compte et la
-- connexion Google échouerait avec « Database error saving new user ».
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  chosen text := nullif(trim(new.raw_user_meta_data->>'username'), '');
  base text;
  suffix int := 0;
begin
  if chosen is null then
    base := lower(regexp_replace(
      coalesce(
        nullif(new.raw_user_meta_data->>'name', ''),
        nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
        'membre'
      ),
      '[^A-Za-z0-9_-]', '', 'g'
    ));
    -- Garde de la marge pour le suffixe : le format impose 3 à 24 caractères.
    base := left(base, 18);
    if length(base) < 3 then
      base := 'membre';
    end if;

    chosen := base;
    while exists (
      select 1 from public.profiles where lower(username) = chosen
    ) loop
      suffix := suffix + 1;
      chosen := base || suffix::text;
    end loop;
  end if;

  insert into public.profiles (id, username) values (new.id, chosen);

  -- Le pseudonyme doit aussi vivre dans les métadonnées du compte : c'est là
  -- que la session le lit, sans requête. Sans cette recopie, un compte Google
  -- s'afficherait « Compte » partout.
  if new.raw_user_meta_data->>'username' is distinct from chosen then
    update auth.users
       set raw_user_meta_data =
             coalesce(raw_user_meta_data, '{}'::jsonb)
             || jsonb_build_object('username', chosen)
     where id = new.id;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Disponibilité d'un pseudonyme ─────────────────────────────────────
-- Interrogeable avant l'inscription pour afficher « déjà pris » dans le
-- formulaire plutôt qu'une erreur de base. Ne renvoie qu'un booléen, jamais
-- le contenu de la table.
create or replace function public.username_available(candidate text)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select not exists (
    select 1 from public.profiles where lower(username) = lower(trim(candidate))
  );
$$;

grant execute on function public.username_available(text) to anon, authenticated;
