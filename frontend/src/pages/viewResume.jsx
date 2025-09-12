import React, { useEffect, useState } from "react";
import { Container, Box, CircularProgress, Typography } from "@mui/material";
import axios from "axios";
import { useParams } from "react-router-dom";
import TemplateRenderer from "../components/templateRenderer";

export default function ViewResume() {
  const { id } = useParams();
  const [resume, setResume] = useState(null);
  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const res = await axios.get(`${API}/resumes/${id}`, {
          withCredentials: true,
        });
        if (res.data?.success) setResume(res.data.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchResume();
  }, [id]);

  if (!resume)
    return (
      <Container
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "80vh",
          textAlign: "center",
        }}
      >
        <CircularProgress size={48} thickness={4} color="primary" />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Fetching your resume...
        </Typography>
      </Container>
    );

  return (
    <Container
      sx={{
        mt: 4,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "80vh",
        background: "linear-gradient(135deg, #e0f7fa, #80deea)",
        overflow: "hidden",
        p: 2,
        borderRadius: 2,
      }}
    >
      <Box
        sx={{
          maxWidth: "100%",
          maxHeight: "100%",
          width: "auto",
          height: "auto",
          overflow: "hidden",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#fff",
          p: 2,
          borderRadius: 2,
        }}
      >
        <Box
          sx={{
            width: "100%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <TemplateRenderer
            resume={resume}
            sx={{
              width: "100%",
              height: "100%",
            }}
          />
        </Box>
      </Box>
    </Container>
  );
}
