
"use strict";

const SESSION_MS = 15 * 60 * 1000;
const ALARM_NAME = "intentional-youtube-check";

let updatePromise = null;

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

    // An expired waiting period starts a 15-minute session.
    if (waitingUntil && waitingUntil <= now) {
      await browser.storage.local.set({
        unlockedUntil: now + SESSION_MS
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
