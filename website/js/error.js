
/* Matcha Cuisine — Reusable Error Helper */

(() => {
  "use strict";

  function showError(container, options = {}) {
    if (typeof container === "string") {
      container = document.querySelector(container);
    }

    if (!container) {
      console.warn("Matcha error: container not found.");
      return () => {};
    }

    const {
      title = "Oops! Something went wrong.",
      message = "We couldn't complete your request. Please try again.",
      onRetry = null,
      retryText = "Try again"
    } = options;

    const section = document.createElement("section");
    section.className = "matcha-error";
    section.setAttribute("role", "alert");
    section.setAttribute("aria-live", "assertive");
    section.setAttribute("aria-atomic", "true");

    const icon = document.createElement("span");
    icon.className = "matcha-error__icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "⚠️";

    const heading = document.createElement("h2");
    heading.className = "matcha-error__title";
    heading.textContent = title;

    const description = document.createElement("p");
    description.className = "matcha-error__message";
    description.textContent = message;

    section.append(icon, heading, description);

    if (typeof onRetry === "function") {
      const retry = document.createElement("button");
      retry.className = "matcha-error__retry";
      retry.type = "button";
      retry.textContent = retryText;

      retry.addEventListener("click", () => {
        onRetry();
      });

      section.append(retry);
    }

    container.replaceChildren(section);

    return function clearError() {
      if (section.parentNode === container) {
        section.remove();
      }
    };
  }

  window.MatchaError = Object.freeze({
    show: showError
  });
})();
