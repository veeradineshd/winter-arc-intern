const test = require('node:test');
const assert = require('node:assert/strict');
const { promisify } = require('node:util');
const { randomBytes, scrypt: scryptCallback } = require('node:crypto');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Message = require('../models/Message');
const Task = require('../models/task');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { createToken } = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const { hashPassword, verifyPassword } = require('../utils/passwords');

test('JWT includes an HS256 header, user payload, expiry, and valid signature', () => {
  process.env.JWT_SECRET = 'test-secret-with-at-least-32-characters';
  const token = createToken({ id: 'user-id' });
  const decoded = jwt.decode(token, { complete: true });
  const verified = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });

  assert.deepEqual(decoded.header, { alg: 'HS256', typ: 'JWT' });
  assert.equal(decoded.payload.sub, 'user-id');
  assert.ok(decoded.payload.exp > Math.floor(Date.now() / 1000));
  assert.equal(verified.sub, 'user-id');
});

test('authentication middleware rejects missing and invalid bearer tokens', () => {
  process.env.JWT_SECRET = 'test-secret-with-at-least-32-characters';

  for (const authorization of ['', 'Bearer invalid']) {
    let statusCode;
    let responseBody;
    const response = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(body) {
        responseBody = body;
        return this;
      },
    };

    authenticate({ get: () => authorization }, response, () => {
      assert.fail('Invalid authentication must not continue.');
    });

    assert.equal(statusCode, 401);
    assert.equal(typeof responseBody.message, 'string');
  }
});

test('authentication middleware attaches the verified user ID', () => {
  process.env.JWT_SECRET = 'test-secret-with-at-least-32-characters';
  const token = jwt.sign({}, process.env.JWT_SECRET, { subject: 'user-id' });
  const req = { get: () => `Bearer ${token}` };
  let continued = false;

  authenticate(req, {}, () => {
    continued = true;
  });

  assert.deepEqual(req.auth, { userId: 'user-id' });
  assert.equal(continued, true);
});

test('authentication middleware accepts a cookie JWT and attaches its role', () => {
  process.env.JWT_SECRET = 'test-secret-with-at-least-32-characters';
  const token = jwt.sign(
    { userId: 'user-id', role: 'manager' },
    process.env.JWT_SECRET,
    { algorithm: 'HS256' },
  );
  const req = { get: () => '', cookies: { token } };
  let continued = false;

  authenticate(req, {}, () => {
    continued = true;
  });

  assert.deepEqual(req.user, { userId: 'user-id', role: 'manager' });
  assert.equal(continued, true);
});

test('a user schema requires name, email, and a private password field', () => {
  const user = new User({ name: 'Test User', email: 'TEST@example.com', password: 'password123' });

  assert.equal(User.schema.path('name').isRequired, true);
  assert.equal(User.schema.path('email').isRequired, true);
  assert.equal(User.schema.path('password').isRequired, true);
  assert.equal(User.schema.path('password').options.select, false);
  assert.equal(user.email, 'test@example.com');
  assert.equal(user.role, 'user');
});

test('a chat message requires sender, receiver, and non-empty content', async () => {
  const message = new Message({
    sender: new mongoose.Types.ObjectId(),
    receiver: new mongoose.Types.ObjectId(),
    content: '  Hello  ',
  });

  await message.validate();
  assert.equal(message.content, 'Hello');

  const invalidMessage = new Message({ content: 'a'.repeat(2001) });
  await assert.rejects(invalidMessage.validate(), (error) => {
    assert.ok(error.errors.sender);
    assert.ok(error.errors.receiver);
    assert.ok(error.errors.content);
    return true;
  });
});

test('password hashes are salted and verify only the matching password', async () => {
  const password = 'correct horse battery staple';
  const firstHash = await hashPassword(password);
  const secondHash = await hashPassword(password);

  assert.match(firstHash, /^\$2[aby]\$/);
  assert.notEqual(firstHash, password);
  assert.notEqual(firstHash, secondHash);
  assert.equal(await verifyPassword(password, firstHash), true);
  assert.equal(await verifyPassword('incorrect password', firstHash), false);
});

test('legacy scrypt hashes still verify and oversized bcrypt inputs are rejected', async () => {
  const password = 'existing legacy password';
  const salt = randomBytes(16).toString('hex');
  const key = await promisify(scryptCallback)(password, salt, 64);

  assert.equal(
    await verifyPassword(password, `scrypt:${salt}:${key.toString('hex')}`),
    true,
  );
  await assert.rejects(hashPassword('a'.repeat(73)), RangeError);
});

test('a product with the required fields is valid', async () => {
  const product = new Product({
    slug: 'test-laptop',
    name: 'Test Laptop',
    category: 'Electronics',
    price: 500,
    image: 'https://example.com/laptop.jpg',
    description: 'A laptop for testing.',
  });

  await product.validate();
});

test('a product cannot have a negative price', async () => {
  const product = new Product({
    slug: 'test-bag',
    name: 'Test Bag',
    category: 'Bags',
    price: -1,
    image: 'https://example.com/bag.jpg',
    description: 'A bag for testing.',
  });

  await assert.rejects(product.validate(), (error) => Boolean(error.errors.price));
});

test('a new task gets its default status and priority', async () => {
  const task = new Task({
    title: 'Review products',
    user: new mongoose.Types.ObjectId(),
  });

  assert.equal(task.status, 'todo');
  assert.equal(task.priority, 'medium');
  assert.equal(task.completed, false);
  await task.validate();
});

test('a task requires an owning user', async () => {
  const task = new Task({ title: 'Review products' });

  await assert.rejects(task.validate(), (error) => Boolean(error.errors.user));
});

test('a task rejects an unknown status', async () => {
  const task = new Task({
    title: 'Review products',
    status: 'complete',
    user: new mongoose.Types.ObjectId(),
  });

  await assert.rejects(task.validate(), (error) => Boolean(error.errors.status));
});
