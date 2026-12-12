
/* Matcha Cuisine — Step 10.03: typed cart quantities */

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

  function publishCart() {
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

    publishCart();

    return {
      ok: true,
      message: food.name + " added to your cart."
    };
  }

  function setQuantity(id, value) {
    const item = items.get(String(id));
    const quantity = Number(value);

    if (!item) {
      return {
        ok: false,
        message: "This cart item could not be found."
      };
    }

    if (
      value === "" ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      return {
        ok: false,
        message: "Enter a whole number of 0 or more."
      };
    }

    if (quantity === 0) {
      items.delete(String(id));
    } else {
      item.quantity = quantity;
    }

    publishCart();

    return {
      ok: true,
      message: quantity === 0
        ? item.name + " removed from your cart."
        : item.name + " quantity updated."
    };
  }

  function renderCart() {
    let panel = document.getElementById("matcha-cart");

    if (!panel) {
      panel = document.createElement("section");
      panel.id = "matcha-cart";
      panel.className = "menu-section";
      panel.setAttribute("aria-labelledby", "matcha-cart-title");

      const title = document.createElement("h2");
      title.id = "matcha-cart-title";
      title.textContent = "Your Cart";

      const list = document.createElement("div");
      list.id = "matcha-cart-items";

      
      const summary = document.createElement("p");
      summary.id = "matcha-cart-summary";
      summary.setAttribute("aria-live", "polite");

      const clearButton = document.createElement("button");
      clearButton.type = "button";
      clearButton.id = "matcha-clear-cart";
      clearButton.textContent = "Clear Cart";
      clearButton.style.cssText =
        "min-height:44px; padding:0.7rem 1rem; " +
        "border:1px solid #28563F; border-radius:0.85rem; " +
        "background:#FFFDF7; color:#28563F; " +
        "font:inherit; font-weight:700; cursor:pointer;";

      clearButton.addEventListener("click", function () {
        const result = window.MatchaCart.clearCart();

        document.dispatchEvent(
          new CustomEvent("matcha:cart-message", {
            detail: result
          })
        );
      });

      panel.append(title, list, summary, clearButton);

      const search = document.querySelector(".menu-search");
      const main = document.querySelector("main");

      if (search && main) {
        search.insertAdjacentElement("afterend", panel);
      } else if (main) {
        main.prepend(panel);
      }
    }

    const list = document.getElementById("matcha-cart-items");
    const summary = document.getElementById("matcha-cart-summary");

    if (!list || !summary) return;

    list.replaceChildren();

    const cart = getCart();
    const totalQuantity = cart.reduce(function (total, item) {
      return total + item.quantity;
    }, 0);

    if (cart.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "Your cart is empty. Add food from the menu to begin.";
      list.appendChild(empty);
    } else {
      cart.forEach(function (item) {
        const row = document.createElement("div");
        row.style.cssText =
          "display:flex; flex-wrap:wrap; align-items:center; " +
          "justify-content:space-between; gap:0.75rem; " +
          "padding:0.75rem 0; border-bottom:1px solid #e5eadf;";

        const name = document.createElement("label");
        name.htmlFor = "cart-quantity-" + item.id;
        name.textContent = item.name +
          (item.isSeasonal ? " · Seasonal" : "");

        const quantity = document.createElement("input");
        quantity.id = "cart-quantity-" + item.id;
        quantity.type = "number";
        quantity.min = "0";
        quantity.step = "1";
        quantity.inputMode = "numeric";
        quantity.value = String(item.quantity);
        quantity.setAttribute(
          "aria-label",
          "Quantity for " + item.name
        );
        quantity.style.cssText =
          "width:6rem; min-height:44px; padding:0.5rem; " +
          "border:1px solid #b8d5a0; border-radius:0.75rem; " +
          "font:inherit;";

        quantity.addEventListener("change", function () {
          const result = setQuantity(item.id, quantity.value);

          document.dispatchEvent(
            new CustomEvent("matcha:cart-message", {
              detail: result
            })
          );

          if (!result.ok) {
            quantity.value = String(item.quantity);
          }
        });

        row.append(name, quantity);
        list.appendChild(row);
      });
    }

    summary.textContent =
      "Total items: " + totalQuantity;
  }

  document.addEventListener("matcha:add-to-cart", function (event) {
    const result = addFood(event.detail && event.detail.food);

    document.dispatchEvent(
      new CustomEvent("matcha:cart-message", {
        detail: result
      })
    );
  });

  document.addEventListener("matcha:cart-updated", renderCart);

  function clearCart() {
    if (items.size === 0) {
      return {
        ok: false,
        message: "Your cart is already empty."
      };
    }

    const confirmed = window.confirm(
      "Are you sure you want to clear your entire cart? This cannot be undone."
    );

    if (!confirmed) {
      return {
        ok: false,
        message: "Your cart was not cleared."
      };
    }

    items.clear();
    publishCart();

    return {
      ok: true,
      message: "Your cart has been cleared."
    };
  }

  window.MatchaCart = {
    getItems: getCart,
    addFood: addFood,
    setQuantity: setQuantity,
    clearCart: clearCart
  };

  renderCart();
})();
