import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** When the env vars are missing the app runs in local demo mode. */
export const isConfigured = Boolean(url && anonKey);

export const supabase = isConfigured ? createClient(url!, anonKey!) : null;
