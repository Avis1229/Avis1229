import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cake, Calendar, Users, TrendingUp, Gift, PartyPopper } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import BirthdayCard from '../components/BirthdayCard';
import EventCard from '../components/EventCard';
import { birthdaysAPI, eventsAPI, friendsAPI } from '../services/api';
import { getGreeting } from '../utils/helpers';
import useAuthStore from '../store/useAuthStore';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuthStore();
  const [todayBirthdays, setTodayBirthdays] = useState([]);
  const [upcomingBirthdays, setUpcomingBirthdays] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [stats, setStats] = useState({
    totalBirthdays: 0,
    totalEvents: 0,
    totalFriends: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [todayRes, upcomingRes, eventsRes, friendsRes, allBirthdaysRes, allEventsRes] = await Promise.all([
        birthdaysAPI.getToday(),
        birthdaysAPI.getUpcoming(7),
        eventsAPI.getUpcoming(),
        friendsAPI.getAll(),
        birthdaysAPI.getAll(),
        eventsAPI.getAll()
      ]);

      setTodayBirthdays(todayRes.data);
      setUpcomingBirthdays(upcomingRes.data.filter(b => b.daysUntil > 0).slice(0, 5));
      setUpcomingEvents(eventsRes.data.slice(0, 5));
      setStats({
        totalBirthdays: allBirthdaysRes.data.length,
        totalEvents: allEventsRes.data.length,
        totalFriends: friendsRes.data.length
      });
    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleWishBirthday = async (id) => {
    try {
      await birthdaysAPI.markAsWished(id);
      toast.success('Marked as wished!');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to mark as wished');
    }
  };

  const handleDeleteBirthday = async (id) => {
    if (!window.confirm('Are you sure you want to delete this birthday?')) return;

    try {
      await birthdaysAPI.delete(id);
      toast.success('Birthday deleted');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to delete birthday');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    try {
      await eventsAPI.delete(id);
      toast.success('Event deleted');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading-container">
          <motion.div
            className="loading-spinner"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <Cake size={48} />
          </motion.div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        <motion.div
          className="dashboard-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div>
            <h1>{getGreeting()}, {user?.name}!</h1>
            <p>Here's what's happening with your events and birthdays</p>
          </div>
        </motion.div>

        <div className="stats-grid">
          <motion.div
            className="stat-card"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)' }}>
              <Cake size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.totalBirthdays}</h3>
              <p>Birthdays Tracked</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' }}>
              <Calendar size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.totalEvents}</h3>
              <p>Events Scheduled</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' }}>
              <Users size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.totalFriends}</h3>
              <p>Friends Connected</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <h3>{upcomingBirthdays.length}</h3>
              <p>Upcoming This Week</p>
            </div>
          </motion.div>
        </div>

        {todayBirthdays.length > 0 && (
          <motion.section
            className="dashboard-section celebration-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="section-header celebration-header">
              <PartyPopper size={28} />
              <h2>🎉 Birthdays Today!</h2>
            </div>
            <div className="birthdays-grid">
              {todayBirthdays.map((birthday) => (
                <BirthdayCard
                  key={birthday._id}
                  birthday={birthday}
                  onDelete={handleDeleteBirthday}
                  onWish={handleWishBirthday}
                />
              ))}
            </div>
          </motion.section>
        )}

        <div className="dashboard-columns">
          <motion.section
            className="dashboard-section"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="section-header">
              <Gift size={24} />
              <h2>Upcoming Birthdays</h2>
            </div>
            {upcomingBirthdays.length > 0 ? (
              <div className="birthdays-list">
                {upcomingBirthdays.map((birthday) => (
                  <BirthdayCard
                    key={birthday._id}
                    birthday={birthday}
                    onDelete={handleDeleteBirthday}
                    onWish={handleWishBirthday}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Cake size={48} />
                <p>No upcoming birthdays this week</p>
              </div>
            )}
          </motion.section>

          <motion.section
            className="dashboard-section"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
          >
            <div className="section-header">
              <Calendar size={24} />
              <h2>Upcoming Events</h2>
            </div>
            {upcomingEvents.length > 0 ? (
              <div className="events-list">
                {upcomingEvents.map((event) => (
                  <EventCard
                    key={event._id}
                    event={event}
                    onEdit={() => {}}
                    onDelete={handleDeleteEvent}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Calendar size={48} />
                <p>No upcoming events</p>
              </div>
            )}
          </motion.section>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
