const Resume = require("../models/resumeModel");

// Create Resume
module.exports.createResume = async (req, res) => {
  try {
    let {
      info,
      education,
      experience,
      skills,
      template,
      projects,
      certifications,
      achievements,photo
    } = req.body;

    // Validate required fields
    if (!info || !education || education.length === 0) {
      return res.status(400).json({
        message: "Personal info and at least one education entry are required.",
        success: false,
      });
    }

    // Ensure skills is an array (if string from frontend, split by comma)
    if (typeof skills === "string") {
      skills = skills.split(",").map((s) => s.trim());
    }

    const newResume = new Resume({
      userId: req.user._id,
      info,
      education,
      experience,
      skills,
      projects,
      certifications,
      achievements,
      template,photo
    });

    await newResume.save();

    return res.status(201).json({
      message: "Resume created successfully!",
      success: true,
      data: newResume,
    });
  } catch (e) {
    console.error("Create Resume Error:", e);
    return res.status(500).json({
      message: "Something went wrong!",
      success: false,
    });
  }
};

// Get All Resumes (for logged-in user only)
module.exports.getAll = async (req, res) => {
  try {
    const allResumes = await Resume.find({ userId: req.user._id });
    return res.status(200).json({
      message: "Fetched successfully",
      success: true,
      data: allResumes,
    });
  } catch (e) {
    console.error("Get All Resumes Error:", e);
    return res.status(500).json({
      message: "Something went wrong!",
      success: false,
    });
  }
};

// Get Single Resume (must belong to user)
module.exports.getResume = async (req, res) => {
  const { id } = req.params;
  try {
    const resume = await Resume.findOne({ _id: id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({
        message: "Resume not found or unauthorized access!",
        success: false,
      });
    }
    return res.status(200).json({
      message: "Fetched successfully!",
      success: true,
      data: resume,
    });
  } catch (e) {
    console.error("Get Resume Error:", e);
    return res.status(500).json({
      message: "Something went wrong!",
      success: false,
    });
  }
};

// Edit Resume (with versioning + ownership check)
module.exports.editResume = async (req, res) => {
  const { id } = req.params;
  let updateData = req.body;

  // Handle skills conversion if string
  if (updateData.skills && typeof updateData.skills === "string") {
    updateData.skills = updateData.skills.split(",").map((s) => s.trim());
  }

  try {
    const resume = await Resume.findOne({ _id: id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({
        message: "Resume not found or unauthorized access!",
        success: false,
      });
    }

    // Save old version
    resume.versions.push({ data: resume.toObject() });

    // Merge updates
    Object.assign(resume, updateData);
    await resume.save();

    return res.status(200).json({
      message: "Resume updated!",
      success: true,
      data: resume,
    });
  } catch (e) {
    console.error("Edit Resume Error:", e);
    return res.status(500).json({
      message: "Something went wrong!",
      success: false,
    });
  }
};

// Delete Resume (ownership check)
module.exports.deleteResume = async (req, res) => {
  const { id } = req.params;
  try {
    const resume = await Resume.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });
    if (!resume) {
      return res.status(404).json({
        message: "Resume not found or unauthorized access!",
        success: false,
      });
    }
    return res.status(200).json({
      message: "Deleted successfully",
      success: true,
    });
  } catch (e) {
    console.error("Delete Resume Error:", e);
    return res.status(500).json({
      message: "Something went wrong!",
      success: false,
    });
  }
};

module.exports.getPublicTemplates = async (req, res) => {
  try {
    const templates = await Resume.find({}, "template info skills projects")
      .limit(20)
      .lean();

    return res.status(200).json({
      message: "Fetched public templates",
      success: true,
      data: templates,
    });
  } catch (e) {
    console.error("Public Templates Error:", e);
    return res.status(500).json({
      message: "Something went wrong!",
      success: false,
    });
  }
};

const callGeminiAPI = require("../utils/AiEnhancement");
module.exports.enhanceResumeTemp = async (req, res) => {
  try {
    const { formData } = req.body;
    if (!formData)
      return res.status(400).json({ success: false, message: "No form data provided" });

    const enhancedData = await callGeminiAPI.generateContent(formData);

    return res.json({
      success: true,
      data: enhancedData,
    });
  } catch (err) {
    console.error("AI enhancement error:", err);
    return res.status(500).json({ success: false, message: "AI enhancement failed" });
  }
};