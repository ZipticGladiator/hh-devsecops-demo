// HH Notes API, FIXED version. Compare with src/server.js to see each fix.

import express from 'express';
import helmet from 'helmet';
import _ from 'lodash';
import { execFile } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { config } from './config.js';

export const app = express();
// FIX 6 (DAST): security headers (CSP, X-Content-Type-Options, ...) and no X-Powered-By.
app.use(helmet());
app.use(express.json());

const notes = [];

app.get('/', (req, res) => {
  res.send(`<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>HH Notes</title></head>
  <body>
    <h1>HH Notes API</h1>
    <ul>
      <li><a href="/hello?name=Hacker">Say hello</a></li>
      <li><a href="/api/notes">List notes</a></li>
      <li><a href="/health">Health check</a></li>
    </ul>
  </body>
</html>`);
});

app.get('/health', (req, res) => {
  res.json({ ok: true, service: config.serviceName });
});

app.get('/api/notes', (req, res) => {
  res.json(notes);
});

app.post('/api/notes', (req, res) => {
  // FIX 4 (SCA): lodash upgraded to a patched version in package.json.
  const note = _.merge({ title: 'Untitled', body: '', createdAt: new Date().toISOString() }, req.body);
  notes.push(note);
  res.status(201).json(note);
});

app.get('/hello', (req, res) => {
  // FIX 3 (SAST): send plain text, so the browser never renders it as HTML.
  // (helmet's X-Content-Type-Options: nosniff stops it guessing otherwise.)
  res.type('text/plain').send(`Hello ${req.query.name}`);
});

app.get('/api/ping', (req, res) => {
  // FIX 2 (SAST): validate the input and run ping without a shell.
  const host = String(req.query.host || '');
  if (!/^[a-zA-Z0-9.-]{1,253}$/.test(host)) return res.status(400).json({ error: 'invalid host' });
  execFile('ping', ['-c', '1', host], (err, stdout) => {
    if (err) return res.status(500).json({ error: 'ping failed' });
    res.type('text/plain').send(stdout);
  });
});

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`HH Notes listening on http://localhost:${port}`));
}
