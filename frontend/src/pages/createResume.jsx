import React, { useEffect, useState, useRef } from "react";
import {
  Container,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Button,
  Box,
  Grid,
  Avatar,
  IconButton,
  Select,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";
import { useSearchParams, useNavigate, useParams } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import templates from "../data/templates.json";
import { useLocation } from "react-router-dom";
import html2canvas from "html2canvas";
import TemplateRenderer from "../components/templateRenderer";
import jsPDF from "jspdf";

export default function CreateResume({ user, setAuthOpen }) {
  const isLoggedIn = !!user;
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [loadingAI, setLoadingAI] = useState(false);
  const params = new URLSearchParams(location.search);
  const selectedTemplate = params.get("template");
  const { id } = useParams();
  const API = import.meta.env.VITE_API_URL;
  useEffect(() => {
    if (id) {
      const fetchResume = async () => {
        try {
          const res = await axios.get(`${API}/resumes/${id}`, {
            withCredentials: true,
          });
          console.log(res);
          const resume = res.data.data;
          if (res.data?.success)
            setFormData({
              ...resume,
              skills: Array.isArray(resume.skills)
                ? resume.skills.join(", ")
                : resume.skills,
            });
        } catch (err) {
          console.error("Failed to fetch resume", err);
        }
      };
      fetchResume();
    }
  }, [id]);
  const [formData, setFormData] = useState({
    template: selectedTemplate || "",
    info: {
      name: "",
      email: "",
      phone: "",
      title: "",
    },
    photo: "",
    education: [{ school: "", degree: "", year: "" }],
    experience: [{ company: "", role: "", duration: "", description: "" }],
    skills: "",
    projects: [{ title: "", description: "" }],
    certifications: [
      { title: "", issuer: "", year: "", file: "", fileName: "" },
    ],
    achievements: [{ title: "", description: "", year: "" }],
    previewUrl: "",
  });

  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const previewRef = useRef(null);

  useEffect(() => {
    const tpl = searchParams.get("template");
    if (tpl) {
      // validate that template exists
      const found = templates.find((t) => t.id === tpl);
      if (found) {
        setFormData((f) => ({ ...f, template: tpl }));
        enqueueSnackbar(`Template selected: ${found.name}`, {
          variant: "info",
        });
      }
    }
  }, [searchParams]);

  // helpers
  const addField = (section, emptyObj) =>
    setFormData((f) => ({ ...f, [section]: [...f[section], emptyObj] }));

  const removeField = (section, index) =>
    setFormData((f) => {
      const arr = [...f[section]];
      arr.splice(index, 1);
      return { ...f, [section]: arr };
    });
  const handleChange = (section, index, field, value) => {
    setFormData((f) => {
      const arr = [...(f[section] || [])];
      // ensure object exists
      arr[index] = { ...(arr[index] || {}), [field]: value };
      return { ...f, [section]: arr };
    });
  };

  // File upload (photo or certificate)
  const handleFileUpload = async (e, section, index = null) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fd = new FormData();
    fd.append("file", file);

    try {
      setUploading(true);
      const backendUrl = `${API}`;

      const endpoint =
        section === "certifications"
          ? `${backendUrl}/api/upload/certificate`
          : `${backendUrl}/api/upload/photo`;

      const res = await axios.post(endpoint, fd, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      if (section === "certifications") {
        // save url + original filename
        setFormData((f) => {
          const arr = [...f.certifications];
          arr[index] = {
            ...arr[index],
            file: res.data.url,
            fileName: file.name,
          };
          return { ...f, certifications: arr };
        });
      } else {
        setFormData((f) => ({ ...f, photo: res.data.url }));
      }
      enqueueSnackbar("Upload successful", { variant: "success" });
    } catch (err) {
      console.error(err);
      enqueueSnackbar("Upload failed", { variant: "error" });
    } finally {
      setUploading(false);
    }
  };

  // remove certificate file
  const removeCertFile = (index) => {
    setFormData((f) => {
      const arr = [...f.certifications];
      arr[index] = { ...arr[index], file: "", fileName: "" };
      return { ...f, certifications: arr };
    });
  };

  // find template config
  const getTemplateConfig = (id) => templates.find((t) => t.id === id) || null;
  const tplConfig = getTemplateConfig(formData.template);
  const templateSupportsPhoto = tplConfig?.supportsPhoto ?? false;
  const templateSupportsCerts = [
    "classic",
    "modern",
    "creative",
    "minimal",
  ].includes(formData.template);

  const templateSupportsAchievements = ["creative", "minimal"].includes(
    formData.template
  );
  // validation
  const validate = () => {
    const newErrors = {};

    // ---- Info ----
    if (!formData.info.name.trim()) newErrors.name = "Name required";
    if (!formData.info.title?.trim()) newErrors.title = "Title required";

    if (!formData.info.email.trim()) {
      newErrors.email = "Email required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.info.email.trim())) {
      newErrors.email = "Enter a valid email address (e.g. name@example.com)";
    }

    if (!/^\d{10}$/.test((formData.info.phone || "").toString()))
      newErrors.phone = "Phone must be 10 digits";

    // ---- Education ----
    if (!formData.education.length)
      newErrors.education = "Add at least one education entry";

    formData.education.forEach((e, i) => {
      if (!e.school?.trim()) newErrors[`school-${i}`] = "School required";
      if (!e.degree?.trim()) newErrors[`degree-${i}`] = "Degree required";
      if (!/^\d{4}$/.test((e.year || "").toString()))
        newErrors[`year-${i}`] = "Year must be 4 digits";
    });

    // ---- Skills ----
    if (!formData.skills.trim())
      newErrors.skills = "At least one skill required";

    // ---- Certifications ----
    formData.certifications.forEach((c, i) => {
      const any = c.title || c.issuer || c.year || c.file;
      if (any) {
        if (!c.title) newErrors[`cert-title-${i}`] = "Title required";
        if (!c.file) newErrors[`cert-file-${i}`] = "Upload PDF";
      }
    });

    // ---- Achievements ----
    formData.achievements.forEach((a, i) => {
      const any = a.title || a.description || a.year;
      if (any && !a.title) newErrors[`ach-title-${i}`] = "Title required";
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!validate()) {
      const errorMessages = Object.values(errors);
      if (errorMessages.length > 0) {
        enqueueSnackbar(
          `Please fix: ${errorMessages.slice(0, 3).join(", ")}${
            errorMessages.length > 3 ? "..." : ""
          }`,
          { variant: "error" }
        );
      }
      return;
    }

    if (!formData.template) {
      enqueueSnackbar("Please select a template before continuing", {
        variant: "error",
      });
      return;
    }


    let previewUrl = formData.previewUrl; 
    try {
      if (previewRef.current) {
        const originalStyle = previewRef.current.style.transform;
        previewRef.current.style.transform = "none";

        const canvas = await html2canvas(previewRef.current, {
          useCORS: true,
          scale: 2,
        });

        previewRef.current.style.transform = originalStyle;

        const blob = await new Promise((resolve) =>
          canvas.toBlob(resolve, "image/png")
        );
        if (!blob) {
          console.warn(
            "Preview capture returned empty blob. Skipping preview upload."
          );
        } else if (blob.size > 10 * 1024 * 1024) {
          console.warn(
            "Preview blob too large:",
            blob.size / 1024 / 1024,
            "MB"
          );
        } else {
          const fd = new FormData();
          fd.append("file", blob, "preview.png");
          fd.append("type", "preview");

          const uploadRes = await axios.post(`${API}/api/upload/preview`, fd, {
            headers: { "Content-Type": "multipart/form-data" },
            withCredentials: true,
          });
          if (uploadRes.data?.url) {
            previewUrl = uploadRes.data.url; 
            setFormData((prev) => ({ ...prev, previewUrl })); 
          }
        }
      }
    } catch (err) {
      console.warn("Preview upload failed:", err.message || err);
    }


    const updatedCerts = await Promise.all(
      formData.certifications.map(async (cert) => {
        if (cert.file instanceof File) {
          try {
            const fd = new FormData();
            fd.append("file", cert.file);

            const uploadRes = await axios.post(
              `${API}/api/upload/certificate`,
              fd,
              {
                headers: { "Content-Type": "multipart/form-data" },
                withCredentials: true,
              }
            );

            return {
              ...cert,
              fileUrl: uploadRes.data.url,
              fileName: cert.file.name, // original name
            };
          } catch (err) {
            console.error("Certificate upload failed:", err);
            return cert; 
          }
        }
        return cert; 
      })
    );

    setFormData((prev) => ({ ...prev, certifications: updatedCerts }));

   
    const payload = {
      template: formData.template,
      info: {
        name: formData.info.name.trim(),
        title: formData.info.title?.trim() || "",
        email: formData.info.email.trim(),
        phone: formData.info.phone.trim(),
      },
      photo: formData.photo || null,
      education: formData.education
        .filter((x) => x.school || x.degree || x.year)
        .map((x) => ({
          school: x.school.trim(),
          degree: x.degree.trim(),
          year: x.year.trim(),
        })),
      experience: formData.experience
        .filter((x) => x.company || x.role || x.duration || x.description)
        .map((x) => ({
          company: (x.company || "").trim(),
          role: (x.role || "").trim(),
          duration: (x.duration || "").trim(),
          description: (x.description || "").trim(),
        })),
      skills: formData.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      projects: formData.projects
        .filter((p) => p.title || p.description)
        .map((p) => ({
          title: (p.title || "").trim(),
          description: (p.description || "").trim(),
        })),
      certifications: updatedCerts
        .filter((c) => c.title || c.fileUrl)
        .map((c) => ({
          title: (c.title || "").trim(),
          issuer: (c.issuer || "").trim(),
          year: (c.year || "").trim(),
          fileUrl: c.fileUrl,
          fileName: c.fileName,
        })),
      achievements: formData.achievements
        .filter((a) => a.title || a.description)
        .map((a) => ({
          title: (a.title || "").trim(),
          description: (a.description || "").trim(),
          year: (a.year || "").trim(),
        })),
      preview: previewUrl, 
    };

   
    try {
      const res = id
        ? await axios.put(`${API}/resumes/${id}`, payload, {
            withCredentials: true,
          })
        : await axios.post(`${API}/resumes`, payload, {
            withCredentials: true,
          });

      if (res.data?.success) {
        enqueueSnackbar("Resume saved", { variant: "success" });
        navigate("/dashboard");
      } else {
        enqueueSnackbar(res.data?.message || "Save failed", {
          variant: "error",
        });
      }
    } catch (err) {
      console.error(err);
      enqueueSnackbar("Server error", { variant: "error" });
    }
  };

  const handleDownload = async () => {
    if (!previewRef.current) return;

    try {
      // Create hidden container
      const hiddenContainer = document.createElement("div");
      hiddenContainer.style.position = "fixed";
      hiddenContainer.style.left = "-9999px";
      hiddenContainer.style.top = "0";
      hiddenContainer.style.background = "#fff";
      hiddenContainer.appendChild(previewRef.current.cloneNode(true));
      document.body.appendChild(hiddenContainer);

      const clone = hiddenContainer.firstChild;

      // Remove any transform in the clone
      clone.style.transform = "none";

      // Capture canvas
      const canvas = await html2canvas(clone, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = imgWidth / pdfWidth;
      const pageHeight = pdfHeight * ratio;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight / ratio);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight / ratio;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight / ratio);
        heightLeft -= pageHeight;
      }

      pdf.save("resume.pdf");

      // Remove hidden container
      document.body.removeChild(hiddenContainer);
    } catch (err) {
      console.error("Download failed:", err);
    }
  };

  const handleAIEnhance = async () => {
    try {
      setLoadingAI(true);
      const res = await axios.post(
        `${API}/resumes/enhance-temp`,
        { formData },
        { withCredentials: true }
      );

      let enhanced = res.data.data.enhancedResume;
      console.log("Enhanced Resume:", enhanced);

      // ---- Keep personal info intact ----
      enhanced.info = { ...formData.info };

      // ---- Ensure all top-level fields exist ----
      enhanced.skills =
        typeof enhanced.skills === "string" ? enhanced.skills : "";
      enhanced.photo = enhanced.photo || "";
      enhanced.education = Array.isArray(enhanced.education)
        ? enhanced.education
        : [{ school: "", degree: "", year: "" }];
      enhanced.experience = Array.isArray(enhanced.experience)
        ? enhanced.experience
        : [{ company: "", role: "", duration: "", description: "" }];
      enhanced.projects = Array.isArray(enhanced.projects)
        ? enhanced.projects
        : [{ title: "", description: "" }];
      enhanced.certifications = Array.isArray(enhanced.certifications)
        ? enhanced.certifications
        : [{ title: "", issuer: "", year: "", file: "", fileName: "" }];
      enhanced.achievements = Array.isArray(enhanced.achievements)
        ? enhanced.achievements
        : [{ title: "", description: "", year: "" }];

      // ---- Normalize skills (keep as string) ----
      if (
        typeof enhanced.skills === "object" &&
        !Array.isArray(enhanced.skills)
      ) {
        enhanced.skills = Object.values(enhanced.skills).join(", ");
      }

      // Optional: limit added skills to avoid too many entries
      const originalSkills = formData.skills.split(",").map((s) => s.trim());
      const aiSkills = enhanced.skills.split(",").map((s) => s.trim());
      const combinedSkills = Array.from(
        new Set([...originalSkills, ...aiSkills])
      );
      enhanced.skills = combinedSkills.slice(0, 20).join(", "); // max 20 skills

      // ---- Normalize education year ----
      enhanced.education = enhanced.education.map((edu) => {
        return {
          school: edu.school || "",
          degree: edu.degree || "",
          year: edu.year ? edu.year.toString().split("-").pop().trim() : "",
        };
      });

      // ---- Normalize experience/project descriptions to string ----
      enhanced.experience = enhanced.experience.map((exp) => ({
        company: exp.company || "",
        role: exp.role || "",
        duration: exp.duration || "",
        description: Array.isArray(exp.description)
          ? exp.description.join("\n")
          : exp.description || "",
      }));

      enhanced.projects = enhanced.projects.map((proj) => ({
        title: proj.title || "",
        description: Array.isArray(proj.description)
          ? proj.description.join("\n")
          : proj.description || "",
      }));

      // ---- Normalize certifications ----
      enhanced.certifications = enhanced.certifications.map((c) => ({
        title: c.title || "",
        issuer: c.issuer || "",
        year: c.year || "",
        file: c.file || "",
        fileName: c.fileName || "",
      }));

      // ---- Normalize achievements ----
      enhanced.achievements = enhanced.achievements.map((a) => ({
        title: a.title || "",
        description: a.description || "",
        year: a.year || "",
      }));

      // ---- Update the form safely ----
      setFormData(enhanced);
      enqueueSnackbar("Resume enhanced by AI!", { variant: "success" });
    } catch (err) {
      console.error("AI enhancement error:", err);
      enqueueSnackbar(
        "AI enhancement service is temporarily unavailable. Try again later.",
        { variant: "error" }
      );
    } finally {
      setLoadingAI(false);
    }
  };
  // Save button wrapper
  const handleSaveResume = () => {
    if (!isLoggedIn) {
      // check if user is logged in
      setAuthOpen(true); // open login/signup modal if not
      return;
    }
    handleSubmit(); // call your existing save function
  };

  // AI Enhance wrapper
  const handleAIEnhanceResume = async () => {
    if (!isLoggedIn) {
      setAuthOpen(true);
      return;
    }
    await handleAIEnhance();
  };

  const handleDownloadResume = async () => {
    console.log("clicked");
    if (!isLoggedIn) {
      setAuthOpen(true);
      return;
    }
    await handleDownload();
  };

  return (
    <Container
      maxWidth="md"
      sx={{
        mt: 4,
        mb: 4,
        textAlign: "center",
        background: "linear-gradient(135deg, #e0f7fa, #80deea)",
        p: 6,
        borderRadius: 4,
        fontWeight: 700,
        fontFamily: "Poppins, sans-serif",
        letterSpacing: 1,
        color: "#006064",
      }}
    >
      <Typography variant="h4" align="center" gutterBottom>
        Build Your Resume
      </Typography>

      <Box sx={{ mb: 2, display: "flex", gap: 2, alignItems: "center" }}>
        <Typography variant="body1">Selected template:</Typography>
        <Select
          value={formData.template || ""}
          onChange={(e) =>
            setFormData((f) => ({ ...f, template: e.target.value }))
          }
          displayEmpty
          size="small"
          sx={{
            minWidth: 200,
            bgcolor: "white",
            "& .MuiMenuItem-root": { color: "black" },
          }}
        >
          <MenuItem value="">
            <em>(none)</em>
          </MenuItem>
          {templates.map((t) => (
            <MenuItem key={t.id} value={t.id}>
              {t.name}
            </MenuItem>
          ))}
        </Select>
      </Box>
      <form onSubmit={handleSubmit} style={{ padding: "2rem" }}>
        {/* Personal */}
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Personal Information</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container spacing={2}>
              {templateSupportsPhoto && (
                <Grid item xs={12} sx={{ textAlign: "center" }}>
                  <Box sx={{ display: "inline-block", position: "relative" }}>
                    <Avatar
                      src={formData.photo || ""}
                      sx={{ width: 100, height: 100 }}
                    >
                      {!formData.photo &&
                        (formData.info.name || "U").charAt(0).toUpperCase()}
                    </Avatar>
                    {formData.photo && (
                      <IconButton
                        size="small"
                        sx={{ position: "absolute", top: -8, right: -8 }}
                        onClick={() =>
                          setFormData((f) => ({ ...f, photo: "" }))
                        }
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    )}
                  </Box>
                  <Box>
                    <Button
                      variant="contained"
                      component="label"
                      disabled={uploading}
                      sx={{ mt: 1 }}
                    >
                      {uploading ? "Uploading..." : "Upload Photo"}
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, "photo")}
                      />
                    </Button>
                  </Box>
                </Grid>
              )}

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Full name"
                  value={formData.info.name || ""}
                  onChange={(e) =>
                    setFormData((f) => ({
                      ...f,
                      info: {
                        ...f.info,
                        name: e.target.value,
                      },
                    }))
                  }
                  error={!!errors.name}
                  helperText={errors.name}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Title"
                  placeholder="Full Stack Developer"
                  value={formData.info.title || ""}
                  onChange={(e) =>
                    setFormData((f) => ({
                      ...f,
                      info: { ...f.info, title: e.target.value },
                    }))
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  value={formData.info.email || ""}
                  onChange={(e) =>
                    setFormData((f) => ({
                      ...f,
                      info: { ...f.info, email: e.target.value },
                    }))
                  }
                  error={!!errors.email}
                  helperText={errors.email}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={formData.info.phone || ""}
                  onChange={(e) =>
                    setFormData((f) => ({
                      ...f,
                      info: { ...f.info, phone: e.target.value },
                    }))
                  }
                  error={!!errors.phone}
                  helperText={errors.phone}
                />
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>

        {/* Education */}
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Education</Typography>
          </AccordionSummary>
          <AccordionDetails>
            {errors.education && (
              <Typography color="error">{errors.education}</Typography>
            )}
            {formData.education.map((edu, i) => (
              <Box key={i} sx={{ mb: 2 }}>
                <TextField
                  fullWidth
                  label="School/College"
                  sx={{ mb: 1 }}
                  value={edu.school}
                  onChange={(e) =>
                    handleChange("education", i, "school", e.target.value)
                  }
                  error={!!errors[`school-${i}`]}
                  helperText={errors[`school-${i}`]}
                />
                <TextField
                  fullWidth
                  label="Degree"
                  sx={{ mb: 1 }}
                  value={edu.degree}
                  onChange={(e) =>
                    handleChange("education", i, "degree", e.target.value)
                  }
                  error={!!errors[`degree-${i}`]}
                  helperText={errors[`degree-${i}`]}
                />
                <TextField
                  fullWidth
                  label="Year (e.g. 2024)"
                  sx={{ mb: 1 }}
                  value={edu.year}
                  onChange={(e) =>
                    handleChange("education", i, "year", e.target.value)
                  }
                  error={!!errors[`year-${i}`]}
                  helperText={errors[`year-${i}`]}
                />
                <IconButton onClick={() => removeField("education", i)}>
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}
            <Button
              startIcon={<AddIcon />}
              onClick={() =>
                addField("education", { school: "", degree: "", year: "" })
              }
            >
              Add Education
            </Button>
          </AccordionDetails>
        </Accordion>

        {/* Experience */}
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Experience</Typography>
          </AccordionSummary>
          <AccordionDetails>
            {formData.experience.map((exp, i) => (
              <Box key={i} sx={{ mb: 2 }}>
                <TextField
                  fullWidth
                  label="Company"
                  sx={{ mb: 1 }}
                  value={exp.company}
                  onChange={(e) =>
                    handleChange("experience", i, "company", e.target.value)
                  }
                />
                <TextField
                  fullWidth
                  label="Role"
                  sx={{ mb: 1 }}
                  value={exp.role}
                  onChange={(e) =>
                    handleChange("experience", i, "role", e.target.value)
                  }
                />
                <TextField
                  fullWidth
                  label="Duration"
                  sx={{ mb: 1 }}
                  value={exp.duration}
                  onChange={(e) =>
                    handleChange("experience", i, "duration", e.target.value)
                  }
                />
                <IconButton onClick={() => removeField("experience", i)}>
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}
            <Button
              startIcon={<AddIcon />}
              onClick={() =>
                addField("experience", {
                  company: "",
                  role: "",
                  duration: "",
                  description: "",
                })
              }
            >
              Add Experience
            </Button>
          </AccordionDetails>
        </Accordion>

        {/* Skills */}
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Skills</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <TextField
              fullWidth
              label="Skills (comma separated)"
              value={formData.skills || ""}
              onChange={(e) =>
                setFormData((f) => ({ ...f, skills: e.target.value }))
              }
              error={!!errors.skills}
              helperText={errors.skills || "e.g. React, Node.js, MongoDB"}
            />
          </AccordionDetails>
        </Accordion>

        {/* Projects */}
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Projects</Typography>
          </AccordionSummary>
          <AccordionDetails>
            {formData.projects.map((p, i) => (
              <Box key={i} sx={{ mb: 2 }}>
                <TextField
                  fullWidth
                  label="Project Title"
                  sx={{ mb: 1 }}
                  value={p.title}
                  onChange={(e) =>
                    handleChange("projects", i, "title", e.target.value)
                  }
                />
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  value={p.description}
                  onChange={(e) =>
                    handleChange("projects", i, "description", e.target.value)
                  }
                />
                <IconButton onClick={() => removeField("projects", i)}>
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}
            <Button
              startIcon={<AddIcon />}
              onClick={() =>
                addField("projects", { title: "", description: "" })
              }
            >
              Add Project
            </Button>
          </AccordionDetails>
        </Accordion>

        {/* Certifications */}
        {templateSupportsCerts && (
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Certifications (PDF)</Typography>
            </AccordionSummary>
            <AccordionDetails>
              {formData.certifications.map((cert, i) => (
                <Box key={i} sx={{ mb: 2 }}>
                  <TextField
                    fullWidth
                    label="Title"
                    sx={{ mb: 1 }}
                    value={cert.title}
                    error={!!errors[`cert-title-${i}`]}
                    helperText={errors[`cert-title-${i}`]}
                    onChange={(e) =>
                      handleChange("certifications", i, "title", e.target.value)
                    }
                  />
                  <TextField
                    fullWidth
                    label="Issuer"
                    sx={{ mb: 1 }}
                    value={cert.issuer}
                    onChange={(e) =>
                      handleChange(
                        "certifications",
                        i,
                        "issuer",
                        e.target.value
                      )
                    }
                  />
                  <TextField
                    fullWidth
                    label="Year"
                    sx={{ mb: 1 }}
                    value={cert.year}
                    onChange={(e) =>
                      handleChange("certifications", i, "year", e.target.value)
                    }
                  />
                  <Button
                    variant="outlined"
                    component="label"
                    disabled={uploading}
                    sx={{ mb: 1 }}
                  >
                    {uploading
                      ? "Uploading..."
                      : cert.fileName
                      ? "Replace PDF"
                      : "Upload PDF"}
                    <input
                      type="file"
                      hidden
                      accept="application/pdf"
                      onChange={(e) => handleFileUpload(e, "certifications", i)}
                    />
                  </Button>

                  {cert.fileName && (
                    <Box
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        bgcolor: "#f0f0f0",
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        margin: 1,
                      }}
                    >
                      <Typography variant="body2" sx={{ mr: 1 }}>
                        {cert.fileName}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => removeCertFile(i)}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  )}

                  {errors[`cert-file-${i}`] && (
                    <Typography color="error">
                      {errors[`cert-file-${i}`]}
                    </Typography>
                  )}

                  <IconButton
                    sx={{ ml: 1 }}
                    onClick={() => removeField("certifications", i)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              ))}
              <Button
                startIcon={<AddIcon />}
                onClick={() =>
                  addField("certifications", {
                    title: "",
                    issuer: "",
                    year: "",
                    file: "",
                    fileName: "",
                  })
                }
              >
                Add Certification
              </Button>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Achievements */}
        {templateSupportsAchievements && (
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Achievements</Typography>
            </AccordionSummary>
            <AccordionDetails>
              {formData.achievements.map((a, i) => (
                <Box key={i} sx={{ mb: 2 }}>
                  <TextField
                    fullWidth
                    label="Title"
                    sx={{ mb: 1 }}
                    value={a.title}
                    error={!!errors[`ach-title-${i}`]}
                    helperText={errors[`ach-title-${i}`]}
                    onChange={(e) =>
                      handleChange("achievements", i, "title", e.target.value)
                    }
                  />
                  <TextField
                    fullWidth
                    label="Description"
                    multiline
                    rows={3}
                    sx={{ mb: 1 }}
                    value={a.description}
                    onChange={(e) =>
                      handleChange(
                        "achievements",
                        i,
                        "description",
                        e.target.value
                      )
                    }
                  />
                  <TextField
                    fullWidth
                    label="Year"
                    value={a.year}
                    onChange={(e) =>
                      handleChange("achievements", i, "year", e.target.value)
                    }
                  />
                  <IconButton onClick={() => removeField("achievements", i)}>
                    <DeleteIcon />
                  </IconButton>
                </Box>
              ))}
              <Button
                startIcon={<AddIcon />}
                onClick={() =>
                  addField("achievements", {
                    title: "",
                    description: "",
                    year: "",
                  })
                }
              >
                Add Achievement
              </Button>
            </AccordionDetails>
          </Accordion>
        )}
        {loadingAI && (
          <Box sx={{ textAlign: "center", mb: 2 }}>
            <CircularProgress />
            <Typography variant="body2" sx={{ mt: 1 }}>
              Enhancing resume, please wait...
            </Typography>
          </Box>
        )}

        <Box
          sx={{
            mt: 4,
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center",
            gap: 4,
            flexWrap: "wrap",
          }}
        >
          {/* Preview Section */}
          <Box
            sx={{
              overflow: "hidden",
              width: 400,
              height: 500,
            }}
          >
            <Box
              ref={previewRef}
              sx={{
                transform: "scale(0.45)",
                transformOrigin: "top left",
                width: "max-content",
                background: "#fff",
                padding: "20px",
                border: "1px solid #ccc",
                borderRadius: 2,
                boxShadow: 3,
              }}
            >
              <TemplateRenderer resume={formData} />
            </Box>
          </Box>

          {/* Buttons Section */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 2,
              minWidth: 250,
            }}
          >
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Button
                fullWidth
                variant="contained"
                color="primary"
                onClick={handleDownloadResume}
                sx={{ height: 48 }}
              >
                Download Resume
              </Button>
              <Button
                fullWidth
                variant="contained"
                color="secondary"
                onClick={handleAIEnhanceResume}
                sx={{ height: 48 }}
              >
                Enhance with AI ✨
              </Button>
            </Box>

            <Button
              fullWidth
              variant="contained"
              color="success"
              onClick={handleSaveResume}
              sx={{ height: 48 }}
            >
              Save Resume
            </Button>
          </Box>
        </Box>
      </form>
    </Container>
  );
}
