# Changelog

## 0.1.12 — 2026-12-27

### Fixed

- **The Remote SSH settings page was empty under “Plugins → Installed”.** DSH
  0.4.0-rc.1 renders an installed bundle's configuration from the keyed
  `plugins.bundle.config` slot (key: package name) and a bundle row's page from
  `plugins.row.config` (key: `<package name>#<row id>`). The client registered
  only `plugins.item`, which is now the official-plugin list, so the installed
  bundle's settings page had no configuration to show. The client now registers
  `Card` in both `plugins.bundle.config` and `plugins.row.config` and drops
  `plugins.item`. The keys are `dsh-remote-ssh-tools` and
  `dsh-remote-ssh-tools#dsh-remote-ssh-tools` (the package name and the row id
  in `cordis.patch.yml` are both `dsh-remote-ssh-tools`).

### Verified

- Live `Slots.listSubTree` on 0.4.0-rc.1 confirms both target slots are keyed
  and declare `PluginConfigViewProps` (`view: 'summary' | 'page'`, optional
  `form`), matching the existing `Card` component. The bundle key is the
  package name and the row key is the package name plus `#` plus the row id.
- `node dev-assets/client-contract-test.cjs` passes; a client factory replay
  probe registers both slots with the expected keys and no `plugins.item`
  registration.
- `dev-assets/smoke-test.cjs`, `behavior-test.cjs` and `crash-test.cjs` keep
  their previous passing exit codes.

### Note

- DSH 0.2/0.3 do not declare these two keyed slots, so the settings card does
  not mount there; the Agent tools and HTTP/WS routes are unchanged. The
  `engines.dsh` range stays `>=0.2.0-rc.1 <0.5.0-0`.

## 0.1.11 — 2026-12-27

### Fixed

- **DSH 0.4.0-rc.1 refused the bundle as `incompatible-version`.** The top-level
  `engines.dsh` read `>=0.2.0-rc.1 <0.4.0-0`, so the 0.4 line was rejected before
  the host could consider loading the plugin. The range is now
  `>=0.2.0-rc.1 <0.5.0-0`: 0.2.x and 0.3.x stay accepted, 0.4.0-rc.1 and 0.4.x
  are accepted, and 0.5.0 prereleases onward are rejected. The five host
  `peerDependencies` carry the same range for alignment; `engines.dsh` alone
  decides admission.

### Verified

- Against the running `0.4.0-rc.1`, the upgrade guides from `v0.3.0-rc.2` through
  `v0.4.0-alpha.3` contain no item that reaches a surface this plugin uses. The
  live contracts still provide `webServer.register`/`registerUpgrade` with
  `auth: 'anonymous'`, `systemPrompt.section`, `credentials.resolve/set/unset`
  (`resolve` answers `{ value, source }`, which `resolveRef()` already consumed),
  `slots.inject`/`register` with `locale` and `inject`, and `locale.register`/`bind`.
  The `plugins.item` slot is still declared.
- Loading the unchanged 0.1.10 code against the running `@deepseek-ai/dsh-tools`:
  `defineTool` accepts and registers all 13 SSH tools, the three HTTP routes and
  the WebSocket upgrade register, the state route answers 200 with the manifest
  version, and the client factory evaluates with
  `@deepseek-ai/dsh-client-ui-primitives` still exporting `Input`. The client
  half reaches `locale.register` (zh/en dictionaries) and `slots.register` for
  `plugins.item` with the shapes the live services declare.
- The host's `evaluatePluginCompatibility()` accepts the new manifest at
  `0.4.0-rc.1` and still accepts `0.2.0-rc.1` / `0.3.0-rc.2`, while rejecting
  `0.5.0-rc.1`. The old manifest reproduces the refusal at `0.4.0-rc.1` with
  `{"engines.dsh":">=0.2.0-rc.1 <0.4.0-0"}`.

## 0.1.10 — 2026-12-15

### Fixed

- **The DSH requirement now lives where DSH actually reads it.** `unmetRequirements()`
  in `@deepseek-ai/dsh-app-boot` reads the top-level `engines.dsh`; the nested
  `dsh.engines.dsh` was never consulted. Admission therefore rested on the
  `peerDependencies` fallback all along — which is why 0.1.8 was refused with five
  peer requirements rather than an `engines.dsh` mismatch. The range
  `>=0.2.0-rc.1 <0.4.0-0` is now in top-level `engines.dsh`, the ineffective nested
  block is removed, and the five host peers stay aligned at the same range. The host
  and dsh-plugin-sync evaluate the top-level field; the market reads top-level first
  and falls back to the nested one, so nothing depends on the removed block.

