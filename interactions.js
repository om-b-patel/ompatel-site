const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const pile = document.querySelector(".pile");
const prints = [...pile.querySelectorAll(".print")];
const current = document.querySelector("#current-photo");
let moving = false;
pile.addEventListener("click", async () => {
  if (moving) return;
  moving = true;
  const top = prints.shift();
  if (!reduced.matches) {
    const animation = top.animate(
      [
        { transform: getComputedStyle(top).transform },
        { transform: "translate(-72%, -8%) rotate(-12deg)", opacity: 0 },
      ],
      { duration: 270, easing: "ease-in", fill: "forwards" },
    );
    await animation.finished;
    animation.cancel();
  }
  prints.push(top);
  prints.forEach((print, index) => {
    print.dataset.order = index;
    print.setAttribute("aria-hidden", String(index !== 0));
  });
  if (!reduced.matches) top.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360 });
  const front = prints[0];
  const place = [...pile.querySelectorAll(".print")].indexOf(front) + 1;
  current.textContent =
    front.querySelector("img").dataset.description + ", " + place + " of " + prints.length;
  moving = false;
});

const projects = document.querySelector(".projects");
const views = document.querySelectorAll("[data-view]");
for (const control of views) {
  control.addEventListener("click", () => {
    if (projects.dataset.layout === control.dataset.view) return;
    projects.dataset.layout = control.dataset.view;
    views.forEach((view) => view.setAttribute("aria-pressed", String(control === view)));
    if (!reduced.matches)
      projects.animate(
        [
          { opacity: 0.36, transform: "translateY(5px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 280 },
      );
  });
}

for (const link of document.querySelectorAll("[data-open]")) {
  const dialog = document.getElementById(link.dataset.open);
  link.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal)
      return;
    event.preventDefault();
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.querySelector(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

const copy = document.querySelector(".copy");
const statusText = document.querySelector(".result");
let clearStatus;
copy.addEventListener("click", async () => {
  clearTimeout(clearStatus);
  try {
    await navigator.clipboard.writeText(copy.dataset.address);
    copy.classList.add("copied");
    statusText.textContent = "Email copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector(".contact-row a").firstChild);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusText.textContent = "Email selected. Use Copy to save it.";
  }
  clearStatus = setTimeout(() => {
    copy.classList.remove("copied");
    statusText.textContent = "";
  }, 3000);
});

function setupFilm(launch) {
  const player = document.querySelector("#player");
  const film = player.querySelector("video");
  const playback = player.querySelector(".playback");
  launch.addEventListener("click", async () => {
    if (!player.showModal) {
      location.href = film.src;
      return;
    }
    player.showModal();
    playback.textContent = "";
    try {
      if (film.ended) film.currentTime = 0;
      await film.play();
    } catch (e) {
      if (player.open)
        playback.textContent = film.error
          ? "This browser couldn’t play the film. Open the original video below."
          : "Use the player controls to start the film.";
    }
  });
  film.addEventListener("playing", () => {
    playback.textContent = "";
  });
  player.addEventListener("close", () => film.pause());
  player.querySelector(".close").addEventListener("click", () => player.close());
  player.addEventListener("click", (e) => {
    if (e.target === player) player.close();
  });
}
const launch = document.querySelector(".film-link");
if (launch) setupFilm(launch);

const menuButton = document.querySelector(".nav-toggle");
const menu = document.getElementById("site-nav");
const compactNav = matchMedia("(max-width: 600px)");
function setMenu(expanded) {
  menuButton.setAttribute("aria-expanded", String(expanded));
  menuButton.setAttribute("aria-label", expanded ? "Close navigation" : "Open navigation");
}
const menuIsOpen = () => menuButton.getAttribute("aria-expanded") === "true";
menuButton.addEventListener("click", () => setMenu(!menuIsOpen()));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuIsOpen()) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener("click", (e) => {
  if (menuIsOpen() && !menuButton.contains(e.target)) setMenu(false);
});
document.addEventListener("focusin", (e) => {
  if (menuIsOpen() && !menuButton.contains(e.target) && !menu.contains(e.target)) setMenu(false);
});
compactNav.addEventListener("change", () => setMenu(false));
