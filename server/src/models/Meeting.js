const mongoose = require("mongoose");

const ActionItemSchema = new mongoose.Schema({
  task: String,
  completed: {
    type: Boolean,
    default: false,
  },
  tags: {
    type: [String],
    default: [],
  },
});

const MeetingSchema = new mongoose.Schema(
  {
    transcript: { type: String, required: true },
    summary: String,
    actionItems: [ActionItemSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Meeting", MeetingSchema);
