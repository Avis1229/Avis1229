import express from 'express';
import { authenticate } from '../middleware/auth.js';
import Birthday from '../models/Birthday.js';
import User from '../models/User.js';

const router = express.Router();

// Get all birthdays for user
router.get('/', authenticate, async (req, res) => {
  try {
    const { month, upcoming } = req.query;

    const query = { owner: req.user._id };

    if (month) {
      const monthNum = parseInt(month);
      const startDate = new Date(new Date().getFullYear(), monthNum - 1, 1);
      const endDate = new Date(new Date().getFullYear(), monthNum, 0);

      query.date = {
        $gte: startDate,
        $lte: endDate
      };
    }

    const birthdays = await Birthday.find(query)
      .populate('user', 'name email avatar')
      .sort({ date: 1 });

    // Filter for upcoming birthdays if requested
    if (upcoming) {
      const today = new Date();
      const thirtyDaysLater = new Date();
      thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);

      const upcomingBirthdays = birthdays.filter(b => {
        const birthdayThisYear = new Date(today.getFullYear(), b.date.getMonth(), b.date.getDate());
        const birthdayNextYear = new Date(today.getFullYear() + 1, b.date.getMonth(), b.date.getDate());

        return (birthdayThisYear >= today && birthdayThisYear <= thirtyDaysLater) ||
               (birthdayNextYear >= today && birthdayNextYear <= thirtyDaysLater);
      });

      return res.json(upcomingBirthdays);
    }

    res.json(birthdays);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get birthdays for today
router.get('/today', authenticate, async (req, res) => {
  try {
    const today = new Date();
    const month = today.getMonth();
    const day = today.getDate();

    const birthdays = await Birthday.find({ owner: req.user._id })
      .populate('user', 'name email avatar');

    const todayBirthdays = birthdays.filter(b => {
      return b.date.getMonth() === month && b.date.getDate() === day;
    });

    res.json(todayBirthdays);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get upcoming birthdays
router.get('/upcoming', authenticate, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const today = new Date();

    const birthdays = await Birthday.find({ owner: req.user._id })
      .populate('user', 'name email avatar');

    const upcomingBirthdays = birthdays.filter(b => {
      const birthdayThisYear = new Date(today.getFullYear(), b.date.getMonth(), b.date.getDate());
      const birthdayNextYear = new Date(today.getFullYear() + 1, b.date.getMonth(), b.date.getDate());

      const daysUntilThisYear = Math.ceil((birthdayThisYear - today) / (1000 * 60 * 60 * 24));
      const daysUntilNextYear = Math.ceil((birthdayNextYear - today) / (1000 * 60 * 60 * 24));

      return (daysUntilThisYear >= 0 && daysUntilThisYear <= days) ||
             (daysUntilNextYear >= 0 && daysUntilNextYear <= days);
    }).map(b => {
      const birthdayThisYear = new Date(today.getFullYear(), b.date.getMonth(), b.date.getDate());
      const birthdayNextYear = new Date(today.getFullYear() + 1, b.date.getMonth(), b.date.getDate());

      const daysUntilThisYear = Math.ceil((birthdayThisYear - today) / (1000 * 60 * 60 * 24));
      const daysUntil = daysUntilThisYear >= 0 ? daysUntilThisYear :
                        Math.ceil((birthdayNextYear - today) / (1000 * 60 * 60 * 24));

      return {
        ...b.toObject(),
        daysUntil
      };
    }).sort((a, b) => a.daysUntil - b.daysUntil);

    res.json(upcomingBirthdays);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create birthday
router.post('/', authenticate, async (req, res) => {
  try {
    const birthdayData = {
      ...req.body,
      owner: req.user._id
    };

    const birthday = await Birthday.create(birthdayData);
    const populatedBirthday = await Birthday.findById(birthday._id)
      .populate('user', 'name email avatar');

    res.status(201).json(populatedBirthday);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update birthday
router.put('/:id', authenticate, async (req, res) => {
  try {
    const birthday = await Birthday.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!birthday) {
      return res.status(404).json({ error: 'Birthday not found' });
    }

    const updatedBirthday = await Birthday.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('user', 'name email avatar');

    res.json(updatedBirthday);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete birthday
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const birthday = await Birthday.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!birthday) {
      return res.status(404).json({ error: 'Birthday not found' });
    }

    await Birthday.findByIdAndDelete(req.params.id);

    res.json({ message: 'Birthday deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark birthday as wished
router.patch('/:id/wished', authenticate, async (req, res) => {
  try {
    const birthday = await Birthday.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { wished: true },
      { new: true }
    ).populate('user', 'name email avatar');

    if (!birthday) {
      return res.status(404).json({ error: 'Birthday not found' });
    }

    res.json(birthday);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Import birthdays from friends
router.post('/import-friends', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('friends');

    const birthdaysToCreate = [];

    for (const friend of user.friends) {
      if (friend.birthday) {
        // Check if birthday already exists
        const existingBirthday = await Birthday.findOne({
          owner: req.user._id,
          user: friend._id
        });

        if (!existingBirthday) {
          birthdaysToCreate.push({
            name: friend.name,
            date: friend.birthday,
            user: friend._id,
            owner: req.user._id,
            relationship: 'friend',
            email: friend.email,
            avatar: friend.avatar,
            source: 'friend'
          });
        }
      }
    }

    const createdBirthdays = await Birthday.insertMany(birthdaysToCreate);

    res.json({
      message: `Imported ${createdBirthdays.length} birthdays`,
      birthdays: createdBirthdays
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