### Verified

- Against the running `0.3.0-rc.2`: top-level `engines.dsh` accepts 0.2.0-rc.1 through
  0.3.x and rejects 0.4.0 onward; the host's `unmetRequirements()` reports no unmet
  requirement, dsh-plugin-sync's `checkDeclarationCompatibility()` reports no
  incompatible plugin, and the previously active 0.1.9 build was confirmed loaded and
  working in the same runtime.

## 0.1.9 — 2026-12-14

### Fixed

- **DSH 0.3.0-rc.1 refused the whole bundle as `incompatible-version`.** `dsh.engines.dsh`
  read `>=0.2.0-rc.1 <0.3.0-0`, so the loader skipped the bundle entirely — no host
  tools, no Settings card, no terminal page — while `enabled` still said `true`. The
  range is now `>=0.2.0-rc.1 <0.4.0-0`: 0.2.x is still accepted, 0.3.0-rc.1 and 0.3.0
  are accepted, and 0.4.0 onward is still rejected.
- **The same narrowing in every host `peerDependencies` entry.** `dsh-tools`,
  `dsh-client-locale`, `dsh-client-ui-plugin-manager`, `dsh-client-ui-primitives` and
  `dsh-client-ui-slots` carried the identical `<0.3.0-0` ceiling. They are widened to
  `<0.4.0-0` so the two declarations cannot disagree again. Note that `engines.dsh`
  alone decides admission when present; the peers are kept consistent for readers and
  for hosts that consult them.
- **Every route depended on the host's route-auth default.** Since DSH 0.2.2-rc.2
  `webServer.register` / `registerUpgrade` default to `auth: 'required'`, so a handler
  written against the older implicit-public policy would start answering 503 (no token
  provider) or 401/403. All four registrations — the REST prefix, the terminal page, the
  asset prefix, and the terminal WebSocket upgrade — now declare `auth: 'anonymous'`
  explicitly. They keep authorizing themselves: the browser fence (loopback or
  `cfg.trustedHosts`) for all four, plus the per-session random token for the page and
  its WebSocket. The page is opened from a side-card iframe whose URL carries that
  session token, not a host credential, so `required` would have broken it.
- **The card reported a hardcoded version.** `getState()` answered the literal `0.1.8`,
  so the readout could not follow a release bump. It now reads `version` from
  the package manifest at load time and falls back to an empty string when the manifest
  is unreadable, keeping the API answering.

### Verified

- Against the running `0.3.0-rc.1`: `defineTool` and its mandatory
  `output { schema, render }`, `ctx.tools.register`, `systemPrompt.section({ name,
  order, text })`, `credentials.resolve/set/unset`, `slots.inject` + `slots.register`,
  the `plugins.item` slot, `locale.register/bind`, `ui.Input`, the
  `window.__ModuleLoader__.load` bundle wrapper, and every React API the client half
  calls are all present and unchanged. No `cordis_inspect` service, slot, or package
  subpath this plugin uses was removed between 0.2.x and 0.3.0-rc.1.
- Tool schemas stay inside the supported JSON Schema subset
  (type/oneOf/properties/required/additionalProperties/items/enum/const plus
  annotations); no unsupported keyword such as `pattern` or `$ref` is used.
- All five modules import cleanly, store CRUD works, and the fence still admits
  loopback, rejects an untrusted host, and honours `trustedHosts`.

### Note

