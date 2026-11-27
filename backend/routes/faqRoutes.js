const express = require('express');
const {
  getFaqs,
  getFaqById,
  createFaq,
  updateFaq,
  deleteFaq,
} = require('../controllers/faqController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getFaqs);
router.get('/:id', protect, getFaqById);
router.post('/', protect, authorizeRoles('admin'), createFaq);
router.put('/:id', protect, authorizeRoles('admin'), updateFaq);
router.delete('/:id', protect, authorizeRoles('admin'), deleteFaq);

module.exports = router;
