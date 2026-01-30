const { query } = require("../../db");

async function createNotification({ userId, type, payload }) {
  await query(
    `
    INSERT INTO notifications (user_id, type, payload)
    VALUES ($1, $2, $3)
    `,
    [userId, type, payload]
  );
}

async function getUserNotifications(userId) {
  const result = await query(
    `
    SELECT *
    FROM notifications
    WHERE user_id = $1
    ORDER BY created_at DESC
    `,
    [userId]
  );

  return result.rows;
}

async function markNotificationAsRead(notificationId, userId) {
  const result = await query(
    `
    UPDATE notifications
    SET read = true
    WHERE id = $1 AND user_id = $2
    RETURNING *
    `,
    [notificationId, userId]
  );

  return result.rows[0];
}

async function markAllAsRead(userId) {
  await query(
    `
    UPDATE notifications
    SET read = true
    WHERE user_id = $1
    `,
    [userId]
  );
}

module.exports = {
  createNotification,
  getUserNotifications,
  markNotificationAsRead,
  markAllAsRead,
};
