// Homepage hero: a swaying ship on a loop; a click turns the full film on or off.
(() => {
  const hero = document.querySelector(".hero-section");
  const loop = document.querySelector(".hero-loop");
  const film = document.querySelector(".hero-film");
  const play = document.querySelector(".hero-play");
  if (!hero || !loop || !film || !play) return;

  const start = (video) => video.play().catch(() => {});
  let on = false;
  let loading = false;
  let retries = 0;
  let resumeAt = 0;

  const setLoading = (value) => {
    loading = value;
    play.style.cursor = value ? "progress" : "";
  };

  const turnOn = () => {
    on = true;
    retries = 0;
    resumeAt = 0;
    setLoading(true);
    play.setAttribute("aria-pressed", "true");
    if (!film.getAttribute("src") || film.error) film.src = film.dataset.src; // nothing of the film is downloaded before the first click
    film.currentTime = 0;
    start(film);
  };

  const turnOff = () => {
    on = false;
    setLoading(false);
    play.setAttribute("aria-pressed", "false");
    hero.classList.remove("is-film");
    film.pause();
    start(loop);
  };

  // If streaming breaks off, reconnect and go on from the same moment.
  const rescue = () => {
    const time = film.currentTime || resumeAt;
    if (!on || retries >= 3) {
      film.removeAttribute("src"); // so the next click starts afresh
      turnOff();
      return;
    }
    retries += 1;
    resumeAt = time;
    setTimeout(() => {
      if (!on) return;
      film.src = film.dataset.src;
      film.currentTime = time;
      start(film);
    }, 500 * retries);
  };

  // The ship stays on screen until the film really has a picture to show.
  film.addEventListener("playing", () => {
    if (!on) return;
    setLoading(false);
    hero.classList.add("is-film");
    loop.pause();
  });
  film.addEventListener("ended", turnOff);
  film.addEventListener("error", () => film.getAttribute("src") && rescue());
  play.addEventListener("click", () => {
    if (loading) return; // a second, impatient click must not cancel the start
    if (on) turnOff();
    else turnOn();
  });

  loop.muted = true;
  start(loop);
})();
