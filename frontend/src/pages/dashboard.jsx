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
      <Container sx={{ mt: 4, textAlign: "center" }}>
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
        <Grid
          container
          spacing={3}
          sx={{ display: "flex", justifyContent: "space-evenly" }}
        >
          {resumes.map((resume) => (
            <Grid item xs={12} sm={6} md={4} key={resume._id}>
              <Card
                sx={{
                  width: "20rem",
                  height: "25rem",
                  borderRadius: 2,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column", // important
                  transition: "transform 0.3s",
                  "&:hover": {
                    transform: "scale(1.05)",
                    boxShadow: 6,
                  },
                }}
              >
                {/* Preview area */}
                <CardActionArea
                  onClick={() => navigate(`/resumes/${resume._id}`)}
                  sx={{ flex: "1 1 auto", overflow: "hidden" }} // take remaining height
                >
                  <Box
                    sx={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      background: "#f9f9f9",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        transform: "scale(0.5)",
                        transformOrigin: "top left",
                        width: "100%",
                        height: "100%",
                      }}
                    >
                      <TemplateRenderer
                        resume={{
                          ...resume,
                          skills: Array.isArray(resume.skills)
                            ? resume.skills
                            : resume.skills
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                        }}
                      />
                    </Box>
                  </Box>
                </CardActionArea>

                {/* Buttons */}
                <CardActions
                  sx={{ justifyContent: "space-between", flexShrink: 0 }}
                >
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
