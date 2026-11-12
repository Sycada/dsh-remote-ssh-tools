// Regression test for the DSH host crash: ssh2 emits 'error' TWICE on a failed
// handshake (readyTimeout, then "Connection lost before handshake" when the
// socket closes). With only once("error") wired, the second emit is unhandled
// and node:events turns it into a fatal uncaught exception — the whole DSH host
// process dies. This test reproduces the exact trigger: a TCP server that
// accepts the connection but never sends an SSH banner (sawHeader === false),
// so the readyTimeout fires and destroys the socket.
const fs = require('fs'); const path = require('path'); const net = require('net');
process.env.DSH_HOME = fs.mkdtempSync(path.join(__dirname, 'crash-'));
// Optional argv[2]: an alternative lib directory (e.g. dev-assets/base with the
// pre-fix engine.js) so the same test can prove the bug and the fix.
const libDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..', 'lib');
const base = 'file:///' + libDir.replace(/\\/g, '/') + '/';

// Collect uncaught exceptions instead of dying, so the test can REPORT them.
// Set DSH_CRASH_TEST_NO_HANDLER=1 to prove they are fatal without this net.
const unhandled = [];
if (process.env.DSH_CRASH_TEST_NO_HANDLER !== '1') {
  process.on('uncaughtException', (err) => { unhandled.push(err); });
}

// Silent TCP server: completes the handshake at the TCP level, never speaks SSH.
const server = net.createServer((sock) => { sock.on('error', () => {}); sock.pause(); });

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const { createSessionManager, runCommand, sftpList } = await import(base + 'engine.js');
  const { createStore } = await import(base + 'store.js');
  const store = createStore({});
  process.env.X_DSH_CRASH_REF = 'pw-value';
  const cfg = { connectTimeoutMs: 1200, keepaliveMs: 30000, runTimeoutMs: 8000, runOutputLimit: 100000, maxSessions: 4, hostKeyPolicy: 'accept-new' };
  const target = { host: '127.0.0.1', port, user: 'nobody', auth: { type: 'password', passwordRef: 'X_DSH_CRASH_REF' } };

  // 1) ssh_run path (runCommand): the crash reported in crash-2026-11-12T10-20-17-948Z.
  const run = await runCommand(null, store, cfg, { target, command: 'echo hi' });
  console.log('1 runCommand ok=false:', run.ok === false, '| stderr:', run.stderr);
  await new Promise((r) => setTimeout(r, 300));

  // 2) interactive session path (session manager create)
  const mgr = createSessionManager(null, store, cfg);
  let createMsg = '';
  try { await mgr.create({ id: 'p1', name: 'nobanner', host: '127.0.0.1', port, user: 'nobody', auth: target.auth }); }
  catch (e) { createMsg = String((e && e.message) || e); }
  console.log('2 session create rejected:', createMsg.length > 0, '|', createMsg.slice(0, 80));
  await new Promise((r) => setTimeout(r, 300));

  // 3) SFTP path (connectSftp)
  let sftpMsg = '';
  try { await sftpList(null, store, cfg, { target, path: '.' }); }
  catch (e) { sftpMsg = String((e && e.message) || e); }
  console.log('3 sftpList rejected:', sftpMsg.length > 0, '|', sftpMsg.slice(0, 80));
  await new Promise((r) => setTimeout(r, 500));

  mgr.disposeAll();
  console.log('SURVIVED uncaught:', unhandled.length, unhandled.map((e) => String((e && e.message) || e)).join(' | '));
  server.close();
  process.exit(unhandled.length === 0 ? 0 : 1);
})().catch((e) => { console.error('TEST FAILED', e); process.exit(1); });
