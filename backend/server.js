require('dotenv').config();

const http = require('node:http');
const { once } = require('node:events');
const cookieParser = require('cookie-parser');
const express = require('express');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const { getJwtSecret } = require('./config/auth');
const authRouter = require('./routes/auth');
const registerRouter = require('./routes/register');
const productsRouter = require('./routes/products');
const studentsRouter = require('./routes/students');
const tasksRouter = require('./routes/taskroutes');
const uploadsRouter = require('./routes/uploadRoutes');
const aiRouter = require('./routes/aiRoutes');
const initializeChatSocket = require('./sockets/chatSocket');

const app = express();
const allowedOrigins = new Set(
  (
    process.env.FRONTEND_ORIGIN ||
    'http://localhost:5173,http://127.0.0.1:5173'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
);

app.disable('x-powered-by');
app.use((req, res, next) => {
  const origin = req.get('Origin');

  if (origin && !allowedOrigins.has(origin)) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }

  if (origin) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Vary', 'Origin');
    res.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.set('Access-Control-Allow-Credentials', 'true');
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  return next();
});
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.get('/', (req, res) => {
  res.json({ message: 'Shop API is running' });
});

app.use('/api/register', registerRouter);
app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);
app.use('/api/students', studentsRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/uploads', uploadsRouter);
app.use('/api/ai', aiRouter);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  if (err.code === 11000) {
    return res.status(409).json({ error: 'A record with that value already exists' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body' });
  }

  if (err.type === 'entity.too.large' || err.status === 413) {
    return res.status(413).json({ error: 'Request body is too large' });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'Image must be 2 MB or smaller.' });
  }

  if (err.status === 400) {
    return res.status(400).json({ error: err.message });
  }

  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
});

async function startServer() {
  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a whole number between 1 and 65535.');
  }

  getJwtSecret();
  await connectDB();

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: [...allowedOrigins],
      credentials: true,
    },
    allowRequest: (request, callback) => {
      const origin = request.headers.origin;
      callback(null, !origin || allowedOrigins.has(origin));
    },
  });
  initializeChatSocket(io);

  server.listen(port);
  try {
    await once(server, 'listening');
  } catch (error) {
    io.close();
    await mongoose.disconnect();
    throw error;
  }

  console.log(`Server is running on http://localhost:${port}`);
  return server;
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
