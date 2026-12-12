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
"PASTE_YOUR_PUBLISHABLE_KEY_HERE"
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

  // Read-only connection test for the existing menu_items table.
  window.MatchaSupabase
    .from("menu_items")
    .select("id", { count: "exact", head: true })
    .then(function ({ error, count }) {
      if (error) {
        console.error(
          "Matcha Cuisine: Supabase connection test failed.",
          error.message
        );
        return;
      }

      console.log(
        "Matcha Cuisine: Supabase connection test succeeded.",
        "Active menu item count:",
        count
      );
    });
})();
