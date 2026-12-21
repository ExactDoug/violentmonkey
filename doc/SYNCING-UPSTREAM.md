# Syncing this fork with upstream Violentmonkey

This repository is a fork of [violentmonkey/violentmonkey](https://github.com/violentmonkey/violentmonkey),
rebranded as **Exact Scripts**. Upstream owns the engine; we own the branding and nothing else.

## The rule that keeps syncs cheap

**Never edit an upstream-maintained file to apply branding.**

Branding is a build-time overlay (`scripts/brand.js` + `brand.config.js`) that rewrites the
*built* output in `dist/` and `dist-mv3/`. It touches no upstream source, so upstream's
constant churn in `_locales/**` can never conflict with us.

The complete fork delta against upstream is:

| File | Kind | Why |
|---|---|---|
| `brand.config.js` | new | Brand name and optional manifest overrides |
| `scripts/brand.js` | new | Post-build rename across all locales |
| `doc/SYNCING-UPSTREAM.md` | new | This file |
| `.gitattributes` | new | Forces LF; prevents the CRLF phantom-diff failure |
| `src/resources/icon{,-beta}.{png,svg}` | replaced | Exact logo |
| `src/resources/icon-small.png` | new | Square monogram for sizes < 128px (see below) |
| `test/common/brand.test.js` | new | Tests for the rename and its link guard |
| `CLAUDE.md`, `PLAN.md` | new | Brief for agents, and the fork's status |
| `gulpfile.js` | ~30 lines | Wires `rebrand` into `dev`/`build`/`watch`; small-icon source in `createIcons` |
| `.gitignore` | 2 lines | `.worktrees/`, `/dev-resources/` |

That is the whole fork. If this table grows, push back — a new entry is a new
conflict every sync, and branding almost never needs one.

`gulpfile.js` is the only upstream file we patch with real logic, so it is the
one place a sync can genuinely conflict. Both patches are small and localized:
a two-line `rebrand` wiring, and a `createIcons` that picks its source image
based on size. If upstream rewrites `createIcons`, take theirs and re-apply the
`brand.iconSmall` branch on top.

## Icons

`src/resources/icon.png` is the full Exact wordmark. It is legible at 128px and
nowhere near it below that, so `createIcons` renders every smaller size from
`src/resources/icon-small.png` — the red checkmark from the logo, extracted and
squared. Set `brand.iconSmall` to `null` to fall back to upstream's behaviour of
deriving all sizes from a single image.

Regenerating the monogram is a manual step; it was cut from the wordmark once and
committed. If the brand artwork changes, re-cut it as a square, transparent PNG
that fills ~96% of its canvas (looser framing thins the stroke to near-invisible
at 16px) and check the result at true size, including the grayscale `b` variants
— `browser_action` uses those, not the colour ones.

## Doing a sync

Base the branch on a release **tag**, not on the moving tip of `upstream/master`, so the
build can be reproduced. Then merge `master` into it, which re-applies the delta above:

```sh
git fetch upstream --tags
git worktree add .worktrees/upstream-sync -b chore/sync-upstream-<ver> v<ver>
cd .worktrees/upstream-sync
git merge --no-commit --no-ff master
git checkout v<ver> -- package.json     # expect a version conflict; keep upstream's side
git diff --cached --stat v<ver>         # must list only the files in the table above
git commit
```

Then install and build:

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm build          # MV2  -> dist/       (Firefox)
corepack pnpm build:mv3      # MV3  -> dist-mv3/   (Chrome / Edge)
```

Commit before the final build: the version label includes the commit. Verify the build (see
"Verifying a build"), push, and open the PR **on this fork**. In a fork, `gh` can pick
upstream, so always name the repository:

```sh
gh pr create --draft --repo ExactDoug/violentmonkey --base master
```

**Stable or beta.** Upstream marks beta versions as prereleases on GitHub, and `package.json`
has a `beta` field. Moving the fork from a stable release to a beta is the owner's decision,
so say so in the PR. A beta build is named "Exact Scripts BETA", because upstream hardcodes
the suffix.

**After the merge:**

- Copy `dist-mv3/` and `dist/` out of the worktree before removing it. They are ignored by
  git, so `git worktree remove` deletes them without a warning.
- Expect up to two failed runs on `master`: CI at its "Upload to Transifex" step, and the
  "Upload translations to Transifex" workflow. Both need upstream's Transifex token, which
  this fork doesn't have. In the CI run, check that "Test & Build" passed.

## Toolchain

Upstream asks for **Node >= 25** (`engines` in `package.json`) and **pnpm** (enforced by
`preinstall: only-allow pnpm`). pnpm did not enforce the Node version for v2.50.7: install,
tests and both builds passed on Node 24.20 as well as on Node 26 in CI.
`npm install` or `yarn install` will be rejected, and running one anyway corrupts
`pnpm-lock.yaml`.

```sh
nvm use 24                   # or newer
corepack enable
corepack pnpm install
```

## MV2 vs MV3 — which build goes where

Chrome and Edge have disabled Manifest V2. **Chromium browsers require the MV3 build.**

| Browser | Build | Output |
|---|---|---|
| Chrome, Edge | `pnpm build:mv3` | `dist-mv3/` |
| Firefox | `pnpm build` | `dist/` |

MV3 requires **Chrome/Edge 135+** (it depends on `chrome.userScripts.execute`).

### Required post-install step on Chrome/Edge

MV3 userscript managers cannot inject anything until the user grants a browser-level
permission. After loading the extension:

1. Open `edge://extensions` (or `chrome://extensions`)
2. Find **Exact Scripts** → **Details**
3. Turn **Allow User Scripts** **on**
4. Confirm **Site access** is *On all sites*
5. Reload any affected tab

Without this, scripts are listed in the dashboard but never run. This is a Chromium
platform requirement, not a bug — every MV3 userscript manager (Tampermonkey included)
needs it.

## Loading a new build

An unpacked extension's ID comes from the path of the folder it was loaded from, and its
scripts and settings belong to that ID. Loading from another folder, or from another spelling
of the same path (`\\wsl$\...` and `\\wsl.localhost\...` are different), gives an extension
with no scripts. So replace the files in place:

1. In Settings, use **Export to zip** to back up the scripts.
2. In the extension's **Details**, note the folder it was loaded from.
3. Keep a copy of the old build, then put the new one in that same folder:
   ```sh
   cp -a dist-mv3 dist-mv3-<old>
   rsync -a --delete dist-mv3-<new>/ dist-mv3/
   ```
4. Click **Reload** on the existing card. Don't remove it or use "Load unpacked".
5. Check the two permissions above, the version, and that every script is still there.

Don't replace the files before the backup: the browser picks them up the next time it starts.

## MCP pairing

Agent access over MCP needs v2.50.1 or later, and v2.50.4 or later to remember the paired
server. The branding does not affect it. This comes from reading v2.50.7 and
`@violentmonkey/mcp` 0.4.0:

- The background script watches for a tab opening `https://violentmonkey.github.io/mcp_connect*`
  and takes the port and token from the address. It uses no extension ID,
  `externally_connectable` or content script.
- The server accepts any browser extension's origin, not one particular ID.
- Site access must be "On all sites", or the extension doesn't see that page.
- A store copy of Violentmonkey in the same browser watches for the same page, so turn it off.

## Verifying a build

```sh
# Name was rebranded in the built locales, in every language
grep -h '"extName"' -A2 dist-mv3/_locales/*/messages.json | grep -c 'Exact Scripts'

# No upstream name leaked into user-visible strings
grep -rl 'Violentmonkey' dist-mv3/_locales/ || echo "clean"

# MV3 manifest shape
node -e "const m=require('./dist-mv3/manifest.json');
  console.log(m.manifest_version, m.minimum_chrome_version, !!m.background.service_worker)"
```

`scripts/brand.js` fails the build if upstream ever puts the capitalized product name
inside a URL, which a blind replace would turn into a dead link. If it fires, look at the
string first: in v2.50.7 it fired on Japanese prose that merely touched a link, because
Japanese has no spaces between words. The guard now matches only characters a URL can contain.

## What we deliberately do *not* rebrand

- `homepage_url` and `author` in the manifest still point at upstream. The code is
  upstream's and the MIT license requires the attribution be preserved; pointing the
  homepage at a nonexistent Exact URL would ship a dead link. Both are overridable in
  `brand.config.js` if that changes.
- The Firefox extension ID in `src/manifest.yml` is still upstream's. It must change
  before this is ever published to AMO, but it is harmless for internal sideloading.
