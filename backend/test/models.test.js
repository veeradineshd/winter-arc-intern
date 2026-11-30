const test = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../models/Product');
const Task = require('../models/task');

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
  const task = new Task({ title: 'Review products' });

  assert.equal(task.status, 'pending');
  assert.equal(task.priority, 'medium');
  assert.equal(task.completed, false);
  await task.validate();
});

test('a task rejects an unknown status', async () => {
  const task = new Task({ title: 'Review products', status: 'done' });

  await assert.rejects(task.validate(), (error) => Boolean(error.errors.status));
});
