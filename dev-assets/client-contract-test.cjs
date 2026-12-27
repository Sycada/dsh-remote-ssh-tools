/** Static contract check for the browser bundle (it cannot run outside a page). */
const fs = require("node:fs");
const path = require("node:path");
const t = fs.readFileSync(path.join(__dirname, "..", "lib", "client.js"), "utf8");
const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));
const patch = fs.readFileSync(path.join(__dirname, "..", "cordis.patch.yml"), "utf8");
const checks = {
  "wraps window.__ModuleLoader__.load": /window\.__ModuleLoader__\.load\(\{/.test(t),
  "declares id dsh-remote-ssh-tools": t.includes('id: "dsh-remote-ssh-tools"'),
  "exports apply": /exports\.apply\s*=/.test(t),
  "exports inject": /exports\.inject\s*=/.test(t),
  // DSH 0.4.0-rc.1 renders an installed bundle's settings from the keyed
  // "plugins.bundle.config" and "plugins.row.config" slots; "plugins.item" is
  // the official-plugin list. Assert the actual inject/register calls, not
  // prose, so a wrong slot name cannot pass through an explanatory comment.
  "injects the plugins.bundle.config slot": /ctx\.slots\.inject\(\s*"plugins\.bundle\.config"/.test(t),
  "registers name plugins.bundle.config": /name:\s*"plugins\.bundle\.config"/.test(t),
  "injects the plugins.row.config slot": /ctx\.slots\.inject\(\s*"plugins\.row\.config"/.test(t),
  "registers name plugins.row.config": /name:\s*"plugins\.row\.config"/.test(t),
  "keys bundle config by package name": /key:\s*BUNDLE_KEY\b/.test(t)
    && t.includes('const BUNDLE_KEY = "dsh-remote-ssh-tools"'),
  "keys row config by package name and row id": /key:\s*ROW_KEY\b/.test(t)
    && t.includes('const ROW_KEY = BUNDLE_KEY + "#" + BUNDLE_KEY'),
  "package name matches the bundle key": pkg.name === "dsh-remote-ssh-tools",
  "patch row id matches the bundle key": /- id:\s*dsh-remote-ssh-tools\b/.test(patch),
  "no longer registers the official plugins.item slot": !/ctx\.slots\.inject\(\s*"plugins\.item"/.test(t),
  "no longer registers the removed settings slots": !/ctx\.slots\.inject\(\s*"settings\./.test(t),
  "registers locale dictionaries via ctx.locale.register()": /ctx\.locale\.register\(\s*NS\s*,/.test(t),
  "does not call a nonexistent locale define()": !/\.define\(\s*NS/.test(t),
  "supports summary and page views": t.includes('props.view === "summary"')
    && t.includes('props.view === "page"'),
  "fetches only its own API prefix": (t.match(/fetch\(\s*"[^"]*"/g) || [])
    .every((s) => s.includes("/dsh-remote-ssh-tools/api")),
};
let bad = 0;
for (const [label, ok] of Object.entries(checks)) {
  console.log((ok ? "  PASS " : "  FAIL ") + label);
  if (!ok) bad++;
}
process.exit(bad === 0 ? 0 : 1);
