const express = require("express");
const multer = require("multer");
const cloudinary = require("../utils/cloudinary");

const router = express.Router();

// Use multer memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Profile photo upload
router.post("/photo", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    if (!req.file.mimetype.startsWith("image/")) {
      return res.status(400).json({ error: "Only images allowed" });
    }

    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const dataURI = "data:" + req.file.mimetype + ";base64," + b64;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: "cvcraft/profile_pics",
      resource_type: "image",
    });

    res.json({ url: result.secure_url });
  } catch (err) {
    console.error("Photo Upload Error:", err);
    res.status(500).json({ error: "Upload failed", details: err.message });
  }
});

// Certificate upload (PDF only)
router.post("/certificate", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    if (req.file.mimetype !== "application/pdf") {
      return res.status(400).json({ error: "Only PDF certificates allowed" });
    }

    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const dataURI = "data:" + req.file.mimetype + ";base64," + b64;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: "cvcraft/certificates",
      resource_type: "raw",
    });

    res.json({ url: result.secure_url });
  } catch (err) {
    console.error("Certificate Upload Error:", err);
    res.status(500).json({ error: "Upload failed", details: err.message });
  }
});

router.post("/preview", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    if (!req.file.mimetype.startsWith("image/")) {
      return res.status(400).json({ error: "Only images allowed" });
    }

    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const dataURI = "data:" + req.file.mimetype + ";base64," + b64;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: "cvcraft/previews", // 👈 keep previews separate
      resource_type: "image",
    });

    res.json({ url: result.secure_url });
  } catch (err) {
    console.error("Preview Upload Error:", err);
    res.status(500).json({ error: "Upload failed", details: err.message });
  }
});

module.exports = router;
