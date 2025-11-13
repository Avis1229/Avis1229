import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  date: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date
  },
  location: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['meeting', 'birthday', 'anniversary', 'holiday', 'other'],
    default: 'other'
  },
  color: {
    type: String,
    default: '#3b82f6'
  },
  isAllDay: {
    type: Boolean,
    default: false
  },
  reminders: [{
    time: Date,
    message: String
  }],
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming'
  }
}, {
  timestamps: true
});

// Index for faster queries
eventSchema.index({ date: 1, creator: 1 });
eventSchema.index({ participants: 1 });

export default mongoose.model('Event', eventSchema);
