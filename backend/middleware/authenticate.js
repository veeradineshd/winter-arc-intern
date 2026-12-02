const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/auth');

function authenticate(req, res, next) {
  const authorization = req.get('Authorization') || '';
  const parts = authorization.split(' ');
  const bearerToken =
    parts.length === 2 && parts[0] === 'Bearer' ? parts[1] : undefined;
  const token = req.cookies?.token || bearerToken;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: 'Invalid or expired authentication token.' });
    }

    return next(error);
  }

  const userId =
    payload && typeof payload === 'object'
      ? payload.userId || payload.sub
      : undefined;
  const role =
    payload && typeof payload === 'object' && typeof payload.role === 'string'
      ? payload.role
      : 'user';
  if (typeof userId !== 'string' || !userId) {
    return res.status(401).json({ message: 'Invalid authentication token.' });
  }

  req.user = { userId, role };
  req.auth = { userId };
  return next();
}

module.exports = authenticate;
