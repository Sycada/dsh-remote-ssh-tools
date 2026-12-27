# dsh-remote-ssh-tools

SSH session manager for **DeepSeek Harness** (incl. DSH Desktop). Save connection
profiles once; let the agent run commands, open interactive terminals, and move
files — while secrets live only in the DSH credential center.

Version: **0.1.10** · License: MIT · Changelog: [CHANGELOG.md](CHANGELOG.md)

## Features

- **Profiles** — hosts, ports, users, auth types (password / key / agent), groups, notes.
- **Agent one-shot runs** — `ssh_run`: stdout/stderr/exit code, timeouts, output caps, host-key checks.
- **Interactive terminals** — browser xterm over a pure-JS ssh2 shell channel; resizable; survives page refresh; closing kills the session.
- **SFTP** — `ssh_sftp_list/upload/download`; upload can create remote dirs, download refuses to overwrite by default.
- **Secret-safe** — profiles store only credential *refs*; values live in `~/.dsh/.credentials.yaml`; never in argv, chat, tool output or prompts.
- **Host-key fingerprint cache** — accept-new by default, `strict` rejects unknown/mismatched keys.
- **Zero-config for agents** — a system-prompt section advertises tools and saved hosts in every session.

## Install

This plugin is released via the GitHub repo (Sycada/dsh-remote-ssh-tools) as the package
`dsh-remote-ssh-tools`; it is **not published to npm** (the npm name `dsh-remote-ssh-tools` is
unclaimed). Note: a different project (Yan-Zero/dsh-remote-ssh) owns the npm package
`dsh-remote-ssh` — unrelated to this plugin. Use a GitHub dependency instead:

```jsonc
"dependencies": { "dsh-remote-ssh-tools": "https://github.com/Sycada/dsh-remote-ssh-tools.git#v0.1.3" },
"dsh": { "profile": { "bundles": [ /* existing… */ "dsh-remote-ssh-tools" ] } }
```

Run `pnpm install` in the profile dir, then **restart DSH**. For local iteration use a
`file:` specifier pointing at a source checkout.

After restart: Settings → left nav shows **Remote SSH**; Settings → Plugins lists a collapsible Remote SSH card.

## Quick start

1. **Settings → Remote SSH → New profile** (name/host/port/user/auth).
2. Save, then set its password/passphrase under **Set credentials**.
3. Click **Test**.
4. Use it: ask the agent to run `uptime` on the profile, open a terminal
   (`ssh_session_open` + `sidebar_open`), or transfer files (`ssh_sftp_*`).

## Agent tools (13)

`ssh_profile_list/add/update/remove` · `ssh_profile_test` · `ssh_secret_status` ·
`ssh_run` · `ssh_session_open/list/close` · `ssh_sftp_list/upload/download`

Never paste secrets into chat — pass `passwordRef`/refs; values live in the credential center.

## Security & data

- No secret text in profile JSON; credential refs must match
  `^[A-Za-z_][A-Za-z0-9_]*$` and are validated before any write.
- Deleting a profile may optionally also clear its credential lines; refs shared
  with other profiles are skipped automatically.
- HTTP/WS routes sit behind the DSH browser-trust fence; sessions use unguessable tokens.
- Data: `~/.dsh/dsh-remote-ssh-tools/store.json` (profiles + host-key cache),
  `~/.dsh/.credentials.yaml` (credential center).

## Config (profile cordis.patch.yml → dsh-remote-ssh-tools config)

`sshPath`, `connectTimeoutMs`, `keepaliveMs`, `runTimeoutMs`, `runOutputLimit`,
`maxSessions`, `terminalScrollback`, `hostKeyPolicy` (accept-new|strict),
`trustedHosts`, `defaultUser`.

## Compatibility

Pure JS ssh2 + xterm terminal: Windows / macOS / Linux. Requires DSH **0.2.0-rc.1 ~ 0.4.x**, Node ≥ 20
(this plugin registers the DSH 0.2 `plugins.item` slot; 0.1.x used the removed `settings.plugin.item`).
Verified against 0.4.0-rc.1 (and previously 0.3.0-rc.1 / 0.3.0-rc.2): every host surface this
plugin uses is unchanged (`defineTool` with its mandatory `output.render`,
`ctx.tools.register`, `systemPrompt.section`, `credentials.resolve/set/unset`,
`slots.inject`/`slots.register`, the `plugins.item` slot, `locale.register`). All 13 SSH tools,
the three HTTP routes and the WebSocket upgrade route register, and the state route answers 200.
All four routes declare `auth: 'anonymous'` explicitly, because routes default to
`auth: 'required'` since DSH 0.2.2-rc.2; they keep authorizing themselves through the browser
fence plus a per-session token.

## License

MIT
