const express = require("express");
const upload = require("./upload.middleware");
const { uploadAudio } = require("./upload.controller");

const router = express.Router();

router.post(
  "/upload",
  upload.single("recording"), // 🔑 SAME AS OLD PROJECT
  uploadAudio
);

module.exports = router;
