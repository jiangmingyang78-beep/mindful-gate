# Security Policy

Mindful Gate runs inside your browser with access to your tabs and navigation
events, so security matters, even for a small project.

## Supported versions

Only the **latest release** receives security fixes. Please update to the
[newest version](https://github.com/kodercrish/mindful-gate/releases/latest)
before reporting.

## Reporting a vulnerability

**Please do not open a public issue for security problems.**

Report it privately through GitHub instead:

1. Go to the [**Security** tab](https://github.com/kodercrish/mindful-gate/security) of this repository.
2. Click **Report a vulnerability**.
3. Describe the problem, the steps to reproduce it, and its possible impact.

The report isn't public during review. Access follows [GitHub's security advisory permissions](https://docs.github.com/en/code-security/reference/permissions/repository-security-advisory).
You'll get a reply as soon as possible,
usually within a week. Once a fix is released, the advisory can be published
with credit to you (if you'd like).

## What counts as a security issue

For example:

- A web page or another extension being able to read or change Mindful Gate's
  settings, unlocks or reflection answers
- Any way for data to leave the browser (Mindful Gate makes no network requests by design)
- Code injection through user input (site names, reflection answers)
- Requested permissions being used beyond what the README describes

**Not** a security issue: being able to disable or remove the extension
yourself. That's by design; Mindful Gate adds friction, not force.
