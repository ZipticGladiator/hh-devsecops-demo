import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/server.js';

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test('health check responds', async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).ok, true);
});

test('can create and list notes', async () => {
  const created = await fetch(`${base}/api/notes`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'Sunday session', body: 'DevSecOps live' }),
  });
  assert.equal(created.status, 201);

  const list = await (await fetch(`${base}/api/notes`)).json();
  assert.equal(list.at(-1).title, 'Sunday session');
});

test('hello page greets by name', async () => {
  const res = await fetch(`${base}/hello?name=Siya`);
  assert.match(await res.text(), /Hello Siya/);
});
