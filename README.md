<div align="center">

<img src="icons/icon128.png" alt="Mindful Gate icon" width="96" height="96">

# Mindful Gate

**A browser extension that puts a pause between you and distracting sites.**

Before YouTube (or any site you list) opens, you wait, and you answer a few honest questions.
Most of the time, you'll close the tab yourself.

![Manifest V3](https://img.shields.io/badge/Manifest-V3-5a55d6)
![Chrome](https://img.shields.io/badge/Chrome-supported-2c8a4d?logo=googlechrome&logoColor=white)
![Brave](https://img.shields.io/badge/Brave-supported-2c8a4d?logo=brave&logoColor=white)
![No tracking](https://img.shields.io/badge/data-stays%20on%20your%20device-6a6a7c)
![License: MIT](https://img.shields.io/badge/license-MIT-6a6a7c)

### [⬇️ Download Mindful Gate (.zip)](https://github.com/kodercrish/mindful-gate/releases/latest/download/mindful-gate.zip)

Free, open source, no account, no servers. [Installation guide ↓](#-installation) · [All releases](https://github.com/kodercrish/mindful-gate/releases)

</div>

---

<p align="center">
  <img src="docs/screenshots/wait-page.png" alt="The wait page: a countdown, your own stats, and a reflection question" width="400">
  &nbsp;
  <img src="docs/screenshots/reflection-summary.png" alt="After answering, your answers are shown back to you and closing the tab is the main button" width="400">
</p>

## ✨ Why

Blocking a site outright usually fails: you just disable the blocker. Mindful Gate takes a gentler approach that works with how habits form. It **adds friction and a moment of reflection** at the exact second you reach for a distraction on autopilot.

## 🧭 Features

- **⏳ Wait before opening.** Each listed site has its own wait time. The countdown **only runs while you're looking at the tab**: switch away and it pauses; close the tab and it starts over.
- **🪞 Reflection questions** while you wait, one at a time:
  - *"Why are you opening youtube.com right now?"*
  - *"Have you finished what you decided to do today?"* (with follow-ups like *"What's the very next small step?"*)
  - *"What are your plans for the rest of today?"*
  - plus one rotating question (*"What are you feeling right now?"*, *"Will this matter to you tomorrow?"*, …) so it never turns into autopilot itself.
- **📊 A mirror of your own behavior.** *"Attempt #4 today · you turned back 2 times"* and *"Last time you continued, your reason was: '…'"*.
- **🚪 Closing is the easy option.** After you've answered, *"I'll close this tab"* becomes the main button, and you get a small 👏 for turning back.
- **🔓 Timed access.** After waiting, the site stays open for the unlock time you chose. When it runs out, every open tab of that site goes back to the wait page, including in-page navigation on sites like YouTube.
- **🔐 Rules that protect you from yourself.** Making things *stricter* applies instantly. Making things *looser* (removing a site, shorter wait, longer unlock, turning off questions) only takes effect after a **change delay** you set (24 hours by default). See [How changes work](#-how-changes-work).
- **🧘 Popup at a glance.** See which sites are open and for how long, and re-lock one early with **Lock now**.
- **🌗 Light & dark mode**, following your system theme.

<p align="center">
  <img src="docs/screenshots/settings.png" alt="Settings page: sites, change delay, reflection questions, recent reflections and pending changes" width="520">
</p>

## 📦 Installation

Mindful Gate isn't on the Chrome Web Store (yet), so you install it in **Developer mode**. It takes about two minutes and works the same on Windows, macOS and Linux.

### 1. Download and unzip

1. Click **[⬇️ Download Mindful Gate (.zip)](https://github.com/kodercrish/mindful-gate/releases/latest/download/mindful-gate.zip)**. This always gets the latest release.
2. Unzip it:
   - **Windows:** right-click the file → **Extract All…** → **Extract**
   - **macOS:** double-click the file
   - **Linux:** `unzip mindful-gate.zip`
3. **Move the unzipped `mindful-gate` folder somewhere permanent**, such as your `Documents` folder.

> ⚠️ The browser loads the extension *from this folder* every time it starts. If you delete or move the folder later, the extension stops working.

### 2. Load it into your browser

<details open>
<summary><b>Google Chrome</b></summary>

1. Open a new tab and go to **`chrome://extensions`**
2. Turn on **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked** (top-left).
4. Select the unzipped **`mindful-gate`** folder, the one that directly contains `manifest.json`.
5. Mindful Gate appears in the list. 🎉

</details>

<details open>
<summary><b>Brave</b></summary>

1. Open a new tab and go to **`brave://extensions`**
2. Turn on **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked**.
4. Select the unzipped **`mindful-gate`** folder, the one that directly contains `manifest.json`.
5. Mindful Gate appears in the list. 🎉

</details>

<details>
<summary><b>Other Chromium browsers (Edge, Vivaldi, Opera, Arc…)</b></summary>

These should work the same way, though they haven't been tested. Open the browser's extensions page (e.g. `edge://extensions`), enable **Developer mode**, and use **Load unpacked**.

Firefox and Safari are **not** supported.

</details>

### 3. Pin it and set it up

1. Click the **puzzle-piece icon** 🧩 in the toolbar, then the **pin** next to Mindful Gate, so the hourglass stays visible.
2. The **settings page opens automatically** on first install. You can always reopen it from the popup's **Settings** button.
3. **Set your change delay first.** While no sites are listed, every change applies instantly. Once you add a site, loosening the rules has to wait.
4. Add your first site, e.g. `youtube.com` with a 10-minute wait and 30 minutes of access.
   You can paste a full URL: `https://www.youtube.com/watch?v=abc` is saved as `youtube.com`. The rule covers `youtube.com` and its subdomains, such as `m.youtube.com`, not just the pasted page.
   Mindful Gate does not allow overlapping rules: you can add `youtube.com` or `m.youtube.com`, but not both.

**Optional:** to make it work in private windows too, open the extension's **Details** and enable **Allow in Incognito** (Brave: **Allow in Private**).

## 🔄 Updating

1. Download the [latest zip](https://github.com/kodercrish/mindful-gate/releases/latest/download/mindful-gate.zip) again. Check [Releases](https://github.com/kodercrish/mindful-gate/releases) to see what's new.
2. Replace the files **inside your existing folder** with the new ones, keeping the same folder name and location.
3. Go to `chrome://extensions` (or `brave://extensions`) and click the **↻ reload** icon on Mindful Gate.

> 💡 Your settings stay as long as the folder **path stays the same**. The browser identifies an unpacked extension by its location. If you load it from a different folder, it counts as a new extension and starts with empty settings.

## 🔐 How changes work

| Applies **instantly** (stricter) | Waits for the **change delay** (looser) |
| --- | --- |
| Adding a site | Removing a site |
| Longer wait time | Shorter wait time |
| Shorter unlock time | Longer unlock time |
| Longer change delay | Shorter change delay *(waits out the current delay)* |
| Turning reflection questions on | Turning reflection questions off |
| Cancelling a pending change | |

- Pending changes show up in Settings with a live countdown, and you can cancel them any time.
- A new request for the same setting replaces its pending change.
- With no sites listed, or a delay of 0, everything applies instantly.

## 🛡️ Privacy & permissions

**Everything stays on your device.** Mindful Gate has no servers, no analytics and no network requests. Your settings, unlock times and reflection answers live in the browser's local extension storage. Reflection history is automatically trimmed to the last 30 days, and you can clear it anytime from Settings.

| Permission | Why it's needed |
| --- | --- |
| `webNavigation` | Notice when a tab is about to open a site on your list |
| `tabs` | Send open tabs of a site back to the wait page when your time is up |
| `storage` | Save your settings, unlocks and reflections locally |
| `alarms` | Wake up at the right moment to re-lock a site or apply a pending change |

When installing, Chrome describes this as *"Read your browsing history"*. That's the standard wording for `webNavigation`/`tabs`. The extension only compares hostnames against your list and never stores or sends your browsing history.

## ❓ FAQ

<details>
<summary><b>Can't I just disable the extension?</b></summary>

Yes. No extension can stop you from turning it off. Mindful Gate is about **friction, not force**: it's built to catch the automatic, half-conscious reach for a distraction. Disabling it is a deliberate, conscious act, and that's exactly the kind of choice it wants you to make.

</details>

<details>
<summary><b>Chrome shows a "Disable developer mode extensions" warning</b></summary>

Some Chrome versions show this on startup for any extension loaded in Developer mode. Click **Keep** (or just close the bubble). It's a general warning about unpacked extensions, not a problem with Mindful Gate.

</details>

<details>
<summary><b>"Manifest file is missing or unreadable" when loading</b></summary>

You selected the wrong folder level. Pick the folder that **directly contains** `manifest.json`. Unzipping sometimes creates a folder inside another folder.

</details>

<details>
<summary><b>Does it work on my phone?</b></summary>

No. It only works in desktop browsers where it's installed. It can't affect apps like the YouTube mobile app.

</details>

<details>
<summary><b>Can I change the questions?</b></summary>

Yes. They're plain data in [`src/lib/questions.js`](src/lib/questions.js). Edit or add questions, then reload the extension.

</details>

## 🛠️ For developers

No build step, no dependencies: plain HTML, CSS and JavaScript (ES modules) on Manifest V3.

```bash
git clone https://github.com/kodercrish/mindful-gate.git
```

Load the cloned folder with **Load unpacked** as above. After editing code, click **↻** on the extension card.

### Project structure

```
manifest.json
icons/                      toolbar & store icons
docs/screenshots/           images used in this README
src/
  lib/                      shared logic, no side effects
    storage.js              the only code touching chrome.storage
    rules.js                stricter-vs-looser rules (pure functions)
    questions.js            reflection question bank
    stats.js                attempts / turned back / last reason
    domains.js              URL and domain parsing and matching
    time.js                 formatting
    messages.js             message types + send() helper
  background/               service worker (ES module)
    index.js                wires browser events to the modules below
    gate.js                 decides "locked?" and redirects tabs
    unlocks.js              unlock / lock now / relock alarms
    changes.js              apply now vs. hold as pending
    history.js              records visits and answers
    router.js               page → background message handling
    queue.js                runs storage writes one at a time
  pages/
    wait/                   wait page: countdown.js, reflection.js, wait.js
    options/                settings page
    popup/                  toolbar popup
    shared/dom.js           tiny DOM helpers
  styles/common.css         shared look (light + dark)
```

**One design rule:** pages only *read* storage. Every write goes through a message to the background service worker, which applies the rules in `rules.js`, so no page can bypass the change delay.

### Debugging

- **Background logs:** on the extension card, click **service worker** to open its DevTools.
- **Inspect stored data** (in that console): `await chrome.storage.local.get(null)`
- **Active timers:** `await chrome.alarms.getAll()`
- **Start fresh:** `await chrome.storage.local.clear()`, then reload the extension.

## 🤝 Contributing

Issues and pull requests are welcome! Ideas, bug reports and new reflection questions are all useful.

- 💬 **Easiest start:** [suggest a reflection question](https://github.com/kodercrish/mindful-gate/issues/new?template=reflection_question.yml)
- 🐛 [Report a bug](https://github.com/kodercrish/mindful-gate/issues/new?template=bug_report.yml) · 💡 [Request a feature](https://github.com/kodercrish/mindful-gate/issues/new?template=feature_request.yml)
- 🛠️ Want to code? Read the **[contributing guide](CONTRIBUTING.md)** and check issues labeled [`good first issue`](https://github.com/kodercrish/mindful-gate/labels/good%20first%20issue)

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). Found a security problem? See [SECURITY.md](SECURITY.md) and report it privately.

## 📄 License

[MIT](LICENSE). Free to use, modify and share.
