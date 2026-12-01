"use strict";

const WAIT_MS = 5 * 60 * 1000;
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

    if (data.unlockedUntil && data.unlockedUntil <= now) {
      await browser.storage.local.remove("unlockedUntil");
    }

    if (data.waitingUntil && data.waitingUntil <= now) {
      const latest = await browser.storage.local.get([
        "waitingUntil",
        "unlockedUntil"
      ]);

      if (
        latest.waitingUntil &&
        latest.waitingUntil <= now &&
        !latest.unlockedUntil
      ) {
        await browser.storage.local.set({
          unlockedUntil: now + SESSION_MS
        });

        await browser.storage.local.remove("waitingUntil");
      }
    }
  })().finally(() => {
    updatePromise = null;
  });

  return updatePromise;
}

function startAlarm() {
  browser.alarms.create(ALARM_NAME, {
    periodInMinutes: 0.5
  });
}

browser.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    updateState().catch(console.error);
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

startAlarm();
updateState().catch(console.error);
