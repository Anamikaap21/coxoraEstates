import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { ADMIN_ROLES } from "../constants/roles.js";

export const createNotification = async ({
  userId,
  title,
  message,
  type = "system",
  link = "",
}) => {
  if (!userId) return null;
  return Notification.create({
    user: userId,
    title,
    message,
    type,
    link,
  });
};

export const notifyAdmins = async ({ title, message, type = "system", link = "" }) => {
  const admins = await User.find({
    role: { $in: ADMIN_ROLES },
    isActive: true,
  }).select("_id");

  if (!admins.length) return [];

  const docs = admins.map((admin) => ({
    user: admin._id,
    title,
    message,
    type,
    link,
  }));

  return Notification.insertMany(docs);
};

export const getUserNotifications = async (userId, { page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const [items, total, unreadCount] = await Promise.all([
    Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments({ user: userId }),
    Notification.countDocuments({ user: userId, isRead: false }),
  ]);

  return { items, total, unreadCount };
};

export const markNotificationRead = async (notificationId, userId) => {
  return Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );
};

export const markAllNotificationsRead = async (userId) => {
  return Notification.updateMany(
    { user: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};
