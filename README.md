# One Ctrl-C under `npm test` / `npx e2e run` can be treated as two

On macOS, pressing Ctrl-C once while `e2e run` is started through npm (`npm test`, `npx e2e run`) prints both
"interrupted" and "interrupted again", and the run is force-stopped. Started directly, the same single
Ctrl-C stops gracefully.

The terminal sends SIGINT to the whole foreground process group, and npm also forwards SIGINT to the
shell that runs the script. When that shell is bash (macOS's `/bin/sh`), bash replaces itself with the
command, so the e2e process receives both signals, about 1 ms apart, for one key press. With dash
(Debian/Ubuntu's `/bin/sh`), only one arrives and the run stops gracefully.

No browser or device is needed: the config uses an empty engine and the one test just waits 20 s.

## Steps

```sh
npm install
npm test           # wait a few seconds, then press Ctrl-C once
```

Compare with starting e2e directly:

```sh
./node_modules/.bin/e2e run --workers 1    # press Ctrl-C once
```

To see the two signals without e2e:

```sh
npm run count-signals    # press Ctrl-C once: prints SIGINT #1 and SIGINT #2
node count-signals.js    # press Ctrl-C once: prints SIGINT #1 only
```

## What I see

`e2e@0.26.1` (latest), `npm test` or `npx e2e run`:

```
interrupted: stopping the running test and tearing down (interrupt again to force)
interrupted again: tearing every worker down now
```

`e2e@0.27.0-nightly-20261219031729` (`npm install e2e@nightly`), same steps: also, the test that was
running is reported as skipped:

```
interrupted: stopping the running test and tearing down (interrupt again to force)
interrupted again: tearing every worker down now
   ↓ slow [run interrupted before execution]
```

Started directly, both versions print only the first line, and the test is reported as
`× slow (interrupted)`.

Expected: one Ctrl-C is one interrupt, whichever way e2e was started.

## Where it happens

| Setup | `npm test` | `npx e2e run` |
| --- | --- | --- |
| macOS, default `/bin/sh` (bash) | two signals | two signals |
| Debian, default `/bin/sh` (dash) | one signal | one signal |
| Debian, npm `script-shell` set to `/bin/bash` | two signals | one signal |
| Debian, `/bin/sh` linked to bash | two signals | two signals |

macOS: Node 24.19.0, npm 11.17.0. Debian: `node:24-slim` Docker image (Node 24.24.0, npm 11.21.3), with
Ctrl-C typed into a pseudo-terminal through `script`.
