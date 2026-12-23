let searchTheme = determineComputedTheme();
const ninjaKeys = document.querySelector("ninja-keys");

if (searchTheme === "dark") {
  ninjaKeys.classList.add("dark");
} else {
  ninjaKeys.classList.remove("dark");
}

// Fetch the search box (some 35 modules) and its entries only when they are wanted.
// Pages that load them up front (distill) carry no data-module.
let searchReady;
const loadSearch = () => {
  if (!ninjaKeys.dataset.module) return Promise.resolve();
  searchReady ??= import(ninjaKeys.dataset.module)
    .then(
      () =>
        new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = ninjaKeys.dataset.entries;
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        })
    )
    .then(() => document.removeEventListener("keydown", openOnShortcut))
    .catch((error) => {
      searchReady = undefined;
      throw error;
    });
  return searchReady;
};

const openSearchModal = async () => {
  // collapse navbarNav if expanded on mobile
  const $navbarNav = $("#navbarNav");
  if ($navbarNav.hasClass("show")) {
    $navbarNav.collapse("hide");
  }
  await loadSearch();
  ninjaKeys.open();
};

// The search box handles the shortcut itself once it is loaded.
function openOnShortcut(event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (!searchReady) openSearchModal();
  }
}

if (ninjaKeys.dataset.module) {
  document.addEventListener("keydown", openOnShortcut);
  document.getElementById("search-toggle")?.addEventListener("pointerenter", () => loadSearch().catch(() => {}), { once: true });
}
