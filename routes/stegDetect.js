// routes/stegDetect.js
const express = require("express");
const multer = require("multer");
const router = express.Router();
const stegDetectService = require("../services/stegDetect");
const path = require("path");
const upload = multer({ dest: "/tmp" });

router.post("/", upload.single("image"), async (req, res) => {
  if (!req.file) {
    console.log("❌ No file found in request");
    return res.status(400).json({ error: "No file uploaded" });
  }

  console.log("✅ File received:", req.file);
  const imagePath = path.resolve(req.file.path);
  const result = await stegDetectService.detectSteganography(imagePath);
  res.json(result);
});
module.exports = router;
