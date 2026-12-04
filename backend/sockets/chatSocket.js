const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Message = require('../models/Message');
const User = require('../models/User');
const { getJwtSecret } = require('../config/auth');

function getCookieToken(cookieHeader) {
  const tokenCookie = (cookieHeader || '')
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith('token='));

  if (!tokenCookie) {
    return undefined;
  }

  try {
    return decodeURIComponent(tokenCookie.slice('token='.length));
  } catch {
    return undefined;
  }
}

function initializeChatSocket(io) {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token ||
      getCookieToken(socket.request.headers.cookie);

    if (!token) {
      return next(new Error('Authentication required.'));
    }

    let payload;
    try {
      payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
        return next(new Error('Invalid or expired authentication token.'));
      }

      return next(error);
    }

    const userId =
      payload && typeof payload === 'object'
        ? payload.userId || payload.sub
        : undefined;
    if (typeof userId !== 'string' || !mongoose.Types.ObjectId.isValid(userId)) {
      return next(new Error('Invalid authentication token.'));
    }

    try {
      const userExists = await User.exists({ _id: userId });
      if (!userExists) {
        return next(new Error('User account no longer exists.'));
      }

      socket.data.userId = userId;
      return next();
    } catch (error) {
      return next(error);
    }
  });

  io.on('connection', (socket) => {
    const senderId = socket.data.userId;
    socket.join(`user:${senderId}`);

    socket.on('chat_message', async (data, acknowledge) => {
      const respond = (result) => {
        if (typeof acknowledge === 'function') {
          acknowledge(result);
        }
      };

      const { receiverId, content } = data || {};
      if (typeof receiverId !== 'string' || !mongoose.Types.ObjectId.isValid(receiverId)) {
        return respond({ success: false, message: 'Enter a valid recipient ID.' });
      }

      const trimmedContent = typeof content === 'string' ? content.trim() : '';
      if (!trimmedContent || trimmedContent.length > 2000) {
        return respond({
          success: false,
          message: 'Messages must contain between 1 and 2000 characters.',
        });
      }

      if (receiverId === senderId) {
        return respond({ success: false, message: 'You cannot message yourself.' });
      }

      try {
        const receiverExists = await User.exists({ _id: receiverId });
        if (!receiverExists) {
          return respond({ success: false, message: 'Recipient account was not found.' });
        }

        const message = await Message.create({
          sender: senderId,
          receiver: receiverId,
          content: trimmedContent,
        });
        io.to(`user:${receiverId}`).emit('receive_msg', message);
        return respond({ success: true, message });
      } catch (error) {
        console.error('Failed to send chat message:', error);
        return respond({ success: false, message: 'Could not send your message.' });
      }
    });
  });
}

module.exports = initializeChatSocket;
