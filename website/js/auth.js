
/* Matcha Cuisine — Supabase Discord authentication helper */

(function () {
  "use strict";

  const CALLBACK_PATH = "/auth/callback/";

  function getClient() {
    const client = window.MatchaSupabase;

    if (
      !client ||
      !client.auth ||
      typeof client.auth.signInWithOAuth !== "function"
    ) {
      throw new Error(
        "The Matcha Cuisine Supabase client is not ready."
      );
    }

    return client;
  }

  async function signInWithDiscord() {
    try {
      const supabase = getClient();

      const redirectTo =
        window.location.origin + CALLBACK_PATH;

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "discord",
        options: {
          redirectTo: redirectTo
        }
      });

      if (error) {
        throw error;
      }

      return { success: true, data: data };
    } catch (error) {
      console.error(
        "Matcha Cuisine Discord sign-in failed:",
        error.message
      );

      return {
        success: false,
        error: error.message || "Unable to start Discord sign-in."
      };
    }
  }

  async function signOut() {
    try {
      const supabase = getClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      return { success: true };
    } catch (error) {
      console.error(
        "Matcha Cuisine sign-out failed:",
        error.message
      );

      return {
        success: false,
        error: error.message || "Unable to sign out."
      };
    }
  }

  async function getSession() {
    try {
      const supabase = getClient();
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        throw error;
      }

      return {
        success: true,
        session: data.session,
        user: data.session ? data.session.user : null
      };
    } catch (error) {
      console.error(
        "Matcha Cuisine session check failed:",
        error.message
      );

      return {
        success: false,
        session: null,
        user: null,
        error: error.message || "Unable to check the session."
      };
    }
  }

  function onAuthStateChange(callback) {
    if (typeof callback !== "function") {
      throw new TypeError("A callback function is required.");
    }

    const supabase = getClient();

    return supabase.auth.onAuthStateChange(
      function (event, session) {
        callback({
          event: event,
          session: session,
          user: session ? session.user : null
        });
      }
    );
  }

  window.MatchaAuth = Object.freeze({
    signInWithDiscord: signInWithDiscord,
    signOut: signOut,
    getSession: getSession,
    onAuthStateChange: onAuthStateChange
  });
})();
