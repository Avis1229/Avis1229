const Event = require('../models/Event');

const getEvents = async (req, res) => {
  try {
    const events = await Event.find({ user: req.user._id })
      .populate('friend', 'name avatar')
      .sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('friend', 'name avatar birthday');

    if (event && event.user.toString() === req.user._id.toString()) {
      res.json(event);
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      time,
      location,
      category,
      color,
      isRecurring,
      reminderSet,
      reminderTime,
      friend,
    } = req.body;

    const event = await Event.create({
      title,
      description,
      date,
      time,
      location,
      category,
      color,
      isRecurring,
      reminderSet,
      reminderTime,
      friend,
      user: req.user._id,
    });

    const populatedEvent = await Event.findById(event._id).populate('friend', 'name avatar');
    res.status(201).json(populatedEvent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (event && event.user.toString() === req.user._id.toString()) {
      event.title = req.body.title || event.title;
      event.description = req.body.description || event.description;
      event.date = req.body.date || event.date;
      event.time = req.body.time || event.time;
      event.location = req.body.location || event.location;
      event.category = req.body.category || event.category;
      event.color = req.body.color || event.color;
      event.isRecurring = req.body.isRecurring !== undefined ? req.body.isRecurring : event.isRecurring;
      event.reminderSet = req.body.reminderSet !== undefined ? req.body.reminderSet : event.reminderSet;
      event.reminderTime = req.body.reminderTime || event.reminderTime;
      event.friend = req.body.friend || event.friend;

      const updatedEvent = await event.save();
      const populatedEvent = await Event.findById(updatedEvent._id).populate('friend', 'name avatar');
      res.json(populatedEvent);
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (event && event.user.toString() === req.user._id.toString()) {
      await Event.deleteOne({ _id: req.params.id });
      res.json({ message: 'Event removed' });
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUpcomingEvents = async (req, res) => {
  try {
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    const events = await Event.find({
      user: req.user._id,
      date: { $gte: today, $lte: thirtyDaysFromNow },
    })
      .populate('friend', 'name avatar')
      .sort({ date: 1 })
      .limit(10);

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getUpcomingEvents,
};
