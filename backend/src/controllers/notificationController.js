import * as notificationService from "../services/notificationService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getMyNotifications = asyncHandler(async (req, res) => {
  const data = await notificationService.getUserNotifications(
    req.user._id,
    req.query
  );
  return sendSuccess(res, 200, data, "Notifications fetched");
});

export const markRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markNotificationRead(
    req.params.id,
    req.user._id
  );
  return sendSuccess(res, 200, { notification }, "Notification marked as read");
});

export const markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllNotificationsRead(req.user._id);
  return sendSuccess(res, 200, null, "All notifications marked as read");
});
