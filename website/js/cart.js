/* Matcha Cuisine — Draggable floating shopping bag */

(function () {
  "use strict";

  const items = new Map();
  let panelOpen = false;
  let dragMoved = false;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let bagStartX = 0;
  let bagStartY = 0;
  let bagX = null;
  let bagY = null;

  const style = document.createElement("style");
  style.textContent = `
    #matcha-cart-bag {
      position: fixed;
      right: 20px;
      bottom: 24px;
      z-index: 1000;
      width: 62px;
      height: 62px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid #D6B76A;
      border-radius: 50%;
      background: #28563F;
      color: #FFFDF7;
      box-shadow: 0 5px 18px rgba(40, 86, 63, .25);
      font: inherit;
      font-size: 1.7rem;
      cursor: grab;
      touch-action: none;
      user-select: none;
    }

    #matcha-cart-bag:active {
      cursor: grabbing;
    }

    #matcha-cart-count {
      position: absolute;
      top: -5px;
      right: -5px;
      min-width: 24px;
      height: 24px;
      padding: 0 5px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid #FFFDF7;
      border-radius: 999px;
      background: #D6B76A;
      color: #28352B;
      font-size: 12px;
      font-weight: 900;
    }

    #matcha-cart-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1001;
      background: rgba(25, 40, 30, .38);
    }

    #matcha-cart-preview {
      position: fixed;
      z-index: 1002;
      right: 16px;
      bottom: 16px;
      width: min(410px, calc(100vw - 32px));
      max-height: min(75vh, 680px);
      overflow-y: auto;
      padding: 1.25rem;
      border: 1px solid #DCE7D3;
      border-radius: 1.4rem;
      background: #FFFDF7;
      color: #28352B;
      box-shadow: 0 12px 40px rgba(20, 40, 25, .25);
    }

    #matcha-cart-preview[hidden],
    #matcha-cart-backdrop[hidden] {
      display: none;
    }

    #matcha-cart-preview h2 {
      margin: 0;
      color: #28563F;
      font-size: 1.5rem;
    }

    .matcha-cart-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .matcha-cart-close,
    .matcha-cart-clear {
      min-height: 44px;
      padding: .6rem .85rem;
      border: 1px solid #B8D5A0;
      border-radius: .8rem;
      background: white;
      color: #28563F;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }

    .matcha-cart-row {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 88px;
      align-items: center;
      gap: .75rem;
      padding: .9rem 0;
      border-bottom: 1px solid #E5EADF;
    }

    .matcha-cart-name {
      margin: 0;
      overflow-wrap: anywhere;
      font-weight: 800;
    }

    .matcha-cart-kind {
      display: block;
      color: #526257;
      font-size: .85rem;
      font-weight: 500;
    }

    .matcha-cart-quantity {
      width: 88px;
      min-height: 44px;
      padding: .5rem;
      border: 1px solid #B8D5A0;
      border-radius: .7rem;
      font: inherit;
    }

    .matcha-cart-summary {
      margin: 1rem 0;
      color: #28563F;
      font-weight: 800;
    }

    .matcha-cart-actions {
      display: flex;
      flex-wrap: wrap;
      gap: .6rem;
    }

    .matcha-cart-empty {
      color: #526257;
    }

    @media (max-width: 480px) {
      #matcha-cart-preview {
        right: 0;
        bottom: 0;
        width: 100%;
        max-height: 82vh;
        padding: 1.1rem;
        border-radius: 1.4rem 1.4rem 0 0;
      }
    }
  `;
  document.head.appendChild(style);

  function getCart() {
    return Array.from(items.values()).map(function (item) {
      return {
  id: item.id,
  name: item.name,
  quantity: item.quantity,
  isSeasonal: item.isSeasonal,
  unitPrice: item.unitPrice,
  lineTotal: item.unitPrice * item.quantity
};
    });
  }

  function totalQuantity() {
    return getCart().reduce(function (total, item) {
      return total + item.quantity;
    }, 0);
  }

  function publishCart() {
    document.dispatchEvent(
      new CustomEvent("matcha:cart-updated", {
        detail: {
          items: getCart(),
          totalQuantity: totalQuantity()
        }
      })
    );
  }
  
  function provisionalTotal() {
  return getCart().reduce(function (total, item) {
    return total + item.lineTotal;
  }, 0);
}

function formatBBC(amount) {
  return "BBC " + amount.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
}

  function announce(result) {
    document.dispatchEvent(
      new CustomEvent("matcha:cart-message", {
        detail: result
      })
    );
  }

  function addFood(food) {
    if (
      !food ||
      food.id === undefined ||
      food.id === null ||
      food.price === undefined ||
food.price === null ||
!Number.isFinite(Number(food.price)) ||
Number(food.price) < 0 ||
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
  isSeasonal: Boolean(food.isSeasonal),
  unitPrice: Number(food.price)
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

    const name = item.name;

    if (quantity === 0) {
      items.delete(String(id));
    } else {
      item.quantity = quantity;
    }

    publishCart();

    return {
      ok: true,
      message: quantity === 0
        ? name + " removed from your cart."
        : name + " quantity updated."
    };
  }

  function clearCart() {
    if (items.size === 0) {
      return {
        ok: false,
        message: "Your cart is already empty."
      };
    }

    if (!window.confirm(
      "Are you sure you want to clear your entire cart?"
    )) {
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

  function createInterface() {
    if (document.getElementById("matcha-cart-bag")) return;

    const bag = document.createElement("button");
    bag.type = "button";
    bag.id = "matcha-cart-bag";
    bag.setAttribute("aria-label", "Open shopping bag");
    bag.setAttribute("aria-expanded", "false");
    bag.setAttribute("aria-controls", "matcha-cart-preview");
    bag.innerHTML = '<span aria-hidden="true">🛍️</span>';

    const badge = document.createElement("span");
    badge.id = "matcha-cart-count";
    badge.textContent = "0";
    bag.appendChild(badge);

    const backdrop = document.createElement("div");
    backdrop.id = "matcha-cart-backdrop";
    backdrop.hidden = true;

    const panel = document.createElement("section");
    panel.id = "matcha-cart-preview";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "matcha-cart-title");
    panel.hidden = true;

    const heading = document.createElement("div");
    heading.className = "matcha-cart-heading";

    const title = document.createElement("h2");
    title.id = "matcha-cart-title";
    title.textContent = "Your Matcha Bag 🍵";

    const close = document.createElement("button");
    close.type = "button";
    close.className = "matcha-cart-close";
    close.textContent = "Close";
    close.addEventListener("click", closePanel);

    heading.append(title, close);

    const list = document.createElement("div");
    list.id = "matcha-cart-items";

    const summary = document.createElement("p");
    summary.id = "matcha-cart-summary";
    summary.className = "matcha-cart-summary";
    summary.setAttribute("aria-live", "polite");

    const actions = document.createElement("div");
    actions.className = "matcha-cart-actions";

    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "matcha-cart-clear";
    clear.textContent = "Clear Cart";
    clear.addEventListener("click", function () {
      announce(clearCart());
    });

    actions.appendChild(clear);
    panel.append(heading, list, summary, actions);
    document.body.append(bag, backdrop, panel);

    bag.addEventListener("pointerdown", function (event) {
      if (event.button !== undefined && event.button !== 0) return;

      dragMoved = false;
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;

      const rect = bag.getBoundingClientRect();
      bagStartX = rect.left;
      bagStartY = rect.top;

      bag.setPointerCapture(event.pointerId);
    });

    bag.addEventListener("pointermove", function (event) {
      if (!bag.hasPointerCapture(event.pointerId)) return;

      const dx = event.clientX - pointerStartX;
      const dy = event.clientY - pointerStartY;

      if (!dragMoved && Math.hypot(dx, dy) < 8) return;

      dragMoved = true;

      const maxX = window.innerWidth - bag.offsetWidth;
      const maxY = window.innerHeight - bag.offsetHeight;

      bagX = Math.max(0, Math.min(maxX, bagStartX + dx));
      bagY = Math.max(0, Math.min(maxY, bagStartY + dy));

      bag.style.left = bagX + "px";
      bag.style.top = bagY + "px";
      bag.style.right = "auto";
      bag.style.bottom = "auto";
    });

    bag.addEventListener("pointerup", function (event) {
      if (bag.hasPointerCapture(event.pointerId)) {
        bag.releasePointerCapture(event.pointerId);
      }

      if (!dragMoved) {
        openPanel();
      }
    });

    bag.addEventListener("pointercancel", function () {
      dragMoved = true;
    });

    bag.addEventListener("click", function (event) {
      if (dragMoved) {
        event.preventDefault();
        event.stopPropagation();
        dragMoved = false;
      }
    }, true);

    backdrop.addEventListener("click", closePanel);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && panelOpen) {
        closePanel();
      }
    });

    window.addEventListener("resize", function () {
      if (bagX === null || bagY === null) return;

      bagX = Math.max(0, Math.min(
        window.innerWidth - bag.offsetWidth, bagX
      ));
      bagY = Math.max(0, Math.min(
        window.innerHeight - bag.offsetHeight, bagY
      ));

      bag.style.left = bagX + "px";
      bag.style.top = bagY + "px";
    });
  }

  function openPanel() {
    panelOpen = true;

    const bag = document.getElementById("matcha-cart-bag");
    const panel = document.getElementById("matcha-cart-preview");
    const backdrop = document.getElementById("matcha-cart-backdrop");

    panel.hidden = false;
    backdrop.hidden = false;
    bag.setAttribute("aria-expanded", "true");

    renderCart();

    const close = panel.querySelector(".matcha-cart-close");
    if (close) close.focus();
  }

  function closePanel() {
    panelOpen = false;

    const bag = document.getElementById("matcha-cart-bag");
    const panel = document.getElementById("matcha-cart-preview");
    const backdrop = document.getElementById("matcha-cart-backdrop");

    if (panel) panel.hidden = true;
    if (backdrop) backdrop.hidden = true;

    if (bag) {
      bag.setAttribute("aria-expanded", "false");
      bag.focus();
    }
  }

  function renderCart() {
    const bag = document.getElementById("matcha-cart-bag");
    const list = document.getElementById("matcha-cart-items");
    const summary = document.getElementById("matcha-cart-summary");

    if (!bag || !list || !summary) return;

    const count = totalQuantity();
    const badge = document.getElementById("matcha-cart-count");

    badge.textContent = String(count);
    bag.setAttribute(
      "aria-label",
      "Open shopping bag, " + count + " item" +
      (count === 1 ? "" : "s")
    );

    list.replaceChildren();

    const cart = getCart();

    if (cart.length === 0) {
      const empty = document.createElement("p");
      empty.className = "matcha-cart-empty";
      empty.textContent =
        "Your bag is empty. Add something lovely from the menu!";
      list.appendChild(empty);
    } else {
      cart.forEach(function (item) {
        const row = document.createElement("div");
        row.className = "matcha-cart-row";

        const name = document.createElement("p");
        name.className = "matcha-cart-name";
        name.textContent = item.name;

        if (item.isSeasonal) {
          const kind = document.createElement("span");
          kind.className = "matcha-cart-kind";
          kind.textContent = "Seasonal";
          name.appendChild(kind);
        }

        const quantity = document.createElement("input");
        quantity.type = "number";
        quantity.min = "0";
        quantity.step = "1";
        quantity.inputMode = "numeric";
        quantity.className = "matcha-cart-quantity";
        quantity.value = String(item.quantity);
        quantity.setAttribute(
          "aria-label", "Quantity for " + item.name
        );

        quantity.addEventListener("change", function () {
          const result = setQuantity(item.id, quantity.value);
          announce(result);
        });

        row.append(name, quantity);
        list.appendChild(row);
      });
    }

    summary.textContent =
  "Total items: " + count +
  " · Provisional total: " + formatBBC(provisionalTotal());

  document.addEventListener("matcha:add-to-cart", function (event) {
    const result = addFood(event.detail && event.detail.food);
    announce(result);
  });

  document.addEventListener("matcha:cart-updated", renderCart);

  window.MatchaCart = {
    getItems: getCart,
    addFood: addFood,
    setQuantity: setQuantity,
    clearCart: clearCart,
    open: openPanel,
    close: closePanel
  };

  createInterface();
  renderCart();
})();
