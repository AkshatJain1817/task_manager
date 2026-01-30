const taskService = require("./task.service");

async function createTask(req, res, next) {
    try{
        const task = await taskService.createTask({
            title: req.body.title,
            description: req.body.description,
            userId: req.user.id,
        })

        res.status(201).json({task});
    }catch(err){
        next(err);
    }
}

async function getUserTasks(req, res, next){
    try{
        const tasks = await taskService.getUserTasks(req.user.id);
        res.json({tasks});
    }catch(err){
        next(err);
    }
}

async function updateTask(req, res, next){
    try{
        const task = await taskService.updateTask({
            taskId: req.params.taskId,
            userId: req.user.id,
            ...req.body,
        });
        res.json({task});
    }catch(err){
        if(err.message === "Access denied"){
            return res.status(403).json({message: "Access denied"});
        }
        next(err);
    }
}

async function inviteUser(req, res, next){
    try{
        const result = await taskService.inviteUserToTask({
            taskId: req.params.taskId,
            ownerId: req.user.id,
            email: req.body.email,
        })

        res.json({message: "User invited ", ...result});
    }catch(err){
        if(
            err.message === "Only owners can invite users" ||
            err.message === "User not found"
        ){
            return res.status(403).json({message: err.message});
        }
        next(err);
    }
}

async function archiveTask (req, res, next){
    try {
        const task = await taskService.archivedTask({
            taskId: req.params.taskId,
            userId: req.user.id,
        })

        res.json(task);
    } catch (error) {
        next(error);
    }
}

async function getArchivedTasks (req, res, next){
    try {
        const tasks =  await taskService.getArchivedTasks(req.user.id);
        res.json({tasks});
    } catch (error) {
        next(error);
    }
}    

async function getTaskById (req, res, next){
    try {
        const task =  await taskService.getTaskById(req.params.taskId, req.user.id);
        res.json({task});
    } catch (error) {
        next(error);
    }
}

module.exports = {
    inviteUser,
    createTask,
    getUserTasks,
    updateTask,
    archiveTask,
    getArchivedTasks,
    getTaskById,
};