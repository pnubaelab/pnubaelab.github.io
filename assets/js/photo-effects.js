// Decorative extras for the photo gallery: cursor-following tilt/glare on
// polaroids and a sticky year navigation with scroll spy. Layout lives in
// photo-gallery.js; this file only writes CSS custom properties and classes.
(function () {
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // --- Tilt + glare -------------------------------------------------------
  var gallery = document.querySelector(".photo-gallery");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  var maxTilt = 5;

  if (gallery && finePointer.matches) {
    var current = null;
    var lastEvent = null;
    var frame = null;

    function reset(wrap) {
      wrap.style.removeProperty("--tilt-x");
      wrap.style.removeProperty("--tilt-y");
      wrap.style.removeProperty("--glare-x");
      wrap.style.removeProperty("--glare-y");
    }

    function update() {
      frame = null;
      if (!current || !lastEvent) return;
      // Measure the untransformed card, not the tilting polaroid itself.
      var rect = current.parentNode.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      var x = Math.min(1, Math.max(0, (lastEvent.clientX - rect.left) / rect.width));
      var y = Math.min(1, Math.max(0, (lastEvent.clientY - rect.top) / rect.height));
      current.style.setProperty("--tilt-x", ((0.5 - y) * 2 * maxTilt).toFixed(2) + "deg");
      current.style.setProperty("--tilt-y", ((x - 0.5) * 2 * maxTilt).toFixed(2) + "deg");
      current.style.setProperty("--glare-x", (x * 100).toFixed(1) + "%");
      current.style.setProperty("--glare-y", (y * 100).toFixed(1) + "%");
    }

    gallery.addEventListener("pointermove", function (event) {
      if (event.pointerType !== "mouse" || reducedMotion.matches) return;
      var wrap = event.target.closest ? event.target.closest(".photo-img-wrap") : null;
      if (wrap !== current) {
        if (current) reset(current);
        current = wrap;
      }
      if (!current) return;
      lastEvent = event;
      if (frame === null) frame = window.requestAnimationFrame(update);
    });

    gallery.addEventListener("pointerleave", function () {
      if (current) reset(current);
      current = null;
      lastEvent = null;
    });
  }

  // --- Year wheel ---------------------------------------------------------
  // The current year sits at the left anchor; the strip turns continuously
  // with scroll progress, like a horizontal picker wheel.
  var nav = document.querySelector(".photo-year-nav");
  if (!nav) return;

  var track = nav.querySelector(".photo-year-track");
  var chips = Array.prototype.slice.call(nav.querySelectorAll(".photo-year-chip"));
  var sections = chips
    .map(function (chip) {
      return document.getElementById(chip.getAttribute("href").slice(1));
    })
    .filter(Boolean);
  if (!track || sections.length !== chips.length || chips.length === 0) return;

  var activeIndex = -1;
  var wheelFrame = null;

  function setActive(index) {
    if (index === activeIndex) return;
    activeIndex = index;
    chips.forEach(function (chip, chipIndex) {
      chip.classList.toggle("is-active", chipIndex === index);
      if (chipIndex === index) chip.setAttribute("aria-current", "true");
      else chip.removeAttribute("aria-current");
    });
  }

  // Fractional section index at the line just below the sticky bars.
  function scrollProgress() {
    var anchor = (parseFloat(window.getComputedStyle(sections[0]).scrollMarginTop) || 0) + 1;
    var progress = 0;
    for (var index = 0; index < sections.length; index += 1) {
      var rect = sections[index].getBoundingClientRect();
      if (rect.top > anchor) break;
      var span = index + 1 < sections.length ? sections[index + 1].getBoundingClientRect().top - rect.top : rect.height;
      progress = index + Math.min(1, Math.max(0, (anchor - rect.top) / Math.max(1, span)));
    }
    return Math.min(progress, sections.length - 1);
  }

  var peek = 64;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function renderWheel() {
    wheelFrame = null;
    var progress = scrollProgress();
    var slot = chips[0].offsetWidth || 104;
    // At the top the current year is flush left; once scrolling, the year just
    // passed folds into a narrow "peek" slot so it stays reachable.
    var shift = peek * Math.min(progress, 1);
    chips.forEach(function (chip, index) {
      var d = index - progress;
      var x, scale, opacity, turn;
      if (d >= 0) {
        x = shift + d * slot;
        // Symmetric around the anchor, so the highlighted year is always the largest.
        scale = 1.55 - Math.min(d, 0.5) * 0.5 - clamp(d - 0.5, 0, 0.5) * 0.4 - clamp(d - 1, 0, 2) * 0.08;
        opacity = 1 - clamp(d, 0, 4) * 0.2;
        turn = -Math.min(d, 3) * 14;
      } else {
        x = shift * (1 + Math.max(d, -1));
        scale = 1.55 - Math.min(-d, 0.5) * 0.5 - clamp(-d - 0.5, 0, 0.5) * 1;
        opacity = d >= -1 ? 1 + d * 0.62 : clamp(0.38 + (d + 1) * 0.76, 0, 1);
        turn = Math.min(-d, 1) * 18;
      }
      chip.style.transform = "perspective(700px) translate3d(" + x.toFixed(1) + "px, 0, 0) rotateY(" + turn.toFixed(1) + "deg) scale(" + scale.toFixed(3) + ")";
      chip.style.opacity = opacity.toFixed(3);
      chip.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      chip.style.pointerEvents = opacity < 0.15 ? "none" : "";
      chip.tabIndex = opacity < 0.15 ? -1 : 0;
    });
    setActive(Math.min(sections.length - 1, Math.round(progress)));
  }

  function scheduleWheel() {
    if (wheelFrame === null) wheelFrame = window.requestAnimationFrame(renderWheel);
  }

  // Sections re-flow into masonry as they come into view, so the target can
  // drift during and shortly after a jump. Keep it pinned until layout stops
  // changing; any user scroll input releases the pin immediately.
  var releasePin = null;
  function pinTo(target) {
    if (releasePin) releasePin();
    var timer = null;
    var resizeObserver = null;
    var userInputs = ["wheel", "touchstart", "keydown", "pointerdown"];

    function snap() {
      var offset = parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
      if (Math.abs(target.getBoundingClientRect().top - offset) > 2) target.scrollIntoView({ block: "start" });
    }
    function settle() {
      // Release once layout has been quiet for a while after scrolling ends.
      window.clearTimeout(timer);
      timer = window.setTimeout(release, 800);
    }
    function onScrollEnd() {
      snap();
      settle();
    }
    function onResize() {
      if (scrolling) return;
      snap();
      settle();
    }
    function release() {
      window.clearTimeout(timer);
      window.removeEventListener("scrollend", onScrollEnd);
      userInputs.forEach(function (name) {
        window.removeEventListener(name, release, true);
      });
      if (resizeObserver) resizeObserver.disconnect();
      releasePin = null;
    }

    var scrolling = !reducedMotion.matches && "onscrollend" in window;
    window.addEventListener("scrollend", function () {
      scrolling = false;
    }, { once: true });
    window.addEventListener("scrollend", onScrollEnd);
    userInputs.forEach(function (name) {
      window.addEventListener(name, release, true);
    });
    if (typeof ResizeObserver === "function" && gallery) {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(gallery);
    }
    // Fallback for browsers without scrollend.
    timer = window.setTimeout(function () {
      scrolling = false;
      snap();
      settle();
    }, 1500);
    releasePin = release;
  }

  nav.addEventListener("click", function (event) {
    var chip = event.target.closest ? event.target.closest(".photo-year-chip") : null;
    if (!chip) return;
    var target = document.getElementById(chip.getAttribute("href").slice(1));
    if (!target) return;
    event.preventDefault();
    pinTo(target);
    target.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
    if (history.replaceState) history.replaceState(null, "", chip.getAttribute("href"));
  });

  window.addEventListener("scroll", scheduleWheel, { passive: true });
  window.addEventListener("resize", scheduleWheel);
  if (typeof ResizeObserver === "function" && gallery) new ResizeObserver(scheduleWheel).observe(gallery);
  renderWheel();
})();
