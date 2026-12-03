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

test('AI route validates prompts before making an upstream request', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const baseUrl = `http://127.0.0.1:${server.address().port}/api/ai/ask`;
  const emptyPromptResponse = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: '  ' }),
  });
  const emptyPromptBody = await emptyPromptResponse.json();
  assert.equal(emptyPromptResponse.status, 400);
  assert.equal(emptyPromptBody.error, 'A prompt is required.');

  const originalApiKey = process.env.OPENROUTER_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
  try {
    const unconfiguredResponse = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'A valid prompt' }),
    });
    const unconfiguredBody = await unconfiguredResponse.json();
    assert.equal(unconfiguredResponse.status, 503);
    assert.equal(unconfiguredBody.error, 'AI service is not configured.');
  } finally {
    if (originalApiKey === undefined) {
      delete process.env.OPENROUTER_API_KEY;
    } else {
      process.env.OPENROUTER_API_KEY = originalApiKey;
    }
  }

  const longPromptResponse = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: 'a'.repeat(2001) }),
  });
  const longPromptBody = await longPromptResponse.json();
  assert.equal(longPromptResponse.status, 400);
  assert.equal(longPromptBody.error, 'Prompt must be 2000 characters or fewer.');
});
