import { highlightSearchTerm } from "./highlight-search-term.js";

document.addEventListener("DOMContentLoaded", function () {
  // The search box above the research map, which also filters the map
  const searchBox = document.getElementById("bibsearch");
  const summary = document.getElementById("bibsearch-summary");
  if (!searchBox) return;

  // actual bibsearch logic
  const filterItems = (searchTerm) => {
    document.querySelectorAll(".bibliography, .unloaded").forEach((element) => element.classList.remove("unloaded"));

    // highlight-search-term
    if (CSS.highlights) {
      const nonMatchingElements = highlightSearchTerm({ search: searchTerm, selector: ".bibliography > li" });
      if (nonMatchingElements == null) {
        return;
      }
      nonMatchingElements.forEach((element) => {
        element.classList.add("unloaded");
      });
    } else {
      // Simply add unloaded class to all non-matching items if Browser does not support CSS highlights
      document.querySelectorAll(".bibliography > li").forEach((element, index) => {
        const text = element.innerText.toLowerCase();
        if (text.indexOf(searchTerm) == -1) {
          element.classList.add("unloaded");
        }
      });
    }
    hideEmptyGroups();
  };

  // Shows exactly the given entries, by the id of each one, instead of matching text.
  const showEntries = (ids) => {
    filterItems(""); // Also clears earlier highlights
    const wanted = new Set(ids);
    document.querySelectorAll(".bibliography > li").forEach((element) => {
      if (![...element.querySelectorAll("[id]")].some(({ id }) => wanted.has(id))) element.classList.add("unloaded");
    });
    hideEmptyGroups();
  };

  // Above the list, says what it is filtered by: the search box may be out of sight.
  const updateSummary = () => {
    const label = searchBox.value.trim();
    summary.hidden = !label;
    if (!label) return;
    const count = document.querySelectorAll(".bibliography > li:not(.unloaded)").length;
    summary.querySelector("span").textContent = `${count} ${count === 1 ? "publication" : "publications"} for “${label}”`;
  };

  const hideEmptyGroups = () => {
    document.querySelectorAll("h2.bibliography").forEach(function (element) {
      let iterator = element.nextElementSibling; // get next sibling element after h2, which can be h3 or ol
      let hideFirstGroupingElement = true;
      // iterate until next group element (h2), which is already selected by the querySelectorAll(-).forEach(-)
      while (iterator && iterator.tagName !== "H2") {
        if (iterator.tagName === "OL") {
          const ol = iterator;
          const unloadedSiblings = ol.querySelectorAll(":scope > li.unloaded");
          const totalSiblings = ol.querySelectorAll(":scope > li");

          if (unloadedSiblings.length === totalSiblings.length) {
            ol.previousElementSibling.classList.add("unloaded"); // Add the '.unloaded' class to the previous grouping element (e.g. year)
            ol.classList.add("unloaded"); // Add the '.unloaded' class to the OL itself
          } else {
            hideFirstGroupingElement = false; // there is at least some visible entry, don't hide the first grouping element
          }
        }
        iterator = iterator.nextElementSibling;
      }
      // Add unloaded class to first grouping element (e.g. year) if no item left in this group
      if (hideFirstGroupingElement) {
        element.classList.add("unloaded");
      }
    });
  };

  // The input event reaches both the list and the map.
  const setSearch = (value) => {
    searchBox.value = value;
    searchBox.dispatchEvent(new Event("input", { bubbles: true }));
  };

  const updateInputField = () => {
    let hashValue = decodeURIComponent(window.location.hash.substring(1)); // Remove the '#' character
    if (/^y\d{4}$/.test(hashValue)) hashValue = ""; // A year from the sidebar, not a search term
    setSearch(hashValue);
  };

  searchBox.addEventListener("input", () => {
    filterItems(searchBox.value.trim().toLowerCase());
    updateSummary();
  });
  summary.querySelector("button").addEventListener("click", () => setSearch(""));

  // Sent by the research map when a node is clicked
  document.addEventListener("bibsearch:entries", ({ detail }) => {
    searchBox.value = detail.label;
    showEntries(detail.ids);
    updateSummary();
  });

  window.addEventListener("hashchange", updateInputField); // Update the filter when the hash changes

  updateInputField(); // Update filter when page loads
});
