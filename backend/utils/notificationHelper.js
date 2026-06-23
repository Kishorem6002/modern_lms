const Notification = require('../models/Notification');

/**
 * Centralized Notification Helper
 * Sends notifications to roles, departments, or specific students
 */
exports.sendNotification = async ({ 
  title, 
  message, 
  type = 'announcement', 
  roles = ['student'], 
  dept = null, 
  students = [], 
  senderId = null, 
  senderModel = 'Admin' 
}) => {
  try {
    const notification = await Notification.create({
      title,
      message,
      type,
      targetRoles: roles,
      targetDepartment: dept,
      targetStudents: students,
      sentBy: senderId,
      senderModel: senderModel
    });
    return { success: true, notification };
  } catch (err) {
    console.error('Notification Error:', err);
    return { success: false, error: err.message };
  }
};
