const express = require('express');
const {
  getFriends,
  getFriendById,
  createFriend,
  updateFriend,
  deleteFriend,
  getUpcomingBirthdays,
} = require('../controllers/friendController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/').get(protect, getFriends).post(protect, createFriend);
router.get('/birthdays/upcoming', protect, getUpcomingBirthdays);
router
  .route('/:id')
  .get(protect, getFriendById)
  .put(protect, updateFriend)
  .delete(protect, deleteFriend);

module.exports = router;
