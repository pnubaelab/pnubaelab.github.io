// Deferred scripts execute after readyState becomes interactive.
const updateSearchShortcut = () => {
  const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;
  const shortcutKeyElement = document.querySelector("#search-toggle .nav-link");
  if (shortcutKeyElement && isMac) {
    shortcutKeyElement.innerHTML = shortcutKeyElement.innerHTML.replace("ctrl k", "&#x2318; k");
  }
};
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", updateSearchShortcut, { once: true });
} else {
  updateSearchShortcut();
}
