import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

export const SUPABASE_URL = "https://zhmvcwtvdhdurkygysrd.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_mnFb-L1fw4UX9VY9m59wKA_EttNtp0j";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);
