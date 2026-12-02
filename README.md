# Intentional YouTube

Take back control of your attention.

Intentional YouTube is a Firefox extension by Intentional Tools (https://github.com/intentionaltools) designed to encourage mindful YouTube use through intentional interruptions and limited viewing sessions.

## Features

- Mindful interruption: A focus screen appears when visiting YouTube.
- Five-minute pause: Take a moment before accessing YouTube.
- Limited viewing: Unlock YouTube for a 15-minute session.
- Automatic re-blocking: Access is restricted again when the session expires.
- Shared sessions: Multiple YouTube tabs stay synchronized.
- Audio focus: YouTube video and audio elements are muted while access is blocked or waiting, with previous mute preferences restored during an unlocked session.

## How It Works

1. Visit YouTube and encounter the focus screen.
2. Choose to wait five minutes.
3. YouTube unlocks for 15 minutes.
4. When the session expires, the focus screen returns.

## Development

Developed by BRS-gh (https://github.com/BRS-gh)

Intentional YouTube was built and developed directly on Android using Termux (https://termux.dev/).

The development workflow includes:

- Android and Termux
- Node.js and npm
- Git and GitHub
- Android Debug Bridge (ADB)
- web-ext (https://extensionworkshop.com/documentation/develop/getting-started-with-web-ext/)
- Firefox for Android

Development, packaging, version control, and browser testing were carried out using command-line tools on Android.

### Open-Source Contribution Goals

This project is part of my ongoing journey into software development and open-source contribution.

I aim to contribute documentation, feedback, bug reports, and improvements to the tools that support my development workflow, including:

- Termux — Android terminal and Linux environment.
- Node.js — JavaScript runtime.
- web-ext — Firefox extension development tooling.
- Firefox — Open-source browser and extension platform.

These are future contribution goals, not claims of existing contributions.

## Privacy

The extension does not require an account. Its declared permissions are:

- "storage" — stores session timestamps locally.
- "alarms" — checks session timing.

The manifest declares no required data collection.

## Limitations

Audio control applies to YouTube page video and audio elements. It is not a universal Firefox tab-muting feature.

The extension has been manually tested in Firefox for Android. Broader device and browser testing is still needed.

## Project

- Product: Intentional YouTube
- Organization: Intentional Tools (https://github.com/intentionaltools)
- Developer: BRS-gh (https://github.com/BRS-gh)
- Tagline: Tools with Purpose
- Repository: Intentional-Youtube (https://github.com/intentionaltools/Intentional-Youtube)

## License

No license has been specified yet. Check the repository for licensing terms before redistributing or reusing this project.
