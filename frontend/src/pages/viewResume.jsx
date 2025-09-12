import React, { useEffect, useState } from "react";
import { Container, Typography } from "@mui/material";
import axios from "axios";
import TemplateRenderer from "../components/templateRenderer";
import { useParams } from "react-router-dom";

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
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Please wait while we prepare your resume preview.
        </Typography>
      </Container>
    );

  return (
    <Container sx={{ mt: 4 }}>
      <TemplateRenderer resume={resume} />
    </Container>
  );
}
