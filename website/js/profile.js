
/* Matcha Cuisine — Supabase profile account integration */

(function () {
  "use strict";

  const supabase = window.MatchaSupabase;

  if (!supabase) {
    console.error(
      "Matcha Cuisine: Supabase client is not available."
    );
    return;
  }

  const VALID_DAYS = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
  ];

  async function getSignedInUser() {
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      throw new Error("Could not verify your sign-in. Please sign in again.");
    }

    if (!data.user) {
      throw new Error("Please sign in with Discord to access your profile.");
    }

    return data.user;
  }

  async function loadProfile() {
    const user = await getSignedInUser();

    const { data, error } = await supabase
      .from("profiles")
      .select(
        "preferred_display_name, roblox_username, timezone, available_days, availability_start, availability_end, availability_notes, hide_completed_orders"
      )
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Profile load failed:", error.message);
      throw new Error("Your profile could not be loaded. Please try again.");
    }

    return {
      user: {
        id: user.id,
        discordUsername:
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.user_metadata?.custom_claims?.global_name ||
          user.user_metadata?.preferred_username ||
          user.email ||
          "Discord member"
      },
      profile: data
        ? {
            preferredName: data.preferred_display_name || "",
            robloxUsername: data.roblox_username || "",
            timezone: data.timezone || "",
            days: Array.isArray(data.available_days)
              ? data.available_days.filter(day =>
                  VALID_DAYS.includes(day)
                )
              : [],
            startTime: data.availability_start || "",
            endTime: data.availability_end || "",
            availabilityNotes: data.availability_notes || "",
            hideCompleted: Boolean(data.hide_completed_orders)
          }
        : {
            preferredName: "",
            robloxUsername: "",
            timezone: "",
            days: [],
            startTime: "",
            endTime: "",
            availabilityNotes: "",
            hideCompleted: false
          }
    };
  }

  async function saveProfile(profile) {
    const user = await getSignedInUser();

    if (!profile || typeof profile !== "object") {
      throw new Error("The profile information is invalid.");
    }

    const days = Array.isArray(profile.days)
      ? [...new Set(profile.days)].filter(day =>
          VALID_DAYS.includes(day)
        )
      : [];

    const startTime = profile.startTime || null;
    const endTime = profile.endTime || null;

    if (
      startTime &&
      endTime &&
      startTime === endTime
    ) {
      throw new Error("Choose different start and end times.");
    }

    const record = {
      id: user.id,
      preferred_display_name:
        String(profile.preferredName || "").trim().slice(0, 50) || null,
      roblox_username:
        String(profile.robloxUsername || "").trim().slice(0, 50) || null,
      timezone:
        String(profile.timezone || "").trim().slice(0, 100) || null,
      available_days: days,
      availability_start: startTime,
      availability_end: endTime,
      availability_notes:
        String(profile.availabilityNotes || "").trim().slice(0, 500) || null,
      hide_completed_orders: Boolean(profile.hideCompleted),
      updated_at: new Date().toISOString()
    };

    const { error } = await supabase
      .from("profiles")
      .upsert(record, { onConflict: "id" });

    if (error) {
      console.error("Profile save failed:", error.message);
      throw new Error(
        "Your profile could not be saved. Please try again."
      );
    }

    return { success: true };
  }

  window.MatchaProfileSync = {
    loadProfile,
    saveProfile
  };

  console.log("Matcha Cuisine: Profile integration loaded.");
})();
