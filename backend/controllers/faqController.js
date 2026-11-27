const FAQ = require('../models/FAQ');
const { AppError, asyncHandler } = require('../middleware/errorMiddleware');

exports.getFaqs = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const filter = {};

  if (category && category !== 'All') {
    filter.category = category;
  }

  let query;
  if (search && search.trim()) {
    filter.$text = { $search: search.trim() };
    query = FAQ.find(filter, { score: { $meta: 'textScore' } }).sort({
      score: { $meta: 'textScore' },
    });
  } else {
    query = FAQ.find(filter).sort({ createdAt: -1 });
  }

  const faqs = await query.populate('createdBy', 'name email role');
  res.status(200).json({
    success: true,
    count: faqs.length,
    faqs,
  });
});

exports.getFaqById = asyncHandler(async (req, res) => {
  const faq = await FAQ.findById(req.params.id).populate('createdBy', 'name email role');
  if (!faq) {
    throw new AppError('FAQ not found', 404);
  }
  res.status(200).json({ success: true, faq });
});

exports.createFaq = asyncHandler(async (req, res) => {
  const { question, answer, category, tags } = req.body;
  const normalizedTags = Array.isArray(tags)
    ? tags
    : typeof tags === 'string'
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

  const faq = await FAQ.create({
    question,
    answer,
    category,
    tags: normalizedTags,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'FAQ created successfully',
    faq,
  });
});

exports.updateFaq = asyncHandler(async (req, res) => {
  const { question, answer, category, tags } = req.body;
  const faq = await FAQ.findById(req.params.id);
  if (!faq) {
    throw new AppError('FAQ not found', 404);
  }

  if (question !== undefined) faq.question = question;
  if (answer !== undefined) faq.answer = answer;
  if (category !== undefined) faq.category = category;
  if (tags !== undefined) {
    faq.tags = Array.isArray(tags)
      ? tags
      : typeof tags === 'string'
        ? tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [];
  }

  await faq.save();

  res.status(200).json({
    success: true,
    message: 'FAQ updated successfully',
    faq,
  });
});

exports.deleteFaq = asyncHandler(async (req, res) => {
  const faq = await FAQ.findByIdAndDelete(req.params.id);
  if (!faq) {
    throw new AppError('FAQ not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'FAQ deleted successfully',
  });
});