- `client.js` keeps `require('@deepseek-ai/dsh-client-ui-primitives')` on the package
  root rather than `/client`. That root spelling is a compatibility commitment DSH
  pins by test (0.2.3-alpha.2 made these packages dynamic with `immediately: true`
  while keeping the browser's root `require` equivalent to `/client`). Switching to
  `/client` is the recommended specifier for new code, not a required migration.

## 0.1.8 — 2026-11-12

### Fixed

- **A failed SSH connection could kill the whole DSH host process.** `ssh2` emits
  `'error'` **twice** for a single failed handshake: first the readyTimeout error
  (`Timed out while waiting for handshake`, `level: 'client-timeout'`), then
  `Connection lost before handshake` (`level: 'protocol'`, `fatal: true`) when the
  underlying socket closes. Every connect site wired a single `once("error")`, so the
  first emit was consumed and the second had no listener left — and `node:events`
  turns an unhandled `'error'` into a fatal uncaught exception, which takes the host
  down with it. All three connect sites (`ssh_run`, the interactive session, SFTP) now
  install a permanent listener **before** `connect()` and settle `ready`/`error`
  through a guarded one-shot promise, so a listener exists for the whole client
  lifetime. Reproduced against a TCP server that accepts but never sends an SSH
  banner; before the fix the call killed the process, after it the call returns
  `ok:false` with the connection error and the process keeps running.
- **Failed SFTP connects leaked an ssh2 client.** `connectSftp()` threw out of the
  `ready` promise without tearing the client down, leaving a half-open connection
  (and its socket, and its keepalive timer) alive per failure. It is now destroyed on
  the error path.
- **A fatal SFTP protocol error was another unhandled `'error'`.** `ssh2` emits
  `'error'` on the SFTP stream itself (`doFatalSFTPError`) before destroying it; the
  stream had no listener, so the same fatal-exception path applied. Operation results
  still arrive through the per-call callbacks; the stream listener only stops the
  emit from escaping.

## 0.1.7 — 2026-11-01

### Fixed

- **The browser terminal page could not load — it died on a blank screen.** Every asset
  URL in `lib/assets/terminal.html` still carried the pre-0.1.2 route prefix
  `/dsh-remote-ssh/`, which stopped existing when 0.1.2 renamed the route to
  `/dsh-remote-ssh-tools`. The host answered `xterm.css`, `addon-fit.js` and
  `xterm.js` with an empty 404, so `window.Terminal` was undefined and the inline
  script threw `ReferenceError` at `new Terminal` — the script aborted before it ever
  attempted the WebSocket, which is why the page went blank instead of reporting an
  error. The stylesheet, both scripts and the WebSocket URL now use the current prefix.
- **`ssh_sftp_list` reported every entry as a directory.** The type came from
  `e.attrs.isDirectory`, which is a *method*, not a boolean — a function reference is
  always truthy, so directories and files both came back as `dir`. It now goes through
  `statName()` like the rest of the SFTP code, and `statName()` itself falls back to
  calling `isDirectory()` / `isFile()` when `mode` is absent, so both attribute shapes
  classify correctly.

## 0.1.6 — 2026-10-06

### Changed

- **Declared the DSH version this plugin actually requires.** `dsh.engines.dsh` was
  `>=0.1.1-rc.1`, a floor inherited from before the 0.2 slot change — the Market read it
  as "compatible" even on a 0.1.x host, where `plugins.item` does not exist and the
  Settings entry cannot mount. It is now `>=0.2.0-rc.1 <0.3.0-0`.
- `peerDependencies` now names the host packages the client half is built against:
  `@deepseek-ai/dsh-tools` moved to the same 0.2 range, and
  `dsh-client-locale` / `dsh-client-ui-plugin-manager` / `dsh-client-ui-primitives` /
  `dsh-client-ui-slots` were added. These are the declarations the Market intersects
  when it decides whether a plugin can be installed on the running DSH.

### Note

- The Market reads the requirement from either `engines.dsh` or `dsh.engines.dsh`
  (top-level wins) and conjoins it with every host peer; a version is "unknown" rather
  than "compatible" when nothing is declared, so declaring is strictly better than
  staying silent.

## 0.1.5 — 2026-10-06

### Fixed

- **The Plugins detail page rendered an empty body.** The component builds its content
  only while its collapsible card is open (`let body = null; if (open) {…}`) and lazily
  loads `/state` behind the same gate. The Plugins page renders it with `view="page"`
  and no `defaultOpen`, so `open` was false there: the loader never ran and the body
  stayed null — a title, a description and nothing else. Both gates now use an
  `expanded` flag that is true for that view, so the detail page loads its state and
  renders the profile list as intended (view="summary" and the standalone collapsible
  card are unchanged).

## 0.1.4 — 2026-10-06

### Fixed

- **Duplicate "远程 SSH" entry in Settings.** 0.1.3 revived the `plugins.item`
  registration while keeping the old `settings.section` page, so the plugin appeared
  twice: once in the Settings left navigation and once in the Plugins page. Only
  `plugins.item` is registered now — the section registration was there to compensate
  for the dead slot and is redundant.
- **The Plugins entry rendered its own header inside the page's header.** The Plugins
  page supplies the icon, title, back button and collapse chrome, and calls the
  registered component with `view="summary"` (list card: a one-line description) and
  `view="page"` (detail page: the configuration body only). The component rendered a
  full self-contained card with its own title in both, producing a second "远程 SSH"
  header. It now honours the `view` contract; the standalone collapsible card remains
  only for callers that pass no view.

### Note

- Being listed under **官方** in Settings → Plugins is expected, not a misconfiguration:
  the page composes that group from the in-box packages *plus every `plugins.item`
  registration*, so any plugin contributing to it appears there.

## 0.1.3 — 2026-10-06

### Fixed

- **Settings card was silently dead on DSH 0.2.x: the `settings.plugin.item` slot no
  longer exists.** The Plugins page now declares a list slot named `plugins.item`
  (kind `list`, scope `root`), and `slots.register` throws
  `slot "..." is not declared` for any name a parent entry's children table does not
  declare — so the old registration failed instead of degrading quietly. The collapsed
  Remote SSH card in Settings → Plugins works again.
- The dedicated Settings page (`settings.section`) also lost its label: it passed a
  bare string while the slot resolves labels through the locale service. Both
  registrations now declare `locale` and register a `dsh-remote-ssh-tools` dictionary
  (zh: 远程 SSH / en: Remote SSH).
- `dsh.client.inject` named `@deepseek-ai/dsh-client-runtime`, a package that does not
  exist in DSH 0.2.x. It is now the real set the client half depends on
  (`dsh-client-locale`, `dsh-client-ui-settings`, `dsh-client-ui-plugin-manager`).

### Compatibility

- Verified against DSH 0.2.0-rc.2 / dsh-tools 0.2.0-rc.2 / cordis 4.0.4. The agent
  tools (`defineTool` + `output.render`), the credentials center
  (`set`/`resolve`/`unset`), the HTTP/WS route API (`register`/`registerUpgrade`), the
  system-prompt section and `ui.Input` are all unchanged in this version.

## 0.1.2 — 2026-09-07

### Changed

- Package renamed from `dsh-remote-ssh` to `dsh-remote-ssh-tools` (the npm name
  `dsh-remote-ssh` belongs to an unrelated project). Plugin id, cordis patch entry,
  HTTP URL prefixes, settings-card ids, data directory and credential-ref prefix all
  follow the new name:
  - data dir: `~/.dsh/dsh-remote-ssh/` → `~/.dsh/dsh-remote-ssh-tools/`
  - credential refs: `DSH_REMOTE_SSH_*` → `DSH_REMOTE_SSH_TOOLS_*` (applies to new
    ad-hoc host defaults; existing saved profiles keep their stored refs)
- Existing profiles can be migrated by copying `~/.dsh/dsh-remote-ssh/store.json`
  to `~/.dsh/dsh-remote-ssh-tools/store.json` before the first start of 0.1.2.

## 0.1.1 — 2026-09-07

### Fixed

- **All 13 agent tools now declare `output.render`** (ssh_profile_list, ssh_profile_add,
  ssh_profile_update, ssh_profile_remove, ssh_profile_test, ssh_secret_status, ssh_run,
  ssh_session_open, ssh_session_list, ssh_session_close, ssh_sftp_list, ssh_sftp_upload,
  ssh_sftp_download). Previously `defineTool` wrapped a missing render and every tool call
  failed with `output.render failed: userRender is not a function` even though the SSH
  work succeeded. Each render formats a readable text summary (host / exit code / stdout /
  stderr / truncation / paths / bytes) and never throws on replayed or malformed values.
- **Profile deletion no longer crashes with `refsn is not defined`** (settings card DELETE and
  `ssh_profile_remove`): `engine.js` `removeProfileWithCreds` declared `refs` but pushed via
  the typo `refsn`, throwing a ReferenceError before the profile was removed.
- **Tool output schemas now match what the store/engine actually return** (the harness rejects
  undeclared fields and nulls): `PROFILE_ITEM` declares `created`/`updated`; nullable fields
  (`ssh_run.exitCode/profileId`, `ssh_profile_test.exitCode`, `ssh_session_list.exitCode/profileId`,
  `ssh_sftp_list.mtime/profileId`, `ssh_sftp_upload/download.profileId`) use `oneOf` with null;
  `ssh_profile_remove.removed` declares `id`. Fixes
  `"value.profiles[0].created" is not a declared property` on `ssh_profile_list` etc.
- **ssh_session_open no longer crashes with "cannot get property webServer without
  inject"**: the tool read the port via `ctx.webServer?.listenedPort`, but webServer is a
  cordis service and must be reached through `ctx.get("webServer")`; direct property access
  throws in the harness. Now resolved via `ctx.get` with a 43120 fallback.
- **ssh_profile_update partial updates now work as documented** ("omit fields to keep
  them"): only provided non-empty fields are patched; omitted fields are preserved instead
  of being blanked, and the execute now returns `{ ok: true, profile }` instead of undefined.

## 0.1.0 — initial release

SSH session manager for DeepSeek Harness: connection profiles (secrets by reference only),
non-interactive `ssh_run`, interactive terminals (node-pty + OpenSSH, xterm over WebSocket),
SFTP list/upload/download, and a Settings card.
