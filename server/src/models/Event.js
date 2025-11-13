import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: String,
    date: { type: Date, required: true },
    type: { type: String, enum: ['personal', 'friend-birthday', 'social'], default: 'personal' },
    friend: {
      name: String,
      socialLinks: {
        facebook: String,
        instagram: String,
        twitter: String,
      },
    },
  },
  { timestamps: true }
);

const Event = mongoose.model('Event', eventSchema);
export default Event;
