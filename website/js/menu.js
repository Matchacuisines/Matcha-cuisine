
/* Matcha Cuisine — Load menu items and manage customer favorites */

(function () {
  "use strict";

  async function loadMenu() {
    const regularSection = document.getElementById("regular-menu");
    const seasonalSection = document.getElementById("seasonal-menu");
    const status = document.getElementById("menu-search-status");

    if (!window.MatchaSupabase) {
      if (status) {
        status.textContent =
          "The menu connection is not ready. Please try again later.";
      }
      return;
    }

    if (!regularSection || !seasonalSection) return;

    const { data, error } = await window.MatchaSupabase
      .from("menu_items")
      .select(
        "id, name, in_season_price, off_season_price, is_seasonal, is_active"
      )
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Matcha Cuisine: Menu loading failed.", error.message);

      if (status) {
        status.textContent =
          "We couldn't load the menu right now. Please try again later.";
      }
      return;
    }

    let favoriteIds = new Set();

    if (window.MatchaFavorites) {
      try {
        const favorites = await window.MatchaFavorites.getFavorites();

        favoriteIds = new Set(
          favorites.map(function (favorite) {
            return favorite.menu_item_id;
          })
        );
      } catch (favoriteError) {
        console.error(
          "Matcha Cuisine: Favorites loading failed.",
          favoriteError.message
        );
      }
    }

    function setFavoriteButton(card, isFavorite) {
      const button = card.querySelector(".food-card__favorite");

      if (!button) return;

      const foodName =
        card.querySelector(".food-card__name")?.textContent || "this food";

      button.setAttribute("aria-pressed", String(isFavorite));
      button.textContent = isFavorite ? "♥" : "♡";
      button.setAttribute(
        "aria-label",
        (isFavorite ? "Remove " : "Add ") +
          foodName +
          (isFavorite ? " from favorites" : " to favorites")
      );
    }

    function connectFavoriteButton(card, food) {
      setFavoriteButton(card, favoriteIds.has(food.id));

      let saving = false;

      card.addEventListener("matcha:favorite-change", async function (event) {
        if (!event.detail || !window.MatchaFavorites) return;

        const isFavorite = event.detail.isFavorite;
        const button = card.querySelector(".food-card__favorite");

        if (saving) {
          setFavoriteButton(card, favoriteIds.has(food.id));
          return;
        }

        saving = true;

        if (button) button.disabled = true;

        try {
          if (isFavorite) {
            await window.MatchaFavorites.addFavorite(food.id);
            favoriteIds.add(food.id);
          } else {
            await window.MatchaFavorites.removeFavorite(food.id);
            favoriteIds.delete(food.id);
          }

          setFavoriteButton(card, isFavorite);

          if (status) {
            status.textContent = isFavorite
              ? food.name + " added to your favorites ♥"
              : food.name + " removed from your favorites.";
          }

          document.dispatchEvent(
            new CustomEvent("matcha:favorites-updated", {
              detail: {
                foodId: food.id,
                isFavorite: isFavorite
              }
            })
          );
        } catch (favoriteError) {
          setFavoriteButton(card, favoriteIds.has(food.id));

          if (status) {
            status.textContent = favoriteError.message.includes("sign in")
              ? "Please sign in to save and manage your favorites."
              : "We couldn't update that favorite. Please try again.";
          }

          console.error(
            "Matcha Cuisine: Favorite update failed.",
            favoriteError.message
          );
        } finally {
          saving = false;

          if (button) button.disabled = false;
        }
      });
    }

    const regularGrid = document.createElement("div");
    regularGrid.className = "food-grid";

    const seasonalGrid = document.createElement("div");
    seasonalGrid.className = "food-grid";

    const regularItems = data.filter(function (item) {
      return !item.is_seasonal;
    });

    const seasonalItems = data.filter(function (item) {
      return item.is_seasonal;
    });

    function renderItems(items, grid) {
      items.forEach(function (item) {
        const food = {
          id: item.id,
          name: item.name,
          isSeasonal: item.is_seasonal,
          price: item.is_seasonal
            ? item.in_season_price
            : item.off_season_price
        };

        const card = window.MatchaFoodCard.create(food);

        connectFavoriteButton(card, food);
        grid.appendChild(card);
      });
    }

    renderItems(regularItems, regularGrid);
    renderItems(seasonalItems, seasonalGrid);

    regularSection.replaceChildren();

    const regularTitle = document.createElement("h2");
    regularTitle.id = "regular-menu-title";
    regularTitle.textContent = "Regular Menu";
    regularSection.appendChild(regularTitle);

    if (regularItems.length) {
      regularSection.appendChild(regularGrid);
    } else {
      const empty = document.createElement("p");
      empty.textContent = "Our regular menu is being prepared.";
      regularSection.appendChild(empty);
    }

    seasonalSection.replaceChildren();

    const seasonalTitle = document.createElement("h2");
    seasonalTitle.id = "seasonal-menu-title";
    seasonalTitle.textContent = "Seasonal Menu";
    seasonalSection.appendChild(seasonalTitle);

    if (seasonalItems.length) {
      seasonalSection.appendChild(seasonalGrid);
    } else {
      const empty = document.createElement("p");
      empty.textContent = "No seasonal foods are currently listed.";
      seasonalSection.appendChild(empty);
    }

    if (status) {
      status.textContent =
        "Menu loaded: " + data.length + " active item(s).";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadMenu);
  } else {
    loadMenu();
  }
})();
