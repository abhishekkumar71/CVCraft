import { Box, Typography } from "@mui/material";

export default function ClassicTemplate({ data }) {
  const info = data.info || {};
  const education = (data.education || []).slice(0, 3);
  const experience = (data.experience || []).slice(0, 3);
  const certifications = (data.certifications || []).slice(0, 3);

  return (
    <Box
      sx={{
        p: 4,
        maxWidth: 800,
        minHeight: 650,
        margin: "0 auto",
        fontFamily: "serif",
        color: "#000",
        border: "1px solid #ccc",
        borderRadius: 2,
      }}
    >
      <Typography variant="h3" sx={{ fontWeight: 700 }}>{info.name}</Typography>
      <Typography variant="body2">{info.email} • {info.phone}</Typography>

      <Box sx={{ mt: 2, maxHeight: 120, overflow: "hidden" }}>
        <Typography variant="h6">Education</Typography>
        {education.map((ed, i) => (
          <Box key={i}>
            <Typography variant="subtitle1">{ed.degree}, {ed.school}</Typography>
            <Typography variant="caption">{ed.year}</Typography>
          </Box>
        ))}
      </Box>

      <Box sx={{ mt: 2, maxHeight: 150, overflow: "hidden" }}>
        <Typography variant="h6">Experience</Typography>
        {experience.map((e, i) => (
          <Box key={i} sx={{ mt: 1 }}>
            <Typography variant="subtitle2">{e.company}</Typography>
            <Typography variant="body2">{e.role} — {e.duration}</Typography>
          </Box>
        ))}
      </Box>

      <Box sx={{ mt: 2, maxHeight: 100, overflow: "hidden" }}>
        <Typography variant="h6">Certifications</Typography>
        {certifications.map((c, i) => (
          <Typography key={i}>{c.title} — {c.issuer} ({c.year})</Typography>
        ))}
      </Box>
    </Box>
  );
}
