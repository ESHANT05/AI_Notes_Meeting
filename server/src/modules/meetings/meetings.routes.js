const express = require("express");
const Meeting = require("../../models/Meeting");

const router = express.Router();

/* -------- Get Stats -------- */
router.get("/stats", async (req, res) => {
  try {
    const meetings = await Meeting.find();
    
    const totalMeetings = meetings.length;
    
    const completedTasks = meetings.reduce((acc, meeting) => {
        if (!meeting.actionItems) return acc;
        return acc + meeting.actionItems.filter(item => item.completed).length;
    }, 0);

    // Calculate meetings this week
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const meetingsThisWeek = meetings.filter(m => new Date(m.createdAt) > oneWeekAgo).length;

    // Estimate hours (assuming ~150 words per minute)
    let totalMinutes = 0;
    meetings.forEach(m => {
        if (m.transcript) {
            const wordCount = m.transcript.split(/\s+/).length;
            totalMinutes += wordCount / 150;
        }
    });
    const hoursRecorded = Math.round(totalMinutes / 60 * 10) / 10; // 1 decimal place

    res.json({
        totalMeetings,
        completedTasks,
        meetingsThisWeek,
        hoursRecorded
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

/* -------- Get all meetings -------- */
router.get("/meetings", async (req, res) => {
  try {
    const meetings = await Meeting.find().sort({ createdAt: -1 });
    res.json(meetings);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch meetings" });
  }
});

/* -------- Toggle Task Completion -------- */
router.patch("/meetings/:id/action/:index", async (req, res) => {
  try {
    const { id, index } = req.params;
    const { completed } = req.body;

    const meeting = await Meeting.findById(id);
    if (!meeting) {
      return res.status(404).json({ error: "Meeting not found" });
    }

    if (meeting.actionItems && meeting.actionItems[index]) {
      meeting.actionItems[index].completed = completed;
      await meeting.save();
      res.json(meeting);
    } else {
      res.status(404).json({ error: "Action item not found" });
    }
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(500).json({ error: "Failed to update task" });
  }
});

/* -------- Add/Update Tags -------- */
router.patch("/meetings/:id/action/:index/tags", async (req, res) => {
  try {
    const { id, index } = req.params;
    const { tags } = req.body;

    const meeting = await Meeting.findById(id);
    if (!meeting) {
      return res.status(404).json({ error: "Meeting not found" });
    }

    if (meeting.actionItems && meeting.actionItems[index]) {
      meeting.actionItems[index].tags = tags;
      await meeting.save();
      res.json(meeting);
    } else {
      res.status(404).json({ error: "Action item not found" });
    }
  } catch (error) {
    console.error("Error updating tags:", error);
    res.status(500).json({ error: "Failed to update tags" });
  }
});

/* -------- Delete Meeting -------- */
router.delete("/meetings/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const meeting = await Meeting.findByIdAndDelete(id);
    
    if (!meeting) {
      return res.status(404).json({ error: "Meeting not found" });
    }

    res.json({ message: "Meeting deleted successfully" });
  } catch (error) {
    console.error("Error deleting meeting:", error);
    res.status(500).json({ error: "Failed to delete meeting" });
  }
});

/* -------- Delete Task -------- */
router.delete("/meetings/:id/action/:taskId", async (req, res) => {
  try {
    const { id, taskId } = req.params;

    const meeting = await Meeting.findById(id);
    if (!meeting) {
      return res.status(404).json({ error: "Meeting not found" });
    }

    // Filter out the task with the given ID
    // Note: Mongoose subdocuments can be removed using .pull() or filtering
    // Since we used index before, let's try to support ID which is robust.
    // If the frontend sends index, we might need another strategy, but ID is best.
    
    // Check if taskId is an index (number) or ID (string)
    // Actually, let's just assume ID for robust deletion. 
    // If we used index in previous steps, we should update frontend to use ID.
    // However, the frontend currently maps with `key={idx}` but the action items have `_id`.
    // Let's support both or just ID.
    
    // Using Mongoose 'pull'
    meeting.actionItems.pull({ _id: taskId });
    await meeting.save();
    
    res.json(meeting);
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({ error: "Failed to delete task" });
  }
});

/* -------- Update Summary (Notes) -------- */
router.patch("/meetings/:id/summary", async (req, res) => {
  try {
    const { id } = req.params;
    const { summary } = req.body;

    const meeting = await Meeting.findByIdAndUpdate(
      id, 
      { summary },
      { new: true }
    );

    if (!meeting) {
      return res.status(404).json({ error: "Meeting not found" });
    }

    res.json(meeting);
  } catch (error) {
    console.error("Error updating summary:", error);
    res.status(500).json({ error: "Failed to update summary" });
  }
});

module.exports = router;
