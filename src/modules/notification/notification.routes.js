const express = require("express");
const router = express.Router();
const controller = require("./notification.controller");
const authMiddleware = require("../../middleware/auth.middleware");

router.use(authMiddleware);

router.get("/", controller.getMyNotifications);
router.patch("/:notificationId/read", controller.markAsRead);
router.patch("/read-all", controller.markAllAsRead);

module.exports = router;
