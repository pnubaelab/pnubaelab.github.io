(function () {
  var randomWideItemRatio = 0.05;
  var scheduledGrids = [];
  var pendingPlacements = new Map();
  var enteringCandidates = [];
  var pendingRevealItems = new Set();
  var revealFrame = null;
  var activeGrids = new Set();
  var dirtyGrids = new Set();
  var grids = Array.prototype.slice.call(document.querySelectorAll(".photo-masonry"));

  function isNearViewport(item, margin) {
    var rect = item.getBoundingClientRect();
    return rect.bottom >= -margin && rect.top <= window.innerHeight + margin;
  }
  var layoutFrame = null;
  var pendingLayoutRects = new WeakMap();
  var layoutCache = new WeakMap();
  var activeLayoutAnimations = new WeakMap();
  var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var layoutAnimationDuration = 520;

  function getLoadedItems(grid) {
    return Array.prototype.slice.call(grid.querySelectorAll(".grid-item.is-photo-loaded, .grid-item.is-photo-error"));
  }

  function captureLayoutPositions(grid) {
    if (pendingLayoutRects.has(grid) || reducedMotionQuery.matches) return;

    var positions = getLoadedItems(grid)
      .filter(function (item) {
        return isNearViewport(item, 0);
      })
      .map(function (item) {
        var rect = item.getBoundingClientRect();

        return {
          item: item,
          left: rect.left + window.scrollX,
          top: rect.top + window.scrollY,
        };
      });

    if (positions.length === 0) return;

    // Keep the current visual position before replacing an in-progress move
    // with the next layout transition.
    positions.forEach(function (position) {
      var activeAnimation = activeLayoutAnimations.get(position.item);

      if (activeAnimation) {
        activeAnimation.cancel();
        activeLayoutAnimations.delete(position.item);
      }
    });

    pendingLayoutRects.set(grid, positions);
  }

  function animateLayoutPositions(grid) {
    var positions = pendingLayoutRects.get(grid);
    pendingLayoutRects.delete(grid);

    if (!positions || reducedMotionQuery.matches) return;

    positions.forEach(function (position) {
      var item = position.item;

      if (!item.isConnected || !grid.contains(item) || !isNearViewport(item, 0) || typeof item.animate !== "function") return;

      var rect = item.getBoundingClientRect();
      var deltaX = position.left - (rect.left + window.scrollX);
      var deltaY = position.top - (rect.top + window.scrollY);

      if (Math.abs(deltaX) < 0.5 && Math.abs(deltaY) < 0.5) return;

      var animation = item.animate([{ translate: deltaX + "px " + deltaY + "px" }, { translate: "0px 0px" }], {
        duration: layoutAnimationDuration,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      });

      activeLayoutAnimations.set(item, animation);

      function clearFinishedAnimation() {
        if (activeLayoutAnimations.get(item) === animation) {
          activeLayoutAnimations.delete(item);
        }
      }

      animation.addEventListener("finish", clearFinishedAnimation, { once: true });
      animation.addEventListener("cancel", clearFinishedAnimation, { once: true });
    });
  }

  function stopLayoutAnimations() {
    document.querySelectorAll(".photo-masonry .grid-item").forEach(function (item) {
      var activeAnimation = activeLayoutAnimations.get(item);
      item.classList.remove("is-photo-entering");

      if (activeAnimation) {
        activeAnimation.cancel();
        activeLayoutAnimations.delete(item);
      }
    });

    pendingLayoutRects = new WeakMap();
  }

  function startEntering(item) {
    item.classList.remove("is-photo-pending-reveal");
    item.classList.add("is-photo-entering");
    item.addEventListener(
      "animationend",
      function () {
        item.classList.remove("is-photo-entering");
      },
      { once: true }
    );
  }

  function flushPendingReveals() {
    revealFrame = null;
    if (pendingRevealItems.size === 0) return;
    if (reducedMotionQuery.matches) {
      pendingRevealItems.forEach(function (item) {
        item.classList.remove("is-photo-pending-reveal");
      });
      pendingRevealItems.clear();
      return;
    }
    pendingRevealItems.forEach(function (item) {
      if (!item.isConnected) {
        pendingRevealItems.delete(item);
        return;
      }
      var rect = item.getBoundingClientRect();
      if (rect.bottom < 0) {
        pendingRevealItems.delete(item);
        item.classList.remove("is-photo-pending-reveal");
      } else if (rect.top <= window.innerHeight) {
        pendingRevealItems.delete(item);
        startEntering(item);
      }
    });
  }

  function scheduleRevealCheck() {
    if (pendingRevealItems.size === 0 || revealFrame !== null) return;
    revealFrame = window.requestAnimationFrame(flushPendingReveals);
  }

  function handleReducedMotionChange(event) {
    if (event.matches) {
      stopLayoutAnimations();
      flushPendingReveals();
    }
  }

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange);
  } else {
    reducedMotionQuery.addListener(handleReducedMotionChange);
  }

  function findOpenPlacement(card, occupied, minimumTop) {
    var best = null;
    var firstColumn = card.wideColumn === null ? 0 : card.wideColumn;
    var lastColumn = card.wideColumn === null ? occupied.length - card.columns : card.wideColumn;
    for (var column = firstColumn; column <= lastColumn; column += 1) {
      var intervals = [];
      for (var offset = 0; offset < card.columns; offset += 1) {
        intervals = intervals.concat(occupied[column + offset]);
      }
      intervals.sort(function (first, second) {
        return first.top - second.top;
      });
      var top = minimumTop || 0;
      var limit = Infinity;
      for (var index = 0; index < intervals.length; index += 1) {
        var interval = intervals[index];
        if (interval.top >= top + card.rows) {
          limit = interval.top;
          break;
        }
        top = Math.max(top, interval.bottom);
      }
      var waste = limit - top - card.rows;
      if (!best || top < best.top || (top === best.top && waste < best.waste)) {
        best = { card: card, column: column, top: top, waste: waste };
      }
    }
    return best;
  }

  function packOrder(order, columnCount) {
    var occupied = Array.from({ length: columnCount }, function () {
      return [];
    });
    var area = 0;
    var previousWideTop = -1;
    var placements = order.map(function (card) {
      area += card.rows * card.columns;
      var placement = findOpenPlacement(card, occupied, card.wideColumn === null ? 0 : previousWideTop + 1);
      if (card.wideColumn !== null) previousWideTop = placement.top;
      for (var offset = 0; offset < card.columns; offset += 1) {
        occupied[placement.column + offset].push({ top: placement.top, bottom: placement.top + card.rows });
      }
      return placement;
    });
    var height = 0;
    var gaps = 0;
    occupied.forEach(function (intervals) {
      intervals.sort(function (first, second) {
        return first.top - second.top;
      });
      var bottom = 0;
      intervals.forEach(function (interval) {
        gaps += interval.top - bottom;
        bottom = interval.bottom;
      });
      height = Math.max(height, bottom);
    });
    // Allow nearby swaps within one row so the planner can still close gaps.
    var chronologyCost = placements
      .slice()
      .sort(function (first, second) {
        return first.top - second.top || first.column - second.column;
      })
      .reduce(function (cost, placement, index) {
        return cost + Math.max(0, Math.abs(placement.card.index - index) - columnCount);
      }, 0);
    // Scale the remaining displacement by the full reverse-order distance and empty space against
    // the grid area. Count interior gaps twice since they interrupt the gallery.
    var maxDisplacement = Math.floor((order.length * order.length) / 2);
    var disorder = chronologyCost / Math.max(1, maxDisplacement);
    var gridArea = height * columnCount;
    var emptySpace = (gridArea - area + gaps) / Math.max(1, 2 * gridArea);
    var score = 0.55 * disorder + 0.45 * emptySpace;
    return { placements: placements, height: height, gaps: gaps, score: score, order: order };
  }

  function comparePlans(first, second) {
    return first.score - second.score || first.height - second.height || first.gaps - second.gaps;
  }

  function compactPlan(cards, columnCount) {
    // A single column already has no packing gaps; keep exact date order there.
    var best = packOrder(cards, columnCount);
    var movable = cards.filter(function (card) {
      return !card.priority && card.wideColumn === null;
    });
    if (columnCount === 1 || movable.length < 2) return best.placements;
    var orders = [
      movable.slice().sort(function (a, b) {
        return b.rows - a.rows || a.index - b.index;
      }),
      movable.slice().sort(function (a, b) {
        return b.rows * b.columns - a.rows * a.columns || a.index - b.index;
      }),
      movable.slice().sort(function (a, b) {
        return b.columns - a.columns || b.rows - a.rows || a.index - b.index;
      }),
      movable.slice().sort(function (a, b) {
        return b.columns - a.columns || a.rows - b.rows || a.index - b.index;
      }),
      movable.slice().reverse(),
    ];
    // Stable shuffled candidates broaden the search without shuffling DOM dates.
    for (var seed = 1; seed <= 6; seed += 1) {
      var shuffled = movable.slice();
      var random = seed * 2654435761;
      for (var index = shuffled.length - 1; index > 0; index -= 1) {
        random ^= random << 13;
        random ^= random >>> 17;
        random ^= random << 5;
        var swap = (random >>> 0) % (index + 1);
        var card = shuffled[index];
        shuffled[index] = shuffled[swap];
        shuffled[swap] = card;
      }
      orders.push(shuffled);
    }
    // Keep priority photos and alternating wide cards in their date slots.
    // Search only the remaining cards to fill the spaces around those anchors.
    orders.forEach(function (order) {
      var next = 0;
      var candidate = cards.map(function (card) {
        return card.priority || card.wideColumn !== null ? card : order[next++];
      });
      var plan = packOrder(candidate, columnCount);
      if (comparePlans(plan, best) < 0) best = plan;
    });
    var movableSlots = [];
    cards.forEach(function (card, index) {
      if (!card.priority && card.wideColumn === null) movableSlots.push(index);
    });
    // Bound local refinement so a dense year cannot monopolize the main thread.
    for (var attempt = 0; attempt < Math.min(24, movable.length * 2); attempt += 1) {
      var order = best.order.slice();
      var offset = attempt % (movable.length - 1);
      var first = movableSlots[offset];
      var second = attempt < movable.length - 1 ? movableSlots[offset + 1] : movableSlots[movable.length - 1 - offset];
      var card = order[first];
      order[first] = order[second];
      order[second] = card;
      var plan = packOrder(order, columnCount);
      if (comparePlans(plan, best) < 0) best = plan;
    }
    return best.placements;
  }

  function applyMasonry(grid) {
    grid.classList.add("is-masonry");
    var computedStyle = window.getComputedStyle(grid);
    var columnCount = parseInt(computedStyle.getPropertyValue("--photo-column-count"), 10);
    var rowHeight = parseFloat(computedStyle.getPropertyValue("grid-auto-rows"));
    var rowGap = parseFloat(computedStyle.getPropertyValue("row-gap")) || 0;
    if (!columnCount || !rowHeight || rowHeight <= 0) return;

    // Measure once at each card's final responsive width, never during search.
    var items = Array.prototype.slice.call(grid.querySelectorAll(".grid-item"));
    items.forEach(function (item) {
      item.style.removeProperty("grid-column");
      item.style.removeProperty("grid-row-start");
    });
    var wideIndex = 0;
    var cards = items.map(function (item, index) {
      var content = item.querySelector(".card") || item;
      var img = item.querySelector(".photo-img");
      return {
        item: item,
        index: index,
        priority: img && img.loading === "eager",
        wideColumn: columnCount >= 3 && item.classList.contains("grid-item--wide") ? (wideIndex++ % 2 === 0 ? 0 : columnCount - 2) : null,
        columns: columnCount > 1 && item.classList.contains("grid-item--wide") ? 2 : 1,
        rows: Math.max(1, Math.ceil((content.offsetHeight + rowGap) / (rowHeight + rowGap))),
      };
    });
    var key =
      [columnCount, rowHeight, rowGap, grid.clientWidth].join(":") +
      ":" +
      cards
        .map(function (card) {
          return card.rows + "x" + card.columns + ":" + card.wideColumn + (card.priority ? "p" : "");
        })
        .join(",");
    var cached = layoutCache.get(grid);
    var placements = cached && cached.key === key ? cached.placements : null;
    if (!placements) {
      placements = compactPlan(cards, columnCount);
      layoutCache.set(grid, { key: key, placements: placements });
    }
    placements.forEach(function (placement) {
      var item = placement.card.item;
      item.style.setProperty("--masonry-row-span", placement.card.rows);
      item.style.gridRowStart = placement.top + 1;
      item.style.gridColumn = placement.column + 1 + " / span " + placement.card.columns;
    });
    // Eager images cannot use sizes=auto. Once layout is known, account for
    // their exact width, including wide cards and responsive column changes.
    grid.querySelectorAll('.photo-img[loading="eager"][srcset]').forEach(function (img) {
      if (img.clientWidth > 0) img.sizes = Math.ceil(img.clientWidth) + "px";
    });
  }

  function scheduleMasonry(grid) {
    dirtyGrids.add(grid);
    if (!activeGrids.has(grid)) return;
    if (scheduledGrids.indexOf(grid) === -1) scheduledGrids.push(grid);
    if (layoutFrame !== null) return;

    layoutFrame = window.requestAnimationFrame(function () {
      var batch = scheduledGrids.slice();
      scheduledGrids = [];
      layoutFrame = null;

      enteringCandidates = [];
      // Capture each visible grid once before any image-completion writes.
      batch.forEach(captureLayoutPositions);
      batch.forEach(function (grid) {
        var placements = pendingPlacements.get(grid) || [];
        pendingPlacements.delete(grid);
        placements.forEach(function (placement) {
          placement();
        });
        applyMasonry(grid);
        animateLayoutPositions(grid);
        dirtyGrids.delete(grid);
      });
      // Read visibility after the final placement. Start onscreen develop
      // effects immediately and hold offscreen loaded photos until they scroll
      // into view so the reveal animation plays when the user actually sees them.
      if (!reducedMotionQuery.matches) {
        enteringCandidates.forEach(function (item) {
          var rect = item.getBoundingClientRect();
          if (rect.bottom >= 0 && rect.top <= window.innerHeight) {
            startEntering(item);
          } else if (rect.top > window.innerHeight) {
            item.classList.add("is-photo-pending-reveal");
            pendingRevealItems.add(item);
          }
        });
      }
      if (pendingRevealItems.size > 0) flushPendingReveals();
    });
  }

  function layoutAllMasonry() {
    // Clear stale desktop column constraints even in deferred sections so they
    // cannot widen the document when switching to a narrow viewport.
    if (window.matchMedia("(max-width: 768px)").matches) {
      document.querySelectorAll(".photo-masonry .grid-item").forEach(function (item) {
        item.style.removeProperty("grid-column");
        item.style.removeProperty("grid-row-start");
      });
    }
    grids.forEach(scheduleMasonry);
  }

  var resizeTimer;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layoutAllMasonry, 120);
  }

  function assignRandomWideItems() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".photo-masonry .grid-item"));

    items.forEach(function (item) {
      item.classList.remove("grid-item--wide");
    });

    var candidates = items.filter(function (item) {
      return item.querySelector(".photo-img");
    });

    if (candidates.length === 0) return;

    var fixedWideItems = candidates.filter(function (item) {
      return item.dataset.fixedWide === "true";
    });
    var randomCandidates = candidates.filter(function (item) {
      return item.dataset.fixedWide !== "true";
    });
    var randomWideItemCount = Math.min(randomCandidates.length, Math.round(candidates.length * randomWideItemRatio));

    fixedWideItems.forEach(function (item) {
      item.classList.add("grid-item--wide");
    });

    for (var index = randomCandidates.length - 1; index > 0; index -= 1) {
      var randomIndex = Math.floor(Math.random() * (index + 1));
      var currentItem = randomCandidates[index];
      randomCandidates[index] = randomCandidates[randomIndex];
      randomCandidates[randomIndex] = currentItem;
    }

    randomCandidates.slice(0, randomWideItemCount).forEach(function (item) {
      item.classList.add("grid-item--wide");
    });
  }

  function initializePhotoGrid(grid) {
    grid.querySelectorAll(".grid-item").forEach(function (item) {
      var img = item.querySelector(".photo-img");
      var isPlaced = false;

      item.setAttribute("aria-hidden", "true");

      function finishPlacement(stateClass) {
        if (isPlaced) return;

        isPlaced = true;

        if (img) {
          img.removeEventListener("load", revealLoadedPhoto);
          img.removeEventListener("error", revealErroredPhoto);
        }

        var placements = pendingPlacements.get(grid) || [];
        placements.push(function () {
          // Reveal in place: loading order must never change the date sequence.
          item.removeAttribute("aria-hidden");
          item.classList.add(stateClass);
          if (stateClass === "is-photo-loaded") enteringCandidates.push(item);
        });
        pendingPlacements.set(grid, placements);
        scheduleMasonry(grid);
      }

      function revealLoadedPhoto() {
        finishPlacement("is-photo-loaded");
      }

      function revealErroredPhoto() {
        finishPlacement("is-photo-error");
      }

      if (!img) {
        revealErroredPhoto();
        return;
      }

      img.addEventListener("load", revealLoadedPhoto, { once: true });
      img.addEventListener("error", revealErroredPhoto, { once: true });

      if (img.complete && img.naturalWidth > 0) {
        revealLoadedPhoto();
      } else if (img.complete) {
        revealErroredPhoto();
      }
    });

    // Leave distant sections in ordinary CSS grid flow. Intrinsic image
    // dimensions reserve their height without measuring cards or searching.
    scheduleMasonry(grid);
  }

  assignRandomWideItems();

  grids.forEach(function (grid) {
    initializePhotoGrid(grid);
  });

  if (typeof IntersectionObserver === "function") {
    var gridObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            activeGrids.add(entry.target);
            if (dirtyGrids.has(entry.target)) scheduleMasonry(entry.target);
          } else {
            activeGrids.delete(entry.target);
            getLoadedItems(entry.target).forEach(function (item) {
              var animation = activeLayoutAnimations.get(item);
              if (animation) animation.cancel();
              activeLayoutAnimations.delete(item);
              item.classList.remove("is-photo-entering");
            });
          }
        });
      },
      { rootMargin: "600px 0px" }
    );
    grids.forEach(function (grid) {
      gridObserver.observe(grid);
      // Start the first screen without waiting for the observer's first callback.
      if (isNearViewport(grid, 600)) {
        activeGrids.add(grid);
        scheduleMasonry(grid);
      }
    });
  } else {
    grids.forEach(function (grid) {
      activeGrids.add(grid);
      scheduleMasonry(grid);
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopLayoutAnimations();
    else {
      activeGrids.forEach(scheduleMasonry);
      scheduleRevealCheck();
    }
  });

  window.addEventListener("scroll", scheduleRevealCheck, { passive: true });
  window.addEventListener("resize", onResize);
  window.addEventListener("load", layoutAllMasonry);
})();
