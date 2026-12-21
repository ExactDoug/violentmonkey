# Plan and status

What each issue covers, and whether it is open, is on the
[issue tracker](https://github.com/ExactDoug/violentmonkey/issues). This file holds the order of
work, the decisions, and the sync history.

## Current state (2026-12-21)

- `master` is on Violentmonkey **2.50.7, an upstream beta**. The owner accepted the beta by merging
  PR #10, to get MCP agent access before upstream has a stable release with it.
- The 2.50.7 builds passed every automated check. Trying them in a browser is #11.

## Next

1. **#11:** load the 2.50.7 build and confirm MCP pairing.
2. **Return to a stable release.** When upstream publishes a stable release that includes MCP
   (later than 2.50.0), sync to it. No date for one was known on 2026-12-21.

Only if the fork is ever published in a browser store: **#5**, the Firefox extension ID.

## Sync history

| Date merged | Upstream version | PR | Notes |
|---|---|---|---|
| 2026-09-08 | 2.49.0 | #7 | Branding became a build step; Chrome/Edge build added. Small icons followed in #8 |
| 2026-12-14 | 2.50.0 stable | #9 | Extension name fixed in languages that translate it |
| 2026-12-21 | 2.50.7 beta | #10 | MCP agent access; link guard fixed for Japanese |
