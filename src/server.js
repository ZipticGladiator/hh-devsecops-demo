// HH Notes API: a deliberately vulnerable demo app for the Hacking Hub
// DevSecOps live session. DO NOT deploy this anywhere real.
//
// Planted flaws (the pipeline should catch every one):
//   1. Hard-coded API key        -> src/config.js     (secrets scanning)
//   2. Command injection         -> GET /api/ping     (SAST)
//   3. Reflected XSS             -> GET /hello        (SAST)
//   4. Vulnerable lodash         -> package.json      (SCA)
//   5. Old base image            -> Dockerfile        (container scan)
//   6. No security headers       -> every response    (DAST)

import express from 'express';
import _ from 'lodash';
import { exec } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { config } from './config.js';

export const app = express();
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
  // FLAW 4 (SCA): lodash 4.17.15 merge() is vulnerable to prototype pollution.
  const note = _.merge({ title: 'Untitled', body: '', createdAt: new Date().toISOString() }, req.body);
  notes.push(note);
  res.status(201).json(note);
});

app.get('/hello', (req, res) => {
  // FLAW 3 (SAST): user input written straight into HTML -> reflected XSS.
  res.send(`<h1>Hello ${req.query.name}</h1>`);
});

app.get('/api/ping', (req, res) => {
  // FLAW 2 (SAST): user input passed to a shell -> command injection.
  // Try: /api/ping?host=127.0.0.1;cat%20/etc/passwd
  exec(`ping -c 1 ${req.query.host}`, (err, stdout) => {
    if (err) return res.status(500).json({ error: 'ping failed' });
    res.type('text/plain').send(stdout);
  });
});

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`HH Notes listening on http://localhost:${port}`));
}
