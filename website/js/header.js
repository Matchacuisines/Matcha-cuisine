
/* Matcha Cuisine — shared navigation and Discord session */

async function loadSiteHeader() {
  const mount = document.querySelector("[data-site-header]");
  if (!mount) return;

  try {
    const response = await fetch("/components/header.html", {
      headers: { Accept: "text/html" }
    });

    if (!response.ok) {
      throw new Error(`Header request failed: ${response.status}`);
    }

    mount.innerHTML = await response.text();

    const menuButton = mount.querySelector(".menu-toggle");
    const navigation = mount.querySelector("#primary-navigation");
    const profileLink = mount.querySelector("#nav-profile-link");

    if (!menuButton || !navigation || !profileLink) {
      throw new Error("Required navigation elements are missing.");
    }

    function updateNavigation(user) {
      let signOutLink = navigation.querySelector("#nav-signout-link");

      if (user) {
        profileLink.textContent = "My Profile";
        profileLink.href = "/profile/";

        if (!signOutLink) {
          signOutLink = document.createElement("a");
          signOutLink.id = "nav-signout-link";
          signOutLink.href = "#sign-out";
          signOutLink.textContent = "Sign Out";
          navigation.appendChild(signOutLink);
        }
      } else {
        profileLink.textContent = "Sign In";
        profileLink.href = "/login/";

        if (signOutLink) {
          signOutLink.remove();
        }
      }
    }

    menuButton.addEventListener("click", () => {
      const isOpen =
        menuButton.getAttribute("aria-expanded") === "true";

      menuButton.setAttribute("aria-expanded", String(!isOpen));
      navigation.dataset.open = String(!isOpen);
    });

    navigation.addEventListener("click", async (event) => {
      const link = event.target.closest("a");
      if (!link || !navigation.contains(link)) return;

      menuButton.setAttribute("aria-expanded", "false");
      navigation.dataset.open = "false";

      if (link.id !== "nav-signout-link") return;

      event.preventDefault();
      link.textContent = "Signing Out…";

      const result = await window.MatchaAuth.signOut();

      if (result.success) {
        window.location.replace("/");
      } else {
        link.textContent = "Sign Out";
        alert(result.error || "Unable to sign out. Please try again.");
      }
    });

    if (!window.MatchaAuth) {
      updateNavigation(null);
      return;
    }

    const current = await window.MatchaAuth.getSession();

    if (current.success) {
      updateNavigation(current.user);
    } else {
      updateNavigation(null);
    }

    window.MatchaAuth.onAuthStateChange((state) => {
      updateNavigation(state.user);
    });
  } catch (error) {
    console.error("Unable to load Matcha Cuisine navigation.", error);
  }
}

loadSiteHeader();
