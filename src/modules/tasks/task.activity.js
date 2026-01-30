const { query } = require("../../db");

async function logActivity({ taskId, userId, action }) {
  await query(
    `
    INSERT INTO task_activity (task_id, user_id, action)
    VALUES ($1, $2, $3)
    `,
    [taskId, userId, action]
  );
}

module.exports = {
  logActivity,
};
