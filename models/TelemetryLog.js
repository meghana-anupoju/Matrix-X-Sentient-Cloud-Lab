import mongoose from 'mongoose';

const TelemetryLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  labId: {
    type: String,
    required: true,
    index: true,
  },
  labTitle: {
    type: String,
    required: true,
  },
  labSubject: {
    type: String,
    required: true,
    enum: ['physics', 'chemistry', 'biology', 'math'],
  },
  completionTime: {
    type: Number, // in seconds
    required: true,
  },
  interactionSpeed: {
    type: Number, // actions per minute
    required: true,
  },
  errorPatterns: {
    totalErrors: { type: Number, default: 0 },
    repeatedErrors: { type: Number, default: 0 },
    errorTypes: [String],
  },
  hesitationMetrics: {
    avgPauseTime: { type: Number, default: 0 }, // in seconds
    hesitationCount: { type: Number, default: 0 },
    criticalDecisionTime: { type: Number, default: 0 },
  },
  timeToRecovery: {
    type: Number, // seconds to recover from errors
    default: 0,
  },
  successRate: {
    type: Number, // percentage
    required: true,
    min: 0,
    max: 100,
  },
  attemptsCount: {
    type: Number,
    default: 1,
  },
  skillsEngaged: {
    type: [String],
    default: [],
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
}, {
  timestamps: true,
});

// Compound index for efficient queries
TelemetryLogSchema.index({ userId: 1, timestamp: -1 });
TelemetryLogSchema.index({ userId: 1, labSubject: 1, timestamp: -1 });

export default mongoose.models.TelemetryLog || mongoose.model('TelemetryLog', TelemetryLogSchema);
