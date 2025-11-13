import mongoose from 'mongoose';

const birthdaySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  date: {
    type: Date,
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  relationship: {
    type: String,
    enum: ['friend', 'family', 'colleague', 'other'],
    default: 'friend'
  },
  notes: {
    type: String,
    trim: true
  },
  phone: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    trim: true
  },
  avatar: {
    type: String
  },
  reminded: {
    type: Boolean,
    default: false
  },
  wished: {
    type: Boolean,
    default: false
  },
  source: {
    type: String,
    enum: ['manual', 'google', 'facebook', 'friend'],
    default: 'manual'
  }
}, {
  timestamps: true
});

// Index for faster birthday lookups
birthdaySchema.index({ date: 1, owner: 1 });
birthdaySchema.index({ owner: 1 });

export default mongoose.model('Birthday', birthdaySchema);
