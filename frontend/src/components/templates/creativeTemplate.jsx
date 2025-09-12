import React from "react";
import {
  Box,
  Grid,
  Typography,
  Avatar,
  Divider,
  Stack,
  Chip,
} from "@mui/material";
import { Email, Phone } from "@mui/icons-material";

export default function CreativeTemplate({ data = {} }) {
  const info = data.info || {};
  const education = data.education || [];
  const experience = data.experience || [];
  const projects = data.projects || [];
  const certifications = data.certifications || [];
  const achievements = data.achievements || [];
  const skills = Array.isArray(data.skills)
    ? data.skills
    : (data.skills || "").split(",");

  return (
    <Box
      sx={{
        width: "100%",
        height: "1123px",
        bgcolor: "#fff",
        boxShadow: 3,
        borderRadius: 2,
        overflow: "hidden",
        fontFamily: "Inter, sans-serif",
        mx: "auto",
      }}
    >
      <Grid container sx={{ height: "100%" }}>
        {/* Left Sidebar */}
        <Grid
          item
          xs={12}
          md={4}
          sx={{
            bgcolor: "#15243b",
            color: "#fff",
            p: 3,
            textAlign: "center",
          }}
        >
          <Avatar
            src={data.photo || ""}
            sx={{ width: 120, height: 120, mx: "auto", mb: 2 }}
          >
            {!data.photo && (info.name || "U").charAt(0).toUpperCase()}
          </Avatar>

          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {info.name || "Your Name"}
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 500, mb: 3, textTransform: "uppercase" }}
          >
            {info.title || "Title"}
          </Typography>

          {/* Contact */}
          <Stack spacing={1} sx={{ mb: 3, textAlign: "left" }}>
            {info.email && (
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Email sx={{ fontSize: 16, mr: 1 }} />
                <Typography variant="body2">{info.email}</Typography>
              </Box>
            )}
            {info.phone && (
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Phone sx={{ fontSize: 16, mr: 1 }} />
                <Typography variant="body2">{info.phone}</Typography>
              </Box>
            )}
          </Stack>

          {/* Skills */}
          {skills.length > 0 && (
            <>
              <Divider sx={{ borderColor: "rgba(255,255,255,0.3)", my: 2 }} />
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, mb: 1, fontSize: "0.95rem" }}
              >
                SKILLS
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, max-content)",
                  gap: 1,
                  justifyContent: "flex-start",
                }}
              >
                {skills.map((s, i) => (
                  <Chip
                    key={i}
                    label={s}
                    size="small"
                    sx={{
                      bgcolor: "#1e3a5f",
                      color: "#fff",
                      fontSize: "0.75rem",
                    }}
                  />
                ))}
              </Box>
            </>
          )}

          {/* Certifications */}
          {certifications.length > 0 && (
            <>
              <Divider sx={{ borderColor: "rgba(255,255,255,0.3)", my: 2 }} />
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, mb: 1, fontSize: "0.95rem" }}
              >
                CERTIFICATIONS
              </Typography>
              <Box sx={{ maxHeight: 120, overflow: "hidden" }}>
                {certifications.map((c, i) => (
                  <Typography
                    key={i}
                    variant="body2"
                    sx={{ mb: 0.5, fontSize: "0.85rem" }}
                  >
                    • {c.title} {c.year ? `(${c.year})` : ""}
                  </Typography>
                ))}
              </Box>
            </>
          )}
        </Grid>

        {/* Right Content */}
        <Grid
          item
          xs={12}
          md={8}
          sx={{
            p: 4,
            color: "#000",
            overflow: "hidden",
            textAlign: "left",
            flexDirection: "column",
            width: "25rem",
          }}
        >
          <Section
            title="EXPERIENCE"
            items={experience}
            minHeight={150}
            maxHeight={250}
          />
          <Section
            title="EDUCATION"
            items={education}
            minHeight={100}
            maxHeight={180}
          />
          <Section
            title="PROJECTS"
            items={projects}
            minHeight={100}
            maxHeight={220}
          />
          <Section
            title="ACHIEVEMENTS"
            items={achievements}
            minHeight={80}
            maxHeight={150}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

function Section({ title, items, maxHeight = 200, lines = 3 }) {
  return (
    <>
      <Typography
        variant="h6"
        sx={{
          fontWeight: 800,
          mt: 3,
          mb: 1,
          textTransform: "uppercase",
          color: "#15243b",
        }}
      >
        {title}
      </Typography>
      <Box sx={{ maxHeight, overflow: "hidden", pr: 1 }}>
        {items.map((item, i) => (
          <Box key={i} sx={{ mb: 1 }}>
            {item.title && (
              <Typography sx={{ fontWeight: 700 }}>{item.title}</Typography>
            )}
            {item.school && (
              <Typography sx={{ fontWeight: 600 }}>{item.school}</Typography>
            )}
            {item.degree && (
              <Typography sx={{ fontWeight: 700 }}>{item.degree}</Typography>
            )}
            {item.role && (
              <Typography sx={{ fontWeight: 600 }}>
                {item.role}
                {item.company ? ` - ${item.company}` : ""}
              </Typography>
            )}
            {item.year && (
              <Typography variant="caption" color="text.secondary">
                {item.year}
              </Typography>
            )}
            {item.description && (
              <Typography
                variant="body2"
                sx={{
                  display: "-webkit-box",
                  WebkitLineClamp: lines,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {item.description}
              </Typography>
            )}
            {item.duration && (
              <Typography
                variant="body2"
                sx={{
                  display: "-webkit-box",
                  WebkitLineClamp: lines,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {item.duration}
              </Typography>
            )}
          </Box>
        ))}
      </Box>
    </>
  );
}
