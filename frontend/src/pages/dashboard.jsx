import React, { useEffect, useState } from "react";
import {
  Container,
  Grid,
  Card,
  CardActionArea,
  CardActions,
  Button,
  Typography,
  CircularProgress,
  Box,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import TemplateRenderer from "../components/templateRenderer";

export default function Dashboard() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await axios.get(`${API}/resumes`, {
          withCredentials: true,
        });
        if (res.data?.success) {
          setResumes(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching resumes:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchResumes();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this resume?")) return;
    try {
      await axios.delete(`${API}/resumes/${id}`, {
        withCredentials: true,
      });
      setResumes((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete resume");
    }
  };

  if (loading) {
    return (
      <Container sx={{ mt: 4, textAlign: "center", color: "white" }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container
      sx={{
        mt: 4,
        mb: 4,
        textAlign: "center",
        background: "linear-gradient(135deg, #e0f7fa, #80deea)",
        py: 6,
        borderRadius: 4,
      }}
    >
      <Typography
        variant="h4"
        gutterBottom
        sx={{
          mb: 6,
          fontWeight: 700,
          fontFamily: "Poppins, sans-serif",
          letterSpacing: 1,
          color: "#006064",
        }}
      >
        My Resumes
      </Typography>

      {resumes.length === 0 ? (
        <Typography sx={{ textAlign: "center" }}>
          No resumes yet. Start by creating one!
        </Typography>
      ) : (
        <Grid container spacing={3} sx={{ justifyContent: "center" }}>
          {resumes.map((resume) => (
            <Grid item key={resume._id} xs={12} sm={6} md={4}>
              <Card
                sx={{
                  width: "100%",
                  maxWidth: 320, 
                  height: 370, 
                  borderRadius: 2,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  transition: "transform 0.3s",
                  "&:hover": { transform: "scale(1.03)", boxShadow: 6 },
                  mx: "auto",
                }}
              >
                {/* Preview image */}
                <CardActionArea
                  onClick={() => navigate(`/resumes/${resume._id}`)}
                  sx={{
                    flex: 1,
                    overflow: "hidden",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    background: "#f9f9f9",
                  }}
                >
                  {resume.preview ? (
                    <Box
                      component="img"
                      src={resume.preview}
                      alt="Resume preview"
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain", 
                        p: 1,
                        background: "#fff",
                      }}
                    />
                  ) : (
                    <Typography sx={{ p: 2 }}>No preview available</Typography>
                  )}
                </CardActionArea>

                {/* Buttons */}
                <CardActions sx={{ justifyContent: "space-between", p: 1 }}>
                  <Button
                    size="small"
                    onClick={() => navigate(`/create/${resume._id}`)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => handleDelete(resume._id)}
                  >
                    Delete
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
