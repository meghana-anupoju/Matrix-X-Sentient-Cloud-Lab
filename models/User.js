import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  role: {
    type: String,
    enum: ['student', 'parent'],
    default: 'student',
  },
  childId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    // Only for parents - references the student
  },
  gradeLevel: {
    type: Number,
    min: 6,
    max: 12,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

export default mongoose.models.User || mongoose.model('User', UserSchema);
