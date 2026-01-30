const express = require("express");
const controller = require("./task.controller");
const authMiddleware = require("../../middleware/auth.middleware");
const validate = require("../../middleware/validate.middleware");
const Schema = require("./task.schema")

const router = express.Router();

router.use(authMiddleware);

router.post("/", validate(Schema.createTaskSchema), controller.createTask);
router.get("/", controller.getUserTasks);
router.put("/:taskId", validate(Schema.updateTaskSchema), controller.updateTask);
router.post("/:taskId/invite", validate(Schema.inviteUserSchema), controller.inviteUser);
router.delete("/:taskId", controller.archiveTask);
router.get("/archived", controller.getArchivedTasks);
router.get("/:taskId", controller.getTaskById);

module.exports = router;