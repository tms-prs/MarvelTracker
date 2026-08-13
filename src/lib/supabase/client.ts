"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isAuthConfigured } from "./config";

/**
 * Client navigateur, en un seul exemplaire pour toute l'application.
 *
 * Deux instances de GoTrue dans la même page se disputeraient le
 * rafraîchissement du jeton et déclencheraient des `onAuthStateChange`
 * contradictoires : d'où le singleton.
 *
 * Rend `null` quand le projet Supabase n'est pas configuré. Chaque appelant
 * doit gérer ce cas — c'est ce qui permet au site de rester consultable sans
 * compte et sans variables d'environnement.
 */
let client: SupabaseClient | null = null;

export function getBrowserClient(): SupabaseClient | null {
  if (!isAuthConfigured) return null;
  client ??= createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return client;
}
