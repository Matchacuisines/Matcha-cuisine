
/* Matcha Cuisine — Step 10.02: session cart */

(function () {
  "use strict";

  const items = new Map();

  function getCart() {
    return Array.from(items.values()).map(function (item) {
      return {
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        isSeasonal: item.isSeasonal
      };
    });
  }

  function addFood(food) {
    if (
      !food ||
      food.id === undefined ||
      food.id === null ||
      !food.name
    ) {
      return {
        ok: false,
        message: "This food item cannot be added right now."
      };
    }

    const id = String(food.id);
    const existing = items.get(id);

    if (existing) {
      existing.quantity += 1;
    } else {
      items.set(id, {
        id: id,
        name: String(food.name),
        quantity: 1,
        isSeasonal: Boolean(food.isSeasonal)
      });
    }

    const cart = getCart();

    document.dispatchEvent(
      new CustomEvent("matcha:cart-updated", {
        detail: {
          items: cart,
          totalQuantity: cart.reduce(function (total, item) {
            return total + item.quantity;
          }, 0)
        }
      })
    );

    return {
      ok: true,
      message: food.name + " added to your cart."
    };
  }

  document.addEventListener("matcha:add-to-cart", function (event) {
    const result = addFood(event.detail && event.detail.food);

    document.dispatchEvent(
      new CustomEvent("matcha:cart-message", {
        detail: result
      })
    );
  });

  window.MatchaCart = {
    getItems: getCart,
    addFood: addFood
  };
})();
