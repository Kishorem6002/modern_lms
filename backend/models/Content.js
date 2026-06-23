const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ['article', 'video', 'quiz'], required: true },
  description: { type: String },
  url: { type: String },
  body: { type: String },
  thumbnail: { type: String },
  tags: [{ type: String }],
  isPublished: { type: Boolean, default: true },
  quizQuestions: [
    {
      question: String,
      options: [String],
      correctAnswer: Number,
    },
  ],
}, { timestamps: true });

module.exports = mongoose.model('Content', contentSchema);
