const express = require("express");
const uploadRoutes = require("./modules/upload/upload.routes");
const meetingRoutes = require("./modules/meetings/meetings.routes");

const router = express.Router();
const taskRoutes = require("./modules/tasks/tasks.routes");

router.use("/api", taskRoutes);

router.use("/api", uploadRoutes);
router.use("/api", meetingRoutes);

module.exports = router;
