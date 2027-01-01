$(document).ready(function () {
  // add toggle functionality to abstract, award and bibtex buttons
  $("a.abstract").click(function () {
    $(this).parent().parent().find(".abstract.hidden").toggleClass("open");
    $(this).parent().parent().find(".award.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".bibtex.hidden.open").toggleClass("open");
  });
  $("a.award").click(function () {
    $(this).parent().parent().find(".abstract.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".award.hidden").toggleClass("open");
    $(this).parent().parent().find(".bibtex.hidden.open").toggleClass("open");
  });
  $("a.bibtex").click(function () {
    $(this).parent().parent().find(".abstract.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".award.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".bibtex.hidden").toggleClass("open");
  });
  $("a").removeClass("waves-effect waves-light");

  // Make Jekyll Scholar quote blocks navigate to the cited publication entry.
  $("blockquote:has(cite a.citation[href^='#'])").each(function () {
    const quoteBlock = $(this);
    const citationLink = quoteBlock.find("cite a.citation[href^='#']").first();
    const citationTarget = citationLink.attr("href");

    if (!citationTarget) {
      return;
    }

    const targetId = citationTarget.slice(1);
    const localTarget = targetId ? document.getElementById(targetId) : null;
    const targetHref = localTarget ? citationTarget : `/publications/${citationTarget}`;

    quoteBlock
      .addClass("publication-quote-link")
      .attr("role", "link")
      .attr("tabindex", "0")
      .attr("data-publication-href", targetHref)
      .on("click", function (event) {
        if ($(event.target).closest("a").length) {
          return;
        }
        window.location.href = targetHref;
      })
      .on("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          window.location.href = targetHref;
        }
      });

    if (!localTarget) {
      citationLink.attr("href", targetHref);
    }
  });

  // A keyword under a paper searches the publication list for it.
  $(document).on("click", ".keyword-tag", function (event) {
    event.preventDefault();
    const searchBox = document.getElementById("bibsearch");
    if (!searchBox) return;
    searchBox.value = $(this).text().trim();
    searchBox.dispatchEvent(new Event("input", { bubbles: true }));
    document.getElementById("bibsearch-summary").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  // bootstrap-toc
  if ($("#toc-sidebar").length) {
    // remove related publications years from the TOC, except on the publications page itself
    $(".publications h2").each(function () {
      if ($(this).closest(".publications-page").length) {
        // scrollspy cannot follow an id that starts with a digit
        this.id = "y" + $(this).text().trim();
      } else {
        $(this).attr("data-toc-skip", "");
      }
    });
    // list sections only, not the graph, timeline, project card and person names
    $(".collabo-title, .pj-gantt-title, .pj-card-title, .person-name").attr("data-toc-skip", "");
    var navSelector = "#toc-sidebar";
    var $myNav = $(navSelector);
    Toc.init($myNav);

    // Publications span 30 years: fold them into decades. Only the decade being
    // read is open, the same way the sidebar opens nested headings elsewhere.
    if ($(".publications-page").length) {
      const $list = $myNav.children("ul").addClass("toc-decades");
      const decades = {};
      $list.children("li").each(function () {
        const $link = $(this).children("a");
        const name = $link.text().trim().slice(0, 3) + "0s";
        if (!decades[name]) {
          const $decade = $("<li></li>").append($('<a class="nav-link"></a>').attr("href", $link.attr("href")).text(name));
          decades[name] = $('<ul class="nav navbar-nav"></ul>').appendTo($decade);
          $list.append($decade);
        }
        decades[name].append(this);
      });
    }
    $("body").scrollspy({
      target: navSelector,
      // Count a section as current once its heading sits just below the fixed navbar.
      offset: 90,
    });

    // Jump below the fixed navbar. The address is replaced without a hashchange
    // event, because the publication search treats a new hash as a search term.
    let settleTimer;
    const stopSettling = () => clearInterval(settleTimer);
    $(window).on("wheel touchstart keydown mousedown", stopSettling);
    $(document).on("click", navSelector + " .nav-link", function (event) {
      const target = document.getElementById(this.getAttribute("href").slice(1));
      if (!target || event.isDefaultPrevented()) return;
      event.preventDefault();
      target.style.scrollMarginTop = $("#navbar").outerHeight() + 16 + "px";
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", this.getAttribute("href"));

      // Images that load on the way push the section down. Once the scroll has
      // stopped, line it up again, unless the reader has started to scroll.
      stopSettling();
      const deadline = Date.now() + 5000;
      let lastY = null;
      settleTimer = setInterval(function () {
        if (Date.now() > deadline) return stopSettling();
        const offTarget = Math.abs(target.getBoundingClientRect().top - parseFloat(target.style.scrollMarginTop)) > 2;
        if (window.scrollY === lastY && offTarget) {
          target.scrollIntoView({ behavior: "instant", block: "start" });
        }
        lastY = window.scrollY;
      }, 150);
    });

    // Keep the current entry visible when the list is taller than the window.
    $(window).on("activate.bs.scrollspy", function () {
      const nav = $myNav[0];
      const link = $myNav.find(".nav-link.active").last()[0];
      if (!link || nav.scrollHeight <= nav.clientHeight) return;
      const offset = link.getBoundingClientRect().top - nav.getBoundingClientRect().top;
      nav.scrollTop += offset - nav.clientHeight / 2;
    });
  }

  // add css to jupyter notebooks
  const cssLink = document.createElement("link");
  cssLink.href = "../css/jupyter.css";
  cssLink.rel = "stylesheet";
  cssLink.type = "text/css";

  let jupyterTheme = determineComputedTheme();

  $(".jupyter-notebook-iframe-container iframe").each(function () {
    $(this).contents().find("head").append(cssLink);

    if (jupyterTheme == "dark") {
      $(this).bind("load", function () {
        $(this).contents().find("body").attr({
          "data-jp-theme-light": "false",
          "data-jp-theme-name": "JupyterLab Dark",
        });
      });
    }
  });

  // trigger popovers
  $('[data-toggle="popover"]').popover({
    trigger: "hover",
  });
});
