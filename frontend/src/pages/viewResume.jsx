import React, { useEffect, useState } from "react";
import { Container, Typography } from "@mui/material";
import axios from "axios";
import TemplateRenderer from "../components/templateRenderer";
import { useParams } from "react-router-dom";

export default function ViewResume() {
  const { id } = useParams();
  const [resume, setResume] = useState(null);

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/resumes/${id}`, {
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
      <Container>
        <Typography>Loading...</Typography>
      </Container>
    );

  return (
    <Container sx={{ mt: 4 }}>
      <TemplateRenderer resume={resume} />
    </Container>
  );
}
