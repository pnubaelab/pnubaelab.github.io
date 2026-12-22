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
  let rescued = false;

  const setLoading = (value) => {
    loading = value;
    play.style.cursor = value ? "progress" : "";
  };

  const turnOn = () => {
    on = true;
    setLoading(true);
    play.setAttribute("aria-pressed", "true");
    if (!film.src) film.src = film.dataset.src; // nothing of the film is downloaded before the first click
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

  // If streaming breaks off, download the whole film once and go on from the same moment.
  const rescue = async () => {
    const time = film.currentTime;
    if (rescued) {
      film.removeAttribute("src"); // so the next click starts afresh
      rescued = false;
      turnOff();
      return;
    }
    rescued = true;
    try {
      const response = await fetch(film.dataset.src);
      if (!response.ok) throw new Error(response.statusText);
      film.src = URL.createObjectURL(await response.blob());
      film.currentTime = time;
      if (on) start(film);
    } catch {
      rescue();
    }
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
