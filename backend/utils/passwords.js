const { promisify } = require('node:util');
const { scrypt: scryptCallback, timingSafeEqual } = require('node:crypto');
const bcrypt = require('bcryptjs');

const scrypt = promisify(scryptCallback);

async function hashPassword(password) {
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new RangeError('Password must not exceed 72 UTF-8 bytes.');
  }

  return bcrypt.hash(password, 12);
}

async function verifyPassword(password, storedHash) {
  if (/^\$2[aby]\$\d\d\$/.test(storedHash)) {
    if (Buffer.byteLength(password, 'utf8') > 72) {
      return false;
    }

    return bcrypt.compare(password, storedHash);
  }

  const [algorithm, salt, expectedKey] = storedHash.split(':');
  if (algorithm !== 'scrypt' || !salt || !expectedKey) {
    return false;
  }

  const actualKey = await scrypt(password, salt, 64);
  const expectedBuffer = Buffer.from(expectedKey, 'hex');
  return (
    expectedBuffer.length === actualKey.length &&
    timingSafeEqual(expectedBuffer, actualKey)
  );
}

module.exports = { hashPassword, verifyPassword };
