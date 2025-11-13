import express from 'express';
import { authenticate } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Get all friends
router.get('/', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('friends', 'name email avatar birthday');

    res.json(user.friends);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send friend request (simplified - just add as friend)
router.post('/add/:userId', authenticate, async (req, res) => {
  try {
    const friendId = req.params.userId;

    if (friendId === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot add yourself as friend' });
    }

    const friend = await User.findById(friendId);

    if (!friend) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Add friend to current user
    const user = await User.findById(req.user._id);

    if (user.friends.includes(friendId)) {
      return res.status(400).json({ error: 'Already friends' });
    }

    user.friends.push(friendId);
    await user.save();

    // Add current user to friend's list (mutual friendship)
    if (!friend.friends.includes(req.user._id)) {
      friend.friends.push(req.user._id);
      await friend.save();
    }

    const updatedUser = await User.findById(req.user._id)
      .populate('friends', 'name email avatar birthday');

    res.json(updatedUser.friends);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove friend
router.delete('/:userId', authenticate, async (req, res) => {
  try {
    const friendId = req.params.userId;

    // Remove from current user's friends
    const user = await User.findById(req.user._id);
    user.friends = user.friends.filter(f => f.toString() !== friendId);
    await user.save();

    // Remove from friend's friends list
    const friend = await User.findById(friendId);
    if (friend) {
      friend.friends = friend.friends.filter(f => f.toString() !== req.user._id.toString());
      await friend.save();
    }

    const updatedUser = await User.findById(req.user._id)
      .populate('friends', 'name email avatar birthday');

    res.json(updatedUser.friends);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get friends with upcoming birthdays
router.get('/birthdays/upcoming', authenticate, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const today = new Date();

    const user = await User.findById(req.user._id)
      .populate('friends', 'name email avatar birthday');

    const friendsWithUpcomingBirthdays = user.friends
      .filter(friend => friend.birthday)
      .map(friend => {
        const birthdayThisYear = new Date(today.getFullYear(), friend.birthday.getMonth(), friend.birthday.getDate());
        const birthdayNextYear = new Date(today.getFullYear() + 1, friend.birthday.getMonth(), friend.birthday.getDate());

        const daysUntilThisYear = Math.ceil((birthdayThisYear - today) / (1000 * 60 * 60 * 24));
        const daysUntilNextYear = Math.ceil((birthdayNextYear - today) / (1000 * 60 * 60 * 24));

        const daysUntil = daysUntilThisYear >= 0 ? daysUntilThisYear : daysUntilNextYear;

        return {
          ...friend.toObject(),
          daysUntil
        };
      })
      .filter(friend => friend.daysUntil >= 0 && friend.daysUntil <= days)
      .sort((a, b) => a.daysUntil - b.daysUntil);

    res.json(friendsWithUpcomingBirthdays);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
