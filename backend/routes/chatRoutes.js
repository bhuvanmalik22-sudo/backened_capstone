const express = require('express');
const { askQuestion, getHistory, clearHistory } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.post('/ask', askQuestion);
router.get('/history', getHistory);
router.delete('/history', clearHistory);

module.exports = router;
