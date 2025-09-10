const { default: mongoose } = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const snapshotSchema = mongoose.Schema(
  {
    id: { type: String, default: uuidv4 },
    createdAt: { type: Date, default: Date.now },
    data: { type: Object, required: true },
  },
  { _id: false }
);

const resumeSchema = mongoose.Schema(
  {
    id: { type: String, default: uuidv4 },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Basic info (name, email, phone, etc.)
    info: {
      type: Object,
      default: {},
    },

    // Profile photo
    photo: { type: String, default: "" },

    // Education
    education: { type: Array, default: [] },

    // Work Experience
    experience: { type: Array, default: [] },

    // Skills (array of strings)
    skills: { type: [String], default: [] },

    // Projects
    projects: [
      {
        title: String,
        description: String,
        link: String,
      },
    ],

    // Certifications with file upload (PDF/Images)
    certifications: [
      {
        title: String,
        issuer: String,
        year: String,
        fileUrl: String, // Cloudinary PDF/Image URL
      },
    ],

    // Achievements
    achievements: [
      {
        title: String,
        description: String,
        year: String,
      },
    ],

    // Resume template type
    template: { type: String, default: "modern" },

    // Version history
    versions: { type: [snapshotSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);
