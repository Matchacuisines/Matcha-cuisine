
/* Matcha Cuisine — reusable food-card component */

(function () {
  "use strict";

  function createFoodCard(food) {
    if (
      !food ||
      !food.id ||
      !food.name ||
      food.price === undefined ||
      food.price === null
    ) {
      throw new Error(
        "A food card requires an ID, name, and approved price."
      );
    }

    const card = document.createElement("article");
    card.className = "food-card";
    card.dataset.foodId = String(food.id);

    const image = document.createElement("img");
    image.className = "food-card__image";
    image.alt = String(food.name);
    image.loading = "lazy";

    if (food.imageUrl) {
      image.src = String(food.imageUrl);
    } else {
      image.alt = String(food.name) + " image unavailable";
    }

    card.appendChild(image);

    const content = document.createElement("div");
    content.className = "food-card__content";

    const tags = document.createElement("div");
    tags.className = "food-card__tags";
    tags.setAttribute("aria-label", "Food labels");

    const tagLabels = [];

    if (food.isNew) tagLabels.push("New");
    if (food.isPopular) tagLabels.push("Popular");
    if (food.isSeasonal) tagLabels.push("Seasonal");

    tagLabels.forEach(function (label) {
      const tag = document.createElement("span");
      tag.className = "food-card__tag";
      tag.textContent = label;
      tags.appendChild(tag);
    });

    if (tagLabels.length > 0) {
      content.appendChild(tags);
    }

    const name = document.createElement("h3");
    name.className = "food-card__name";
    name.textContent = String(food.name);
    content.appendChild(name);

    const price = document.createElement("p");
    price.className = "food-card__price";
    price.textContent = String(food.price);
    content.appendChild(price);

    const actions = document.createElement("div");
    actions.className = "food-card__actions";

    const addButton = document.createElement("button");
    addButton.className = "food-card__add";
    addButton.type = "button";
    addButton.textContent = "Add to Cart";

    addButton.addEventListener("click", function () {
      card.dispatchEvent(
        new CustomEvent("matcha:add-to-cart", {
          bubbles: true,
          detail: { food: food }
        })
      );
    });

    const favoriteButton = document.createElement("button");
    favoriteButton.className = "food-card__favorite";
    favoriteButton.type = "button";
    favoriteButton.textContent = "♡";
    favoriteButton.setAttribute("aria-label", "Add " + food.name + " to favorites");
    favoriteButton.setAttribute("aria-pressed", "false");

    favoriteButton.addEventListener("click", function () {
      const isFavorite =
        favoriteButton.getAttribute("aria-pressed") === "true";

      favoriteButton.setAttribute(
        "aria-pressed",
        String(!isFavorite)
      );

      favoriteButton.textContent = isFavorite ? "♡" : "♥";
      favoriteButton.setAttribute(
        "aria-label",
        (isFavorite ? "Add " : "Remove ") +
          food.name +
          " " +
          (isFavorite ? "to" : "from") +
          " favorites"
      );

      card.dispatchEvent(
        new CustomEvent("matcha:favorite-change", {
          bubbles: true,
          detail: {
            food: food,
            isFavorite: !isFavorite
          }
        })
      );
    });

    actions.appendChild(addButton);
    actions.appendChild(favoriteButton);
    content.appendChild(actions);
    card.appendChild(content);

    return card;
  }

  window.MatchaFoodCard = {
    create: createFoodCard
  };
})();
