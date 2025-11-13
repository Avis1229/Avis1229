import React from 'react';
import { motion } from 'framer-motion';
import { Cake, Calendar, Gift, Mail, Phone, Trash2, CheckCircle } from 'lucide-react';
import { formatDate, getDaysUntilBirthday, getAge } from '../utils/helpers';
import './BirthdayCard.css';

const BirthdayCard = ({ birthday, onDelete, onWish }) => {
  const daysUntil = getDaysUntilBirthday(birthday.date);
  const age = getAge(birthday.date);

  const getStatusText = () => {
    if (daysUntil === 0) return 'Today!';
    if (daysUntil === 1) return 'Tomorrow';
    if (daysUntil < 7) return `In ${daysUntil} days`;
    return formatDate(birthday.date, 'MMM dd');
  };

  const getStatusColor = () => {
    if (daysUntil === 0) return '#ef4444';
    if (daysUntil <= 7) return '#f59e0b';
    return '#6366f1';
  };

  return (
    <motion.div
      className="birthday-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      whileHover={{ y: -5, boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)' }}
      transition={{ duration: 0.3 }}
    >
      <div className="birthday-card-header">
        <img
          src={birthday.avatar || birthday.user?.avatar || `https://ui-avatars.com/api/?name=${birthday.name}&background=random&color=fff`}
          alt={birthday.name}
          className="birthday-avatar"
        />
        <div className="birthday-info">
          <h3>{birthday.name}</h3>
          <p className="birthday-relationship">{birthday.relationship}</p>
        </div>
        <motion.div
          className="birthday-status"
          style={{ backgroundColor: getStatusColor() }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
        >
          <Cake size={16} />
          <span>{getStatusText()}</span>
        </motion.div>
      </div>

      <div className="birthday-card-body">
        <div className="birthday-detail">
          <Calendar size={16} />
          <span>{formatDate(birthday.date, 'MMMM dd, yyyy')}</span>
        </div>
        <div className="birthday-detail">
          <Gift size={16} />
          <span>Turning {age + (daysUntil < 0 ? 1 : 0)} years old</span>
        </div>
        {birthday.email && (
          <div className="birthday-detail">
            <Mail size={16} />
            <span>{birthday.email}</span>
          </div>
        )}
        {birthday.phone && (
          <div className="birthday-detail">
            <Phone size={16} />
            <span>{birthday.phone}</span>
          </div>
        )}
        {birthday.notes && (
          <p className="birthday-notes">{birthday.notes}</p>
        )}
      </div>

      <div className="birthday-card-actions">
        {!birthday.wished && (
          <motion.button
            className="btn-wish"
            onClick={() => onWish(birthday._id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <CheckCircle size={18} />
            Mark as Wished
          </motion.button>
        )}
        {birthday.wished && (
          <div className="wished-badge">
            <CheckCircle size={16} />
            Already Wished
          </div>
        )}
        <motion.button
          className="btn-delete"
          onClick={() => onDelete(birthday._id)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Trash2 size={18} />
        </motion.button>
      </div>
    </motion.div>
  );
};

export default BirthdayCard;
