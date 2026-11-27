const FAQ = require('../models/FAQ');
const ChatMessage = require('../models/ChatMessage');
const { generateFaqAnswer } = require('../services/aiService');
const { AppError, asyncHandler } = require('../middleware/errorMiddleware');

exports.askQuestion = asyncHandler(async (req, res) => {
  const { question } = req.body;

  if (!question || !question.trim()) {
    throw new AppError('Please provide a question', 400);
  }

  const trimmedQuestion = question.trim();

  // Match student question against FAQ knowledge base using MongoDB text index
  const matchedFaqs = await FAQ.find(
    { $text: { $search: trimmedQuestion } },
    { score: { $meta: 'textScore' } }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(3);

  const isAnswered = matchedFaqs.length > 0;

  if (isAnswered) {
    const matchedIds = matchedFaqs.map((f) => f._id);
    await FAQ.updateMany({ _id: { $in: matchedIds } }, { $inc: { viewCount: 1 } });
  }

  const { answer, aiUsed } = await generateFaqAnswer(trimmedQuestion, matchedFaqs);

  const chatEntry = await ChatMessage.create({
    student: req.user._id,
    question: trimmedQuestion,
    normalizedQuestion: trimmedQuestion.toLowerCase().replace(/[?.!]+$/g, ''),
    answer,
    matchedFaqs: matchedFaqs.map((f) => f._id),
    isAnswered,
    aiUsed,
  });

  await chatEntry.populate('matchedFaqs', 'question category');

  res.status(201).json({
    success: true,
    chat: chatEntry,
  });
});

exports.getHistory = asyncHandler(async (req, res) => {
  const history = await ChatMessage.find({ student: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('matchedFaqs', 'question category');

  res.status(200).json({
    success: true,
    count: history.length,
    history,
  });
});

exports.clearHistory = asyncHandler(async (req, res) => {
  await ChatMessage.deleteMany({ student: req.user._id });
  res.status(200).json({
    success: true,
    message: 'Chat history cleared',
  });
});
