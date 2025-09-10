import React, { useEffect, useState } from "react";
import { Container, Typography } from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function EditResume() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const res = await axios.get(`/resume/${id}`, { withCredentials: true });
        if (res.data?.success) {
          const resume = res.data.data;
          setFormData({
            ...resume,
            skills: Array.isArray(resume.skills)
              ? resume.skills.join(", ")
              : resume.skills,
          });
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchResume();
  }, [id]);

  const handleUpdate = async (formData) => {
    try {
      const res = await axios.put(`/resume/${id}`, formData, {
        withCredentials: true,
      });
      if (res.data?.success) {
        navigate("/dashboard");
      }
    } catch (err) {
      console.error("Update failed", err);
    }
  };

  if (!resume)
    return (
      <Container>
        <Typography>Loading...</Typography>
      </Container>
    );

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h5" mb={2}>
        Edit Resume
      </Typography>
      <ResumeForm initialData={resume} onSubmit={handleUpdate} />
    </Container>
  );
}
