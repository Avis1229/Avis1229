import { format, formatDistanceToNow, differenceInDays, addYears } from 'date-fns';

export const formatDate = (date, formatStr = 'MMM dd, yyyy') => {
  return format(new Date(date), formatStr);
};

export const formatTime = (date) => {
  return format(new Date(date), 'hh:mm a');
};

export const formatRelativeTime = (date) => {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const getDaysUntilBirthday = (birthday) => {
  const today = new Date();
  const birthdayThisYear = new Date(today.getFullYear(), new Date(birthday).getMonth(), new Date(birthday).getDate());

  let daysUntil = differenceInDays(birthdayThisYear, today);

  if (daysUntil < 0) {
    const birthdayNextYear = addYears(birthdayThisYear, 1);
    daysUntil = differenceInDays(birthdayNextYear, today);
  }

  return daysUntil;
};

export const getAge = (birthday) => {
  const today = new Date();
  const birthDate = new Date(birthday);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age;
};

export const getEventColor = (type) => {
  const colors = {
    meeting: '#3b82f6',
    birthday: '#ec4899',
    anniversary: '#8b5cf6',
    holiday: '#10b981',
    other: '#6366f1'
  };
  return colors[type] || colors.other;
};

export const generateAvatarUrl = (name) => {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=200`;
};

export const truncateText = (text, maxLength) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

export const getMonthName = (monthIndex) => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[monthIndex];
};
