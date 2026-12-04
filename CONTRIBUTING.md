# Contributing to Mindful Gate

Thanks for wanting to help! 🎉 Mindful Gate is a small, dependency-free browser
extension, so contributing is easy: no build tools, no `npm install`, just a
browser and a text editor.

By participating, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

- **💬 Suggest a reflection question.** The easiest way to help. Use the
  [question suggestion form](https://github.com/kodercrish/mindful-gate/issues/new?template=reflection_question.yml).
- **🐛 Report a bug.** Use the [bug report form](https://github.com/kodercrish/mindful-gate/issues/new?template=bug_report.yml).
- **💡 Propose a feature.** Use the [feature request form](https://github.com/kodercrish/mindful-gate/issues/new?template=feature_request.yml).
  For anything big, please open an issue *before* writing code, so we can agree
  on the approach first.
- **🛠️ Fix or build something.** Issues labeled
  [`good first issue`](https://github.com/kodercrish/mindful-gate/labels/good%20first%20issue)
  are a great starting point.
- **📝 Improve the docs.** Typos, clearer install steps and better screenshots
  are all welcome.

Found a security problem? Please **don't** open a public issue. See [SECURITY.md](SECURITY.md).

## Development setup

1. Fork the repo on GitHub. Replace `YOUR_GITHUB_USERNAME` with your GitHub username, then clone your fork:
   ```bash
   git clone https://github.com/YOUR_GITHUB_USERNAME/mindful-gate.git
   cd mindful-gate
   ```
2. Open `chrome://extensions` (or `brave://extensions`), enable **Developer mode**,
   click **Load unpacked** and select the cloned folder.
3. After every code change, click **↻ reload** on the extension's card.
   Reload any open wait/settings pages too.

### Debugging tips

- **Background service worker:** on the extension card, click **service worker**
  to open its DevTools console.
- **Pages** (wait, settings, popup): right-click → **Inspect**.
- **Stored data:** in the service worker console run `await chrome.storage.local.get(null)`
- **Active timers:** `await chrome.alarms.getAll()`
- **Start fresh:** `await chrome.storage.local.clear()`, then reload the extension.

> 💡 While testing, set the **change delay** to something small like `0.05` hours
> (3 minutes), and use 1-minute wait/unlock times, so you aren't stuck waiting.

## How the code is organised

See the [project structure](README.md#project-structure) in the README. The
short version:

| Folder | Contents |
| --- | --- |
| `src/lib/` | Shared logic with no side effects. `rules.js` holds the stricter/looser rules; `questions.js` holds the reflection questions. |
| `src/background/` | The service worker: blocking, unlocking, alarms, pending changes, history. |
| `src/pages/` | The wait page, settings page and popup. |

## Project principles (please keep these)

1. **No dependencies, no build step.** Plain HTML, CSS and JavaScript
   (ES modules). Anyone should be able to read the code and load the folder.
2. **Data stays local.** No network requests, analytics or remote code. Ever.
3. **Pages only read storage. All writes go through the background.** Pages
   send a message (`src/lib/messages.js`); the background applies the rules.
   This is what makes the change delay impossible to bypass from a page.
4. **Stricter is instant, looser waits.** Any new setting must say which
   direction is "stricter" in `src/lib/rules.js` and go through `planChange()`.
5. **Friction, not force.** Mindful Gate nudges and reflects; it doesn't shame
   or punish. Keep the wording kind.
6. **Minimal permissions.** Don't add a permission unless there's no other way,
   and explain why in the PR.

## Adding a reflection question

Questions live in [`src/lib/questions.js`](src/lib/questions.js). A free-text question:

```js
{ id: "small-win", kind: "text", text: "What small win could you get in the next 15 minutes?" },
```

A multiple-choice question, optionally with follow-ups:

```js
{
  id: "energy",
  kind: "choice",
  text: "How's your energy right now?",
  choices: [
    { label: "Low", followUp: { id: "energy-low", kind: "text", text: "What would recharge you more than {site}?" } },
    { label: "Fine" },
  ],
},
```

- `id` must be unique. It's stored with the answers.
- `{site}` is replaced with the site's domain.
- Add general questions to the `ROTATING` list (one is picked per visit).
- Good questions are **short, kind, and point toward an action**.

## Code style

- ES modules, 2-space indentation, double quotes, semicolons.
- Small functions with clear names. Comments explain **why**, not what.
- Put user-provided text on the page with `textContent` or the `h()` helper
  (`src/pages/shared/dom.js`), **never** `innerHTML`.
- Use the colour tokens in `src/styles/common.css` (they handle dark mode)
  instead of hard-coded colours.
- Keep pure logic (no `chrome.*` calls) in `src/lib/` so it stays easy to test.

## Running tests

With Node.js 24, run from the repository root:

```sh
node --test tests/
```

The settings-rule tests use Node's built-in runner and need no npm dependencies.

## Testing your change

Before opening a PR, also check the parts your change touches in **Chrome or Brave**:

- [ ] Opening a listed site shows the wait page; other sites load normally
- [ ] The countdown pauses when you switch tabs or windows
- [ ] Reflection questions work (text, choices, follow-ups) and Continue only
      appears when both the timer and questions are done
- [ ] Continuing unlocks the site; when time runs out, open tabs return to the wait page
- [ ] Stricter changes apply instantly; looser ones show up as pending
- [ ] The popup shows the right status, and **Lock now** works
- [ ] No errors in the service worker or page consoles
- [ ] Looks right in both light and dark mode

## Submitting a pull request

1. Create a branch: `git checkout -b fix/timer-pause` or `feat/weekly-stats`
2. Make focused commits with clear messages, e.g. `Fix countdown not pausing on window blur`
3. Push to your fork and open a pull request against `main`
4. Fill in the PR template: what changed, why, and how you tested it
5. Screenshots or a short GIF are very welcome for anything visual

Keep PRs small and focused. One fix or feature per PR is much easier to review.

## Versioning & releases

The project follows [Semantic Versioning](https://semver.org/). The maintainer
bumps `"version"` in `manifest.json` and publishes releases, so you don't need
to change the version in your PR.

---

Questions? Open an issue. There are no silly questions. 💜
