const Notification = require('../models/Notification');

/**
 * Create a notification record.
 * @param {string} type - 'announcement' | 'alert' | 'reward'
 * @param {string} title
 * @param {string} message
 * @param {mongoose.Types.ObjectId} [sentBy] - Admin ID (optional)
 */
const sendNotification = async (type, title, message, sentBy = null) => {
  await Notification.create({ title, message, type, sentBy });
};

module.exports = { sendNotification };
