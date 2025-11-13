const mongoose = require('mongoose');

const friendSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    birthday: {
      type: Date,
      required: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    socialMedia: {
      facebook: String,
      instagram: String,
      twitter: String,
    },
    notes: {
      type: String,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

friendSchema.index({ user: 1, birthday: 1 });

module.exports = mongoose.model('Friend', friendSchema);
