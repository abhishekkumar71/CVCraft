import React from "react";
import { Box, Typography, Avatar, Chip } from "@mui/material";

export default function ModernTemplate({ data }) {
  const info = data.info || {};
  const skills = (Array.isArray(data.skills) ? data.skills : (data.skills || "").split(",")).slice(0, 5);
  const experience = (data.experience || []).slice(0, 3);
  const education = (data.education || []).slice(0, 3);

  return (
    <Box sx={{ p: 4, bgcolor: "#fff", color: "#111", maxWidth: 800, minHeight: 650, margin: "0 auto", borderRadius: 2 }}>
      <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
        {data.photo ? <Avatar src={data.photo} sx={{ width: 96, height: 96 }} /> : <Avatar sx={{ width: 96, height: 96 }}>{info.name?.charAt(0)?.toUpperCase() || "U"}</Avatar>}
        <Box>
          <Typography variant="h4">{info.name}</Typography>
          <Typography variant="body2">{info.email} • {info.phone}</Typography>
        </Box>
      </Box>

      <TemplateSection title="Skills" items={skills.map(s => ({ title: s }))} maxHeight={60} />
      <TemplateSection title="Experience" items={experience} maxHeight={120} />
      <TemplateSection title="Education" items={education} maxHeight={100} />
    </Box>
  );
}

function TemplateSection({ title, items, maxHeight = 120 }) {
  return (
    <Box sx={{ mt: 3, maxHeight, overflow: "hidden" }}>
      <Typography variant="h6">{title}</Typography>
      {items.map((i, idx) => (
        <Box key={idx} sx={{ mt: 1 }}>
          {i.role && <Typography variant="subtitle1">{i.role} — {i.company}</Typography>}
          {i.degree && <Typography>{i.degree} — {i.school} ({i.year})</Typography>}
          {i.title && <Typography>{i.title}</Typography>}
          {i.description && <Typography variant="body2">{i.description}</Typography>}
        </Box>
      ))}
    </Box>
  );
}
