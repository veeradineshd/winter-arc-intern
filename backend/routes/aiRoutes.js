const express = require('express');
const { askAi } = require('../controllers/aiController');
const aiRateLimiter = require('../middleware/aiRateLimiter');

const router = express.Router();

router.post('/ask', aiRateLimiter, askAi);

module.exports = router;
