import express from 'express';
import { authenticate } from '../middleware/auth.js';
import Event from '../models/Event.js';

const router = express.Router();

// Get all events for user
router.get('/', authenticate, async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;

    const query = {
      $or: [
        { creator: req.user._id },
        { participants: req.user._id }
      ]
    };

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    if (type) {
      query.type = type;
    }

    const events = await Event.find(query)
      .populate('creator', 'name email avatar')
      .populate('participants', 'name email avatar')
      .sort({ date: 1 });

    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single event
router.get('/:id', authenticate, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('creator', 'name email avatar')
      .populate('participants', 'name email avatar');

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user has access
    const hasAccess = event.creator._id.toString() === req.user._id.toString() ||
      event.participants.some(p => p._id.toString() === req.user._id.toString());

    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create event
router.post('/', authenticate, async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      creator: req.user._id
    };

    const event = await Event.create(eventData);
    const populatedEvent = await Event.findById(event._id)
      .populate('creator', 'name email avatar')
      .populate('participants', 'name email avatar');

    res.status(201).json(populatedEvent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update event
router.put('/:id', authenticate, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Only creator can update
    if (event.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    )
    .populate('creator', 'name email avatar')
    .populate('participants', 'name email avatar');

    res.json(updatedEvent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete event
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Only creator can delete
    if (event.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await Event.findByIdAndDelete(req.params.id);

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get upcoming events
router.get('/upcoming/list', authenticate, async (req, res) => {
  try {
    const today = new Date();
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);

    const events = await Event.find({
      $or: [
        { creator: req.user._id },
        { participants: req.user._id }
      ],
      date: {
        $gte: today,
        $lte: thirtyDaysLater
      },
      status: { $ne: 'cancelled' }
    })
    .populate('creator', 'name email avatar')
    .populate('participants', 'name email avatar')
    .sort({ date: 1 })
    .limit(10);

    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
