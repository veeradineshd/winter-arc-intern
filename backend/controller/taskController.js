const mongoose = require('mongoose');
const Task = require('../models/task');

const allowedFields = new Set([
  'title',
  'description',
  'status',
  'priority',
  'dueDate',
  'completed',
]);

function isValidTaskId(id) {
  return mongoose.isValidObjectId(id);
}

function getTaskFields(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return null;
  }

  const keys = Object.keys(body);
  if (keys.length === 0 || keys.some((key) => !allowedFields.has(key))) {
    return null;
  }

  return { ...body };
}

function updateCompletionFields(fields) {
  if (fields.status) {
    fields.completed = fields.status === 'done';
  } else if (typeof fields.completed === 'boolean') {
    fields.status = fields.completed ? 'done' : 'todo';
  }

  return fields;
}

async function createTask(req, res) {
  const fields = getTaskFields(req.body);

  if (!fields || typeof fields.title !== 'string' || !fields.title.trim()) {
    return res.status(400).json({ error: 'A task title is required.' });
  }

  const newTask = await Task.create({
    ...updateCompletionFields(fields),
    user: req.user.userId,
  });
  return res.status(201).json(newTask);
}

async function getAllTasks(req, res) {
  const tasks = await Task.find({ user: req.user.userId }).sort({ createdAt: -1 });
  return res.json(tasks);
}

async function getTaskById(req, res) {
  if (!isValidTaskId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid task ID.' });
  }

  const task = await Task.findOne({ _id: req.params.id, user: req.user.userId });
  if (!task) {
    return res.status(404).json({ error: 'Task not found.' });
  }

  return res.json(task);
}

async function updateTask(req, res) {
  if (!isValidTaskId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid task ID.' });
  }

  const fields = getTaskFields(req.body);
  if (!fields) {
    return res.status(400).json({ error: 'Provide valid task fields to update.' });
  }

  const updatedTask = await Task.findByIdAndUpdate(
    { _id: req.params.id, user: req.user.userId },
    updateCompletionFields(fields),
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedTask) {
    return res.status(404).json({ error: 'Task not found.' });
  }

  return res.json(updatedTask);
}

async function deleteTask(req, res) {
  if (!isValidTaskId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid task ID.' });
  }

  const deletedTask = await Task.findOneAndDelete({
    _id: req.params.id,
    user: req.user.userId,
  });
  if (!deletedTask) {
    return res.status(404).json({ error: 'Task not found.' });
  }

  return res.json({ message: 'Task deleted successfully.' });
}

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
};