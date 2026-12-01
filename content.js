(() => {
  "use strict";

  const WAIT_MS = 5 * 60 * 1000;
  const ROOT_ID = "intentional-youtube-blocker";

  const prompts = [
    ["Lock in and make progress", "Spend 10 minutes on the task you have been putting off."],
    ["Move your body", "Take a short walk, stretch, or do a quick workout."],
    ["Learn something", "Read a few pages or practice a skill away from the feed."],
    ["Make something", "Write, draw, build, cook, or work on a personal project."],
    ["Reconnect", "Message someone you care about or have a real conversation."],
    ["Reset your mind", "Take a few slow breaths, journal, or step outside."]
  ];

  let lastUrl = location.href;
  let interval = null;
  let rendering = false;

  async function getState() {
    const data = await browser.storage.local.get([
      "waitingUntil",
      "unlockedUntil"
    ]);

    return {
      waitingUntil: Number(data.waitingUntil || 0),
      unlockedUntil: Number(data.unlockedUntil || 0)
    };
  }

  function formatTime(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  }

  function removeOverlay() {
    document.getElementById(ROOT_ID)?.remove();

    if (interval) {
      clearInterval(interval);
      interval = null;
    }
  }

  function makeButton(label, action) {
    const button = document.createElement("button");
    button.className = "iy-button";
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", action);
    return button;
  }

  async function render() {
    if (rendering) return;
    rendering = true;

    try {
      const state = await getState();
      const now = Date.now();

      if (state.unlockedUntil > now) {
        removeOverlay();
        return;
      }

      if (state.unlockedUntil && state.unlockedUntil <= now) {
        await browser.storage.local.remove("unlockedUntil");
      }

      if (state.waitingUntil) {
        showWaiting(state.waitingUntil);
        return;
      }

      showBlock();
    } finally {
      rendering = false;
    }
  }

  function createShell() {
    removeOverlay();

    const root = document.createElement("div");
    root.id = ROOT_ID;

    const panel = document.createElement("main");
    panel.className = "iy-panel";

    root.appendChild(panel);
    document.documentElement.appendChild(root);

    return panel;
  }

  function showBlock() {
    if (document.getElementById(ROOT_ID)) return;

    const panel = createShell();

    const eyebrow = document.createElement("div");
    eyebrow.className = "iy-eyebrow";
    eyebrow.textContent = "A MOMENT OF INTENTION";

    const title = document.createElement("h1");
    title.textContent = "Is this what you want to be doing right now?";

    const intro = document.createElement("p");
    intro.className = "iy-intro";
    intro.textContent = "Your attention is valuable. Before you press play, take a breath and choose where you want it to go.";

    const quote = document.createElement("blockquote");
    quote.textContent = "The secret of getting ahead is getting started.";

    const heading = document.createElement("h2");
    heading.textContent = "Try one of these instead";

    const list = document.createElement("div");
    list.className = "iy-ideas";

    prompts.forEach(([name, detail], index) => {
      const item = document.createElement("div");
      item.className = "iy-idea";

      const number = document.createElement("span");
      number.className = "iy-number";
      number.textContent = String(index + 1).padStart(2, "0");

      const copy = document.createElement("div");

      const strong = document.createElement("strong");
      strong.textContent = name;

      const small = document.createElement("p");
      small.textContent = detail;

      copy.append(strong, small);
      item.append(number, copy);
      list.appendChild(item);
    });

    const note = document.createElement("p");
    note.className = "iy-note";
    note.textContent = "If you came here with a purpose, that's okay. Make it intentional.";

    const actions = document.createElement("div");
    actions.className = "iy-actions";

    const wait = makeButton("Wait 5 minutes to unlock", async () => {
      wait.disabled = true;

      try {
        const state = await getState();
        const now = Date.now();

        if (
          state.unlockedUntil > now ||
          state.waitingUntil > now
        ) {
          await render();
          return;
        }

        if (state.unlockedUntil) {
          await browser.storage.local.remove("unlockedUntil");
        }

        await browser.storage.local.set({
          waitingUntil: now + WAIT_MS
        });

        await render();
      } catch (error) {
        console.error("Intentional YouTube:", error);
        wait.disabled = false;
      }
    });

    actions.appendChild(wait);

    const footer = document.createElement("p");
    footer.className = "iy-footnote";
    footer.textContent = "After the wait, YouTube will be available for 15 minutes.";

    panel.append(
      eyebrow, title, intro, quote, heading,
      list, note, actions, footer
    );
  }

  function showWaiting(until) {
    const panel = createShell();

    const eyebrow = document.createElement("div");
    eyebrow.className = "iy-eyebrow";
    eyebrow.textContent = "INTENTIONAL VIEWING";

    const title = document.createElement("h1");
    title.textContent = "Give yourself five minutes.";

    const description = document.createElement("p");
    description.className = "iy-intro";
    description.textContent = "You asked for access. Let the pause be a chance to decide what you actually came here to watch.";

    const timer = document.createElement("div");
    timer.className = "iy-timer";
    timer.setAttribute("aria-live", "polite");

    const status = document.createElement("p");
    status.className = "iy-note";

    function update() {
      const remaining = until - Date.now();

      if (remaining <= 0) {
        timer.textContent = "0:00";
        status.textContent = "Your viewing session is being prepared. Just a moment.";
        return;
      }

      timer.textContent = formatTime(remaining);
      status.textContent = "Use this time to stretch, get a glass of water, or write down what you want to find.";
    }

    panel.append(eyebrow, title, description, timer, status);

    update();
    interval = setInterval(update, 1000);
  }

  browser.storage.onChanged.addListener((changes, area) => {
    if (
      area === "local" &&
      (changes.waitingUntil || changes.unlockedUntil)
    ) {
      render();
    }
  });

  setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      render();
    }
  }, 700);

  render();
})();
