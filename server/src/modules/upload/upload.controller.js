const fs = require("fs");
const path = require("path");
const { transcribeAudio } = require("../transcript/transcript.service");
const Meeting = require("../../models/Meeting");
const { generateSummaryAndTasks } = require("../ai/ai.service");

const uploadAudio = async (req, res) => {
  console.log("➡️ Upload endpoint hit");

  if (!req.file) {
    console.log("❌ No file received");
    return res.status(400).json({ error: "No file uploaded" });
  }

  const absolutePath = path.resolve(req.file.path);
  console.log("📁 File saved at:", absolutePath);

  try {
    console.log("🎧 Starting transcription...");
  const transcript = await transcribeAudio(absolutePath);

// 🔥 AI processing
const aiResult = await generateSummaryAndTasks(transcript);

// 🔥 Save everything
const meeting = await Meeting.create({
  transcript,
  summary: aiResult.summary,
  actionItems: aiResult.actionItems.map(item => ({
  task: item.task,
  completed: false,
  tags: []
}))

});


fs.unlinkSync(absolutePath);

res.json({
  transcript: meeting.transcript,
  summary: meeting.summary,
  actionItems: meeting.actionItems,
});


  } catch (error) {
    console.error("❌ Transcription failed:", error);

    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }

    res.status(500).json({ error: error.message });
  }
};

module.exports = { uploadAudio };
