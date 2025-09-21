const mongoose = require('mongoose');

const AnswerSchema = new mongoose.Schema({
  question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  selectedIndex: { type: Number, default: null },
  status: { type: String, enum: ['notVisited','notAnswered','answered','review','answered_review'], default: 'notVisited' }
});

const AttemptSchema = new mongoose.Schema({
  userId: { type: String, default: 'guest' },
  testName: { type: String, default: 'Quant Test' },
  answers: [AnswerSchema],
  score: { type: Number, default: 0 },
  maxScore: { type: Number, default: 0 },
  submittedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Attempt', AttemptSchema);