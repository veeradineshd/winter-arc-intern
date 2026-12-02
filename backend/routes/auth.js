const express = require('express');
const authenticate = require('../middleware/authenticate');
const { currentUser, login, logout, register } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', authenticate, currentUser);

module.exports = router;
