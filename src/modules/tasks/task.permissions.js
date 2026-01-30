const { ForbiddenError } = require("../../utils/errors")
const { query } = require("../../db")

async function requireRole(taskId, userId, allowedRoles) {
    const result = await query(
        `
        SELECT role
        FROM task_members
        WHERE task_id = $1 AND user_id = $2
        `,
        [taskId, userId]
    )

    if( result.rowCount === 0 ) {
        throw new ForbiddenError("not a task member")
    }

    const { role } = result.rows[0]

    if(!allowedRoles.includes(role)){
        throw new ForbiddenError("insufficient permissions")
    }

    return true
}

module.exports = {
    requireRole
}