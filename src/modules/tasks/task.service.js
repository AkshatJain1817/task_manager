const {query} = require("../../db");
const { requireRole } = require("./task.permissions");
const { getIo } = require("../../sockets/socketStore")
const { ForbiddenError, NotFoundError, BadRequestError } = require("../../utils/errors");
const { logActivity } = require("./task.activity");
const {createNotification} = require("../notification/notifiaction.service");

async function createTask({ title, description, userId}){
    const result = await query(
        `
        INSERT INTO tasks (title, description, created_by)
        VALUES ($1, $2, $3)
        RETURNING id, title, description, status, created_at
        `,
        [title, description || null , userId]
    );

    const task = result.rows[0];

    if(!task || !task.id){
        throw new BadRequestError("Failed to create task");
    }

    await query(
        `
        INSERT INTO task_members (task_id, user_id, role)
        VALUES ($1,$2, 'owner')
        `,
        [task.id, userId]
    );

    const io = getIo();
    if(io){
        io.to(`user:${userId}`).emit("taskCreated", task);
    }

    return task;
}

async function getUserTasks(userId){
    const result = await query(
        `
        SELECT t.*
        FROM tasks t
        JOIN task_members tm ON tm.task_id = t.id
        WHERE tm.user_id = $1
        AND t.archived_at IS NULL
        ORDER BY t.created_at DESC
        `,
        [userId]
    );

    return result.rows;
}

async function updateTask({ taskId, userId, title, description, status}){
    const access = await query(
        `
        SELECT 1
        FROM task_members
        WHERE task_id = $1 AND user_id =$2
        `,
        [taskId, userId]
    );

    if(access.rowCount === 0){
        throw new ForbiddenError("Access denied");
    }

    const result = await query(
        `
        UPDATE tasks
        SET
            title = COALESCE($1, title),
            description = COALESCE($2, description),
            status = COALESCE($3, status),
            updated_at = NOW()
        WHERE id = $4
        RETURNING *
        `,
        [title, description, status, taskId]
    );

    await requireRole(taskId, userId, ["owner", "editor"])

    const task = result.rows[0];

    const io = getIo();
    if(io){
        io.to(`task:${taskId}`).emit("taskUpdated", {task});
    }

    await logActivity({
        taskId,
        userId,
        action: "Task updated",
    })

    return task;
}

async function inviteUserToTask({ taskId, ownerId, email}){
    const ownerCheck = await query(
        `
        SELECT 1
        FROM task_members
        WHERE task_id = $1 AND user_id = $2 AND role = 'owner'
        `,
        [taskId, ownerId]
    );

    if(ownerCheck.rowCount === 0){
        throw new ForbiddenError("Only owner can invite users")
    }

    const userResult = await query(
        `SELECT id FROM users WHERE email = $1`,
        [email]
    );

    if(userResult.rowCount === 0){
        throw new NotFoundError("User not found");
    }

    const invitedUserId = userResult.rows[0].id;

    await query(
        `
        INSERT INTO task_members (task_id, user_id, role)
        VALUES ($1, $2, 'editor')
        ON CONFLICT DO NOTHING
        `,
        [taskId, invitedUserId]
    )

    await requireRole(taskId, ownerId, ["owner", "editor"])

    await createNotification({
        userId: invitedUserId,
        type: "task_invitation",
        payload: { taskId },
    })

    const io = getIo();
    if(io){
        io.to(`user:${invitedUserId}`).emit("taskInvitation", {taskId});
    }

    return {invitedUserId};
}

async function archivedTask({taskId, userId}){
    await requireRole(taskId, userId, ["owner"])

    const result = await query(
        `
        UPDATE tasks
        SET archived_at = NOW()
        WHERE id = $1
        RETURNING *
        `,
        [taskId]
    )

    return result.rows[0]
}

async function getArchivedTasks(userId){
    const result = await query(
        `
        SELECT t.*
        FROM tasks t
        JOIN task_members tm ON tm.task_id = t.id
        WHERE
            tm.user_id = $1
            AND t.archived_at IS NOT NULL
        ORDER BY t.archived_at DESC
        `,
        [userId]
    )

    return result.rows
}

async function getTaskById(taskId){
    const result = await query(
        `
        SELECT *
        FROM tasks
        WHERE id = $1
        `,
        [taskId]
    )
    return result.rows[0];
}

module.exports = {
    createTask,
    getUserTasks,
    updateTask,
    inviteUserToTask,
    archivedTask,
    getArchivedTasks,
    getTaskById,
};