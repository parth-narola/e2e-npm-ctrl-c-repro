# One Ctrl-C under `npm test` / `npx e2e run` is treated as two

Pressing Ctrl-C once while `e2e run` is started through npm (`npm test`, `npx e2e run`) prints both
"interrupted" and "interrupted again", and the run is force-stopped. Started directly, the same single
Ctrl-C stops gracefully.

npm forwards SIGINT to its child, and the terminal also sends SIGINT to the whole foreground process
group, so the e2e process receives two signals about 1 ms apart for one key press.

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

Tested on macOS (Node 24.19.0, npm 11.17.0).
