const express = require("express");
const authRoutes = require("../modules/auth/auth.routes")
const authMiddleware = require("../middleware/auth.middleware")
const taskRoutes = require("../modules/tasks/task.routes")

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/notifications", require("../modules/notification/notification.routes"));

router.get("/me", authMiddleware, (req, res)=>{
    res.json({user: req.user});
})

router.use("/tasks", taskRoutes);

module.exports = router;