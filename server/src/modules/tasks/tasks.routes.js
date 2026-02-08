const express = require("express");
const Meeting = require("../../models/Meeting");

const router = express.Router();

/* GET ALL TASKS */
router.get("/tasks", async (req, res) => {
  const meetings = await Meeting.find();

  const tasks = meetings.flatMap((meeting) =>
    meeting.actionItems.map((item) => ({
      id: item._id,
      meetingId: meeting._id,
      text: item.task,
      completed: item.completed === true,
    }))
  );

  res.json(tasks);
});

/* TOGGLE TASK */
router.patch("/tasks/:meetingId/:taskId", async (req, res) => {
  const { meetingId, taskId } = req.params;
  const { completed } = req.body;

  const meeting = await Meeting.findById(meetingId);
  if (!meeting) return res.status(404).json({ error: "Meeting not found" });

  const task = meeting.actionItems.id(taskId);
  if (!task) return res.status(404).json({ error: "Task not found" });

  task.completed = completed;
  await meeting.save();

  res.json(task); // ✅ return updated task
});


module.exports = router;
/* UPDATE TASK TAGS */
router.patch("/tasks/:meetingId/:taskId/tags", async (req, res) => {
  const { meetingId, taskId } = req.params;
  const { tags } = req.body;

  const meeting = await Meeting.findById(meetingId);
  if (!meeting) return res.status(404).json({ error: "Meeting not found" });

  const task = meeting.actionItems.id(taskId);
  if (!task) return res.status(404).json({ error: "Task not found" });

  task.tags = tags;
  await meeting.save();

  res.json(task);
});
