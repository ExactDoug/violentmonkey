# Exact Scripts (fork of Violentmonkey)

A public fork of [violentmonkey/violentmonkey](https://github.com/violentmonkey/violentmonkey),
rebranded as **Exact Scripts** and loaded unpacked in the owner's browsers. Upstream owns the
engine; the fork owns only the branding.

Status and what's next are not tracked here: see `PLAN.md` and the fork's GitHub issues.

## Where things are

| What | Where |
|---|---|
| How to sync, build, verify and load a build, and how MCP pairing works | `doc/SYNCING-UPSTREAM.md` |
| Phases, next step, sync history | `PLAN.md` |
| Upstream's own docs, not ours | `docs/`, `README.md`, `DEVELOPMENT.md`, `RELEASE.md` |

## Rules

- **Never edit an upstream-maintained file to apply branding.** Branding is applied to the built
  output by `scripts/brand.js` and `brand.config.js`. The full list of files the fork changes is
  in the sync guide; keep it short.
- **Work with the fork only.** Push only to `origin`, and pass `--repo ExactDoug/violentmonkey` to
  every `gh` command, because in a fork `gh` can pick upstream. Don't open issues or PRs upstream.
- **This repository is public.** Leave private project names, local paths and personal details out
  of commits, PRs and issues.
- Use `corepack pnpm`, never npm or yarn, which corrupt the lockfile.
- The pre-push hook runs lint and the full test suite, so a worktree needs its own install before
  its first push.
- **An unpacked extension's ID comes from its folder path.** Replace a build in place; loading it
  from anywhere else starts with no scripts.
