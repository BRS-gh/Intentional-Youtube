
"use strict";

const DEFAULT_WAIT_MINUTES = 5;
const DEFAULT_SESSION_MINUTES = 15;
const ALARM_NAME = "intentional-youtube-check";

let updatePromise = null;

async function getSettings() {
  const data = await browser.storage.local.get([
    "waitMinutes",
    "sessionMinutes"
  ]);

  const waitMinutes = Number(data.waitMinutes);
  const sessionMinutes = Number(data.sessionMinutes);

  return {
    waitMinutes:
      Number.isInteger(waitMinutes) &&
      waitMinutes >= 1 &&
      waitMinutes <= 60
        ? waitMinutes
        : DEFAULT_WAIT_MINUTES,

    sessionMinutes:
      Number.isInteger(sessionMinutes) &&
      sessionMinutes >= 1 &&
      sessionMinutes <= 120
        ? sessionMinutes
        : DEFAULT_SESSION_MINUTES
  };
}

function updateState() {
  if (updatePromise) return updatePromise;

  updatePromise = (async () => {
    const data = await browser.storage.local.get([
      "waitingUntil",
      "unlockedUntil"
    ]);

    const now = Date.now();
    const waitingUntil = Number(data.waitingUntil || 0);
    const unlockedUntil = Number(data.unlockedUntil || 0);

    // An active unlock session takes priority.
    if (unlockedUntil > now) {
      if (waitingUntil) {
        await browser.storage.local.remove("waitingUntil");
      }
      return;
    }

    // An expired unlock session returns YouTube to blocked mode.
    if (unlockedUntil) {
      await browser.storage.local.remove("unlockedUntil");
    }

    // An expired waiting period starts a session using saved settings.
    if (waitingUntil && waitingUntil <= now) {
      const settings = await getSettings();

      await browser.storage.local.set({
        unlockedUntil:
          now + settings.sessionMinutes * 60 * 1000
      });

      await browser.storage.local.remove("waitingUntil");
    }
  })().finally(() => {
    updatePromise = null;
  });

  return updatePromise;
}

function startAlarm() {
  browser.alarms.create(ALARM_NAME, {
    periodInMinutes: 1
  });
}

browser.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    updateState().catch(console.error);
  }
});

// Allow content scripts to request an immediate state update.
browser.runtime.onMessage.addListener((message) => {
  if (message && message.type === "IY_REFRESH_STATE") {
    return updateState();
  }
});

browser.runtime.onStartup.addListener(() => {
  startAlarm();
  updateState().catch(console.error);
});

browser.runtime.onInstalled.addListener(() => {
  startAlarm();
  updateState().catch(console.error);
});

browser.storage.onChanged.addListener((changes, area) => {
  if (
    area === "local" &&
    (changes.waitingUntil || changes.unlockedUntil)
  ) {
    updateState().catch(console.error);
  }
});

startAlarm();
updateState().catch(console.error);

