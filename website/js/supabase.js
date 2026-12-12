
/* Matcha Cuisine — Supabase client configuration */

(function () {
  "use strict";

  const SUPABASE_URL = "https://mypafqwlhbemjzqsjyzm.supabase.co";

  // Replace this placeholder with your Supabase publishable key.
  // Never put a secret or service_role key in browser code.
  const SUPABASE_PUBLISHABLE_KEY = "PASTE_YOUR_PUBLISHABLE_KEY_HERE";

  if (
    !SUPABASE_URL ||
    SUPABASE_PUBLISHABLE_KEY === "PASTE_YOUR_PUBLISHABLE_KEY_HERE"
  ) {
    console.error("Matcha Cuisine: Supabase configuration is incomplete.");
    return;
  }

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.error("Matcha Cuisine: Supabase library has not loaded.");
    return;
  }

  window.MatchaSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );
})();
