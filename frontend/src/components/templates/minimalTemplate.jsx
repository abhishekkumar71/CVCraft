import React from "react";
import { Box, Typography, Chip } from "@mui/material";

export default function MinimalTemplate({ data = {} }) {
  const info = data.info || {};
  const skills = (Array.isArray(data.skills) ? data.skills : (data.skills || "").split(",")).slice(0, 5);
  const experience = (data.experience || []).slice(0, 3);
  const education = (data.education || []).slice(0, 3);
  const projects = (data.projects || []).slice(0, 3);
  const certifications = (data.certifications || []).slice(0, 3);
  const achievements = (data.achievements || []).slice(0, 3);

  return (
    <Box sx={{ p: 4, maxWidth: 800, minHeight: 650, margin: "0 auto", fontFamily: "Inter, sans-serif", bgcolor: "#fff", borderRadius: 2, boxShadow: 1, color: "#000" }}>
      <Typography variant="h4" sx={{ fontWeight: 700 }}>{info.name || "Your Name"}</Typography>
      <Typography variant="body2">{info.email || "email@example.com"} • {info.phone || "1234567890"}</Typography>

      <TemplateSection title="Skills" items={skills.map(s => ({ title: s }))} maxHeight={60} />
      <TemplateSection title="Experience" items={experience} maxHeight={120} />
      <TemplateSection title="Education" items={education} maxHeight={100} />
      <TemplateSection title="Projects" items={projects} maxHeight={100} />
      <TemplateSection title="Certifications" items={certifications} maxHeight={100} />
      <TemplateSection title="Achievements" items={achievements} maxHeight={100} />
    </Box>
  );
}

function TemplateSection({ title, items, maxHeight = 120 }) {
  return (
    <Box sx={{ mt: 3, maxHeight, overflow: "hidden" }}>
      <Typography variant="h6" sx={{ fontWeight: 700 }}>{title}</Typography>
      {items.map((i, idx) => (
        <Box key={idx} sx={{ mt: 1 }}>
          {i.title && <Typography variant="subtitle1">{i.title}</Typography>}
          {i.description && <Typography variant="body2">{i.description}</Typography>}
          {i.role && <Typography variant="body2">{i.role} — {i.company}</Typography>}
        </Box>
      ))}
    </Box>
  );
}
