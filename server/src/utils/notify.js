const Notification = require('../models/Notification');

module.exports = async function notify(userId, { title, message, type = 'system', href = '/app/dashboard' }) {
  try {
    return await Notification.create({ userId, title, message, type, href });
  } catch (error) {
    console.error('Could not create notification:', error.message);
    return null;
  }
};
