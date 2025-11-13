const Friend = require('../models/Friend');
const Event = require('../models/Event');

const getFriends = async (req, res) => {
  try {
    const friends = await Friend.find({ user: req.user._id }).sort({ name: 1 });
    res.json(friends);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getFriendById = async (req, res) => {
  try {
    const friend = await Friend.findById(req.params.id);

    if (friend && friend.user.toString() === req.user._id.toString()) {
      res.json(friend);
    } else {
      res.status(404).json({ message: 'Friend not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createFriend = async (req, res) => {
  try {
    const { name, email, phone, birthday, avatar, socialMedia, notes } = req.body;

    const friend = await Friend.create({
      name,
      email,
      phone,
      birthday,
      avatar,
      socialMedia,
      notes,
      user: req.user._id,
    });

    const birthdayEvent = await Event.create({
      title: `${name}'s Birthday`,
      description: `Birthday celebration for ${name}`,
      date: birthday,
      category: 'birthday',
      color: '#ec4899',
      isRecurring: true,
      reminderSet: true,
      reminderTime: 24,
      user: req.user._id,
      friend: friend._id,
    });

    res.status(201).json(friend);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateFriend = async (req, res) => {
  try {
    const friend = await Friend.findById(req.params.id);

    if (friend && friend.user.toString() === req.user._id.toString()) {
      const oldBirthday = friend.birthday;
      
      friend.name = req.body.name || friend.name;
      friend.email = req.body.email || friend.email;
      friend.phone = req.body.phone || friend.phone;
      friend.birthday = req.body.birthday || friend.birthday;
      friend.avatar = req.body.avatar || friend.avatar;
      friend.socialMedia = req.body.socialMedia || friend.socialMedia;
      friend.notes = req.body.notes || friend.notes;

      const updatedFriend = await friend.save();

      if (req.body.birthday && oldBirthday.toString() !== req.body.birthday) {
        await Event.updateMany(
          { friend: friend._id, category: 'birthday' },
          { date: req.body.birthday, title: `${friend.name}'s Birthday` }
        );
      }

      res.json(updatedFriend);
    } else {
      res.status(404).json({ message: 'Friend not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteFriend = async (req, res) => {
  try {
    const friend = await Friend.findById(req.params.id);

    if (friend && friend.user.toString() === req.user._id.toString()) {
      await Event.deleteMany({ friend: friend._id });
      await Friend.deleteOne({ _id: req.params.id });
      res.json({ message: 'Friend removed' });
    } else {
      res.status(404).json({ message: 'Friend not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUpcomingBirthdays = async (req, res) => {
  try {
    const friends = await Friend.find({ user: req.user._id });
    
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentDay = today.getDate();
    
    const upcomingBirthdays = friends
      .map(friend => {
        const birthday = new Date(friend.birthday);
        const birthdayMonth = birthday.getMonth();
        const birthdayDay = birthday.getDate();
        
        let daysUntil;
        if (birthdayMonth > currentMonth || (birthdayMonth === currentMonth && birthdayDay >= currentDay)) {
          const thisYearBirthday = new Date(today.getFullYear(), birthdayMonth, birthdayDay);
          daysUntil = Math.ceil((thisYearBirthday - today) / (1000 * 60 * 60 * 24));
        } else {
          const nextYearBirthday = new Date(today.getFullYear() + 1, birthdayMonth, birthdayDay);
          daysUntil = Math.ceil((nextYearBirthday - today) / (1000 * 60 * 60 * 24));
        }
        
        return {
          ...friend.toObject(),
          daysUntil,
        };
      })
      .filter(friend => friend.daysUntil <= 30)
      .sort((a, b) => a.daysUntil - b.daysUntil);
    
    res.json(upcomingBirthdays);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getFriends,
  getFriendById,
  createFriend,
  updateFriend,
  deleteFriend,
  getUpcomingBirthdays,
};
