# Intentional YouTube

A Firefox Web Extension that  Encourages more Intentional Youtube use Through timed Focus Interruptions.

## Behavior
- Shows a full-screen focus interruption on YouTube.
- Starts a five-minute waiting period when the user chooses to unlock.
- Unlocks YouTube for 15 minutes after the wait.
- Re-blocks automatically when the session expires.
- Shares waiting/unlock state across YouTube tabs using `browser.storage.local`.
- Detects YouTube single-page URL navigation.

## Install in Firefox (temporary)
1. Open `about:debugging#/runtime/this-firefox`.
2. Choose **Load Temporary Add-on…**.
3. Select `manifest.json` from the extracted extension folder, or select the `.xpi` file.
4. Open YouTube in a tab.

Temporary add-ons are removed when Firefox restarts. For permanent distribution, sign the extension through Mozilla Add-ons.

## Files
- `manifest.json`: Firefox extension metadata and permissions.
- `content.js`: overlay, waiting timer, and unlock logic.
- `content.css`: overlay styling.

## Notes
This version does not mute browser tabs. It blocks the YouTube page with an overlay and stores timers locally in the browser. The five-minute wait and 15-minute viewing window are constants near the top of `content.js`.
