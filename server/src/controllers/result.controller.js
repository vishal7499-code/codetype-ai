import mongoose from 'mongoose';
import Result from '../models/Result.js';

export async function addResult(req, res, next) {
  try {
    const { kind, mode, wpm, accuracy, score, total, topic } = req.body;
    if (!['typing', 'quiz'].includes(kind)) return res.status(400).json({ message: 'kind must be typing or quiz' });

    const data = { user: req.user._id, kind };
    if (kind === 'typing') Object.assign(data, { mode, wpm: Number(wpm), accuracy: Number(accuracy) });
    else Object.assign(data, { topic, score: Number(score), total: Number(total) });

    const result = await Result.create(data);
    res.status(201).json({ result });
  } catch (err) {
    next(err);
  }
}

export async function myResults(req, res, next) {
  try {
    const results = await Result.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.json({ results });
  } catch (err) {
    next(err);
  }
}

export async function mySummary(req, res, next) {
  try {
    const user = new mongoose.Types.ObjectId(req.user._id);
    const [typing] = await Result.aggregate([
      { $match: { user, kind: 'typing' } },
      { $group: { _id: null, tests: { $sum: 1 }, bestWpm: { $max: '$wpm' }, avgAccuracy: { $avg: '$accuracy' } } },
    ]);
    const [quiz] = await Result.aggregate([
      { $match: { user, kind: 'quiz' } },
      { $group: { _id: null, quizzes: { $sum: 1 }, score: { $sum: '$score' }, total: { $sum: '$total' } } },
    ]);
    res.json({
      tests: typing?.tests || 0,
      bestWpm: typing?.bestWpm || 0,
      avgAccuracy: Math.round(typing?.avgAccuracy || 0),
      quizzes: quiz?.quizzes || 0,
      quizPercent: quiz?.total ? Math.round((100 * quiz.score) / quiz.total) : 0,
    });
  } catch (err) {
    next(err);
  }
}
