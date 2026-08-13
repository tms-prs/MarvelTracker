/**
 * Coordonnées du projet Supabase.
 *
 * Les deux variables sont publiques par conception : la clé anonyme est
 * destinée au navigateur, c'est le Row Level Security de `supabase/schema.sql`
 * qui protège les données, pas le secret de la clé. Ne jamais exposer en
 * revanche la clé `service_role`, qui contourne RLS — ce projet ne l'utilise
 * pas et n'en a pas besoin.
 *
 * Le site doit se construire et s'afficher sans ces variables : tout le
 * contenu (catalogue, héros, visuels TMDB) est statique. Sans elles, seule
 * l'authentification est indisponible, et `isAuthConfigured` vaut faux pour
 * que l'interface le dise au lieu de planter.
 */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isAuthConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
