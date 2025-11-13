const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
    time: {
      type: String,
    },
    location: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      enum: ['birthday', 'meeting', 'party', 'anniversary', 'reminder', 'other'],
      default: 'other',
    },
    color: {
      type: String,
      default: '#3b82f6',
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    reminderSet: {
      type: Boolean,
      default: false,
    },
    reminderTime: {
      type: Number,
      default: 24,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    friend: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Friend',
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model('Event', eventSchema);
