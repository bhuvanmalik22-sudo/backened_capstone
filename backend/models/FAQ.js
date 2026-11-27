const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, 'FAQ question is required'],
      trim: true,
      minlength: [5, 'Question must be at least 5 characters'],
      maxlength: [500, 'Question cannot exceed 500 characters'],
    },
    answer: {
      type: String,
      required: [true, 'FAQ answer is required'],
      trim: true,
      minlength: [5, 'Answer must be at least 5 characters'],
      maxlength: [3000, 'Answer cannot exceed 3000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      enum: {
        values: ['Admissions', 'Academics', 'Hostel', 'Fees', 'Library', 'Exams', 'General'],
        message: 'Invalid FAQ category',
      },
    },
    tags: {
      type: [String],
      default: [],
    },
    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator reference is required'],
    },
  },
  { timestamps: true }
);

// Text index for matching student questions against the FAQ knowledge base
faqSchema.index(
  { question: 'text', answer: 'text', category: 'text', tags: 'text' },
  {
    name: 'faq_text_search_idx',
    weights: { question: 10, tags: 5, category: 3, answer: 1 },
  }
);

faqSchema.index({ category: 1 });

module.exports = mongoose.model('FAQ', faqSchema);
