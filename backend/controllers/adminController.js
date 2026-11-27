const ChatMessage = require('../models/ChatMessage');
const FAQ = require('../models/FAQ');
const { asyncHandler } = require('../middleware/errorMiddleware');

exports.getReports = asyncHandler(async (_req, res) => {
  const [mostAskedQuestions, unansweredQuestions, faqByCategory, totals] = await Promise.all([
    ChatMessage.aggregate([
      {
        $group: {
          _id: '$normalizedQuestion',
          sampleQuestion: { $first: '$question' },
          count: { $sum: 1 },
          answeredCount: { $sum: { $cond: ['$isAnswered', 1, 0] } },
          lastAskedAt: { $max: '$createdAt' },
        },
      },
      { $sort: { count: -1, lastAskedAt: -1 } },
      { $limit: 10 },
      {
        $project: {
          _id: 0,
          question: '$sampleQuestion',
          count: 1,
          answeredCount: 1,
          lastAskedAt: 1,
        },
      },
    ]),

    ChatMessage.aggregate([
      { $match: { isAnswered: false } },
      {
        $group: {
          _id: '$normalizedQuestion',
          sampleQuestion: { $first: '$question' },
          count: { $sum: 1 },
          lastAskedAt: { $max: '$createdAt' },
        },
      },
      { $sort: { count: -1, lastAskedAt: -1 } },
      { $limit: 10 },
      {
        $project: {
          _id: 0,
          question: '$sampleQuestion',
          count: 1,
          lastAskedAt: 1,
        },
      },
    ]),

    FAQ.aggregate([
      {
        $group: {
          _id: '$category',
          totalFaqs: { $sum: 1 },
          totalViews: { $sum: '$viewCount' },
        },
      },
      { $sort: { totalFaqs: -1 } },
      {
        $project: {
          _id: 0,
          category: '$_id',
          totalFaqs: 1,
          totalViews: 1,
        },
      },
    ]),

    ChatMessage.aggregate([
      {
        $group: {
          _id: null,
          totalQuestions: { $sum: 1 },
          answeredQuestions: { $sum: { $cond: ['$isAnswered', 1, 0] } },
          unansweredQuestions: { $sum: { $cond: ['$isAnswered', 0, 1] } },
        },
      },
    ]),
  ]);

  res.status(200).json({
    success: true,
    summary: totals[0] || {
      totalQuestions: 0,
      answeredQuestions: 0,
      unansweredQuestions: 0,
    },
    mostAskedQuestions,
    unansweredQuestions,
    faqByCategory,
  });
});
