import mongoose from 'mongoose';

const SkillProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true,
  },
  skills: {
    grit: {
      score: { type: Number, default: 50, min: 0, max: 100 },
      history: [{
        score: Number,
        timestamp: { type: Date, default: Date.now },
        labId: String,
      }],
    },
    logic: {
      score: { type: Number, default: 50, min: 0, max: 100 },
      history: [{
        score: Number,
        timestamp: { type: Date, default: Date.now },
        labId: String,
      }],
    },
    curiosity: {
      score: { type: Number, default: 50, min: 0, max: 100 },
      history: [{
        score: Number,
        timestamp: { type: Date, default: Date.now },
        labId: String,
      }],
    },
    persistence: {
      score: { type: Number, default: 50, min: 0, max: 100 },
      history: [{
        score: Number,
        timestamp: { type: Date, default: Date.now },
        labId: String,
      }],
    },
    creativity: {
      score: { type: Number, default: 50, min: 0, max: 100 },
      history: [{
        score: Number,
        timestamp: { type: Date, default: Date.now },
        labId: String,
      }],
    },
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

export default mongoose.models.SkillProfile || mongoose.model('SkillProfile', SkillProfileSchema);
