const assert = require('node:assert/strict');
const test = require('node:test');
const initializeChatSocket = require('../sockets/chatSocket');

function getSocketAuthenticationMiddleware() {
  let authenticateSocket;
  const io = {
    use(middleware) {
      authenticateSocket = middleware;
    },
    on() {},
  };

  initializeChatSocket(io);
  return authenticateSocket;
}

test('chat sockets reject connections without an authentication token', async () => {
  process.env.JWT_SECRET = 'test-secret-with-at-least-32-characters';
  const authenticateSocket = getSocketAuthenticationMiddleware();
  const socket = {
    handshake: { auth: {} },
    request: { headers: {} },
  };
  const error = await new Promise((resolve) => authenticateSocket(socket, resolve));

  assert.equal(error.message, 'Authentication required.');
});

test('chat sockets reject invalid authentication tokens', async () => {
  process.env.JWT_SECRET = 'test-secret-with-at-least-32-characters';
  const authenticateSocket = getSocketAuthenticationMiddleware();
  const socket = {
    handshake: { auth: { token: 'invalid' } },
    request: { headers: {} },
  };
  const error = await new Promise((resolve) => authenticateSocket(socket, resolve));

  assert.equal(error.message, 'Invalid or expired authentication token.');
});
