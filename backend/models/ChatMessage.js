const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
      index: true,
    },
    question: {
      type: String,
      required: [true, 'Question is required'],
      trim: true,
      minlength: [2, 'Question must be at least 2 characters'],
      maxlength: [1000, 'Question cannot exceed 1000 characters'],
    },
    normalizedQuestion: {
      type: String,
      trim: true,
      lowercase: true,
    },
    answer: {
      type: String,
      required: [true, 'Answer is required'],
      trim: true,
    },
    matchedFaqs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FAQ',
      },
    ],
    isAnswered: {
      type: Boolean,
      default: false,
      index: true,
    },
    aiUsed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

chatMessageSchema.index({ student: 1, createdAt: -1 });
chatMessageSchema.index({ normalizedQuestion: 1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
