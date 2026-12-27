# dev-assets

Development-only assets. NOT published (package.json "files" ships only lib/).

- `node_modules/` — fetched by npm; includes a prebuilt `node-pty` (needs the
  1.2.0-beta.15 prebuild for Windows) so the behavior tests exercise a real PTY.
- `@xterm/xterm` + `@xterm/addon-fit` — UMD dists copied into `../lib/assets/`
  for the self-hosted terminal page.

Running the dev tests requires `../node_modules` to resolve to this folder so
`lib/engine.js` can lazily `require('ssh2')` etc. On Windows create a junction:

    mklink /J ..\node_modules .\node_modules

then, from the package root:

    node dev-assets/smoke-test.cjs
    node dev-assets/behavior-test.cjs
    node dev-assets/crash-test.cjs

Remove the junction afterwards (`rmdir ..\node_modules`).

## crash-test.cjs

Regression test for the 0.1.8 fix: `ssh2` emits `'error'` twice on a failed
handshake, and a single `once("error")` leaves the second one unhandled — which
kills the DSH host process. The test starts a TCP server that accepts the
connection but never sends an SSH banner, then drives `runCommand`, the
interactive session and `sftpList` against it and reports how many uncaught
exceptions escaped. Pass an alternative lib directory as the first argument to
run the same test against another build:

    node dev-assets/crash-test.cjs path/to/other/lib

`DSH_CRASH_TEST_NO_HANDLER=1` skips the `uncaughtException` net, which proves
the failure is fatal rather than merely reported.

## client-contract-test.cjs

Static contract check for the browser bundle. It asserts the client registers
`plugins.bundle.config` and `plugins.row.config` with the package name and
`<package>#<row id>` keys, and no longer registers the official `plugins.item`
slot. It only reads `lib/client.js`, `package.json` and `cordis.patch.yml`, so no
node_modules junction is needed:

    node dev-assets/client-contract-test.cjs
