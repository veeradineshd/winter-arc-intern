const assert = require('node:assert/strict');
const { once } = require('node:events');
const test = require('node:test');
const { app } = require('../server');

test('task routes reject requests without an authentication token', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/tasks`);
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.message, 'Authentication required.');
});
