import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    kind: { type: String, enum: ['typing', 'quiz'], required: true },
    mode: { type: String, trim: true, maxlength: 60 }, // e.g. "English sentences", "Hindi: Mangal"
    wpm: { type: Number, min: 0, max: 300 },
    accuracy: { type: Number, min: 0, max: 100 },
    score: { type: Number, min: 0 },
    total: { type: Number, min: 1 },
    topic: { type: String, trim: true, maxlength: 80 },
  },
  { timestamps: true }
);

export default mongoose.model('Result', resultSchema);
