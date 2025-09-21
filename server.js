require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Question = require('./models/Question');
const Attempt = require('./models/Attempt');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error(err));

app.get('/api/questions', async (req, res) => {
  const { subject } = req.query;
  let filter = {};
  if (subject) filter.section = subject;

  const questions = await Question.aggregate([
    { $match: filter },
    { $sample: { size: 50 } }  // change 50 → how many max you want
  ]);

  const forClient = questions.map(q => ({
    _id: q._id,
    text: q.text,
    options: q.options,
    marks: q.marks,
    negativeMarks: q.negativeMarks,
    section: q.section,
    correctIndex: q.correctIndex
  }));
  res.json(forClient);
});

app.post('/api/admin/questions', async (req, res) => {
  const q = new Question(req.body);
  await q.save();
  res.json(q);
});

app.post('/api/attempt', async (req, res) => {
  try {
    const { user, answers, score, maxScore } = req.body;

    const mappedAnswers = Object.entries(answers).map(([questionId, selectedIndex]) => ({
      question: questionId,
      selectedIndex,
      status: selectedIndex === null ? 'notAnswered' : 'answered'
    }));

    const attempt = new Attempt({
      userId: user,
      answers: mappedAnswers,
      score: score || 0,
      maxScore: maxScore || 0,
      submittedAt: new Date()
    });

    await attempt.save();
    res.json({ success: true, attemptId: attempt._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


app.patch('/api/attempts/:id', async (req, res) => {
  const { questionId, selectedIndex = null, status } = req.body;
  const attempt = await Attempt.findById(req.params.id);
  if (!attempt) return res.status(404).json({ error: 'Attempt not found' });

  const ans = attempt.answers.find(a => a.question.toString() === questionId.toString());
  if (ans) {
    ans.selectedIndex = selectedIndex;
    if (status) ans.status = status;
  }
  await attempt.save();
  res.json(attempt);
});

app.post('/api/attempts/:id/submit', async (req, res) => {
  const attempt = await Attempt.findById(req.params.id).populate('answers.question');
  if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
  if (attempt.submittedAt) return res.status(400).json({ error: 'Already submitted' });

  let score = 0, correct = 0, wrong = 0, notAttempted = 0, maxMarks = 0;

  for (const a of attempt.answers) {
    const q = a.question;
    if (!q) continue;
    maxMarks += q.marks;
    if (a.selectedIndex === null) {
      notAttempted++;
      continue;
    }
    if (a.selectedIndex === q.correctIndex) {
      score += q.marks; correct++;
    } else {
      score -= q.negativeMarks; wrong++;
    }
  }

  attempt.score = score;
  attempt.maxScore = maxMarks;
  attempt.submittedAt = new Date();
  await attempt.save();

  res.json({ score, maxMarks, correct, wrong, notAttempted });
});

app.get('/api/attempts/:id', async (req, res) => {
  const attempt = await Attempt.findById(req.params.id).populate('answers.question');
  if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
  res.json(attempt);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));