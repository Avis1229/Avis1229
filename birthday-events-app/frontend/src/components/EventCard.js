import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Users, Edit, Trash2 } from 'lucide-react';
import { formatDate, formatTime, formatRelativeTime } from '../utils/helpers';
import './EventCard.css';

const EventCard = ({ event, onEdit, onDelete }) => {
  const eventDate = new Date(event.date);
  const isPast = eventDate < new Date();

  return (
    <motion.div
      className={`event-card ${isPast ? 'past-event' : ''}`}
      style={{ borderLeftColor: event.color }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5, boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)' }}
      transition={{ duration: 0.3 }}
    >
      <div className="event-card-header">
        <div className="event-type" style={{ backgroundColor: event.color }}>
          {event.type}
        </div>
        <div className="event-time-badge">
          {formatRelativeTime(event.date)}
        </div>
      </div>

      <h3 className="event-title">{event.title}</h3>
      {event.description && (
        <p className="event-description">{event.description}</p>
      )}

      <div className="event-details">
        <div className="event-detail">
          <Calendar size={16} />
          <span>{formatDate(event.date, 'MMM dd, yyyy')}</span>
        </div>
        {!event.isAllDay && (
          <div className="event-detail">
            <Clock size={16} />
            <span>{formatTime(event.date)}</span>
          </div>
        )}
        {event.location && (
          <div className="event-detail">
            <MapPin size={16} />
            <span>{event.location}</span>
          </div>
        )}
        {event.participants && event.participants.length > 0 && (
          <div className="event-detail">
            <Users size={16} />
            <span>{event.participants.length} participants</span>
          </div>
        )}
      </div>

      {event.participants && event.participants.length > 0 && (
        <div className="event-participants">
          {event.participants.slice(0, 3).map((participant) => (
            <img
              key={participant._id}
              src={participant.avatar || `https://ui-avatars.com/api/?name=${participant.name}&background=random`}
              alt={participant.name}
              className="participant-avatar"
              title={participant.name}
            />
          ))}
          {event.participants.length > 3 && (
            <div className="more-participants">+{event.participants.length - 3}</div>
          )}
        </div>
      )}

      <div className="event-card-actions">
        <motion.button
          className="btn-edit"
          onClick={() => onEdit(event)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Edit size={18} />
          Edit
        </motion.button>
        <motion.button
          className="btn-delete"
          onClick={() => onDelete(event._id)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Trash2 size={18} />
          Delete
        </motion.button>
      </div>
    </motion.div>
  );
};

export default EventCard;
