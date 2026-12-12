
/* Matcha Cuisine — Supabase client configuration */

(function () {
  "use strict";

  const SUPABASE_URL =
    "https://mypafqwlhbemjzqsjyzm.supabase.co";

  // Use your Supabase publishable key here.
  // Never use a secret key or service_role key in browser code.
  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_ZJ93OE2_qjowDiV3sedK2w_E_Q2AObQ";

  if (
    !SUPABASE_PUBLISHABLE_KEY ||
    SUPABASE_PUBLISHABLE_KEY ===
      "sb_publishable_ZJ93OE2_qjowDiV3sedK2w_E_Q2AObQ"
  ) {
    console.error(
      "Matcha Cuisine: Supabase configuration is incomplete."
    );
    return;
  }

  if (
    !window.supabase ||
    typeof window.supabase.createClient !== "function"
  ) {
    console.error(
      "Matcha Cuisine: Supabase library has not loaded."
    );
    return;
  }

  window.MatchaSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  console.log("Matcha Cuisine: Supabase client initialized.");
})();
