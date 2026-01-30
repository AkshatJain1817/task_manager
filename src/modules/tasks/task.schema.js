const {z} = require("zod");

const createTaskSchema = z.object({
    body:z.object({
        title: z.string().min(1, "title is required"),
        description: z.string().optional(),
    })
})

const updateTaskSchema = z.object({
    body: z.object({
        title: z.string().min(1).optional(),
        description: z.string().optional(),
        status: z.enum(["todo", "in_progress", "done" ]).optional(),
    }),
    params: z.object({
        taskId: z.string().uuid(),
    }),
})

const inviteUserSchema = z.object({
    body:z.object({
        email: z.string().email(),
    }),
    params: z.object({
        taskId: z.string().uuid(),
    })
})


module.exports = {
    createTaskSchema,
    updateTaskSchema,
    inviteUserSchema,
};