import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Cake, Calendar, Users, LogOut, User, Bell } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <motion.nav
      className="navbar"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100 }}
    >
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <Cake size={28} />
          <span>BirthdayHub</span>
        </Link>

        <div className="navbar-links">
          <Link to="/dashboard" className="nav-link">
            <Calendar size={20} />
            <span>Dashboard</span>
          </Link>
          <Link to="/birthdays" className="nav-link">
            <Cake size={20} />
            <span>Birthdays</span>
          </Link>
          <Link to="/events" className="nav-link">
            <Calendar size={20} />
            <span>Events</span>
          </Link>
          <Link to="/friends" className="nav-link">
            <Users size={20} />
            <span>Friends</span>
          </Link>
        </div>

        <div className="navbar-actions">
          <button className="icon-button">
            <Bell size={20} />
          </button>
          <div className="user-menu">
            <button className="user-button">
              <img
                src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=6366f1&color=fff`}
                alt={user?.name}
                className="user-avatar"
              />
              <span>{user?.name}</span>
            </button>
            <div className="dropdown-menu">
              <Link to="/profile" className="dropdown-item">
                <User size={16} />
                Profile
              </Link>
              <button onClick={handleLogout} className="dropdown-item">
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
