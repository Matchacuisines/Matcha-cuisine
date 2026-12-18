
/* Matcha Cuisine — Customer favorites */

(function () {
  "use strict";

  const TABLE = "customer_favorites";

  function getClient() {
    if (!window.MatchaSupabase) {
      throw new Error("The favorites connection is unavailable.");
    }

    return window.MatchaSupabase;
  }

  async function getCurrentUser() {
    const { data, error } = await getClient().auth.getUser();

    if (error) throw error;

    return data.user || null;
  }

  async function getFavorites() {
    const client = getClient();
    const user = await getCurrentUser();

    if (!user) {
      return [];
    }

    const { data, error } = await client
      .from(TABLE)
      .select(
        "menu_item_id, created_at, menu_items(id, name, is_seasonal, in_season_price, off_season_price)"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data || [];
  }

  async function addFavorite(menuItemId) {
    if (!menuItemId) {
      throw new Error("A menu item is required.");
    }

    const client = getClient();
    const user = await getCurrentUser();

    if (!user) {
      throw new Error("Please sign in to save favorites.");
    }

    const { error } = await client
      .from(TABLE)
      .upsert(
        {
          user_id: user.id,
          menu_item_id: menuItemId
        },
        {
          onConflict: "user_id,menu_item_id",
          ignoreDuplicates: true
        }
      );

    if (error) throw error;
  }

  async function removeFavorite(menuItemId) {
    if (!menuItemId) {
      throw new Error("A menu item is required.");
    }

    const client = getClient();
    const user = await getCurrentUser();

    if (!user) {
      throw new Error("Please sign in to manage favorites.");
    }

    const { error } = await client
      .from(TABLE)
      .delete()
      .eq("user_id", user.id)
      .eq("menu_item_id", menuItemId);

    if (error) throw error;
  }

  window.MatchaFavorites = {
    getCurrentUser,
    getFavorites,
    addFavorite,
    removeFavorite
  };
})();
