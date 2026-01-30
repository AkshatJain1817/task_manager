const notificationService = require("./notifiaction.service");
const { NotFoundError } = require("../../utils/errors");

async function getMyNotifications(req, res, next) {
  try {
    const notifications = await notificationService.getUserNotifications(
      req.user.id
    );
    res.json({ notifications });
  } catch (err) {
    next(err);
  }
}

async function markAsRead(req, res, next) {
  try {
    const notification = await notificationService.markNotificationAsRead(
      req.params.notificationId,
      req.user.id
    );

    if (!notification) {
      throw new NotFoundError("Notification not found");
    }

    res.json({ notification });
  } catch (err) {
    next(err);
  }
}

async function markAllAsRead(req, res, next) {
  try {
    await notificationService.markAllAsRead(req.user.id);
    res.json({ message: "All notifications marked as read" });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
};
