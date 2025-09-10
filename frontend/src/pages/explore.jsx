import * as React from "react";
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  Box,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import templates from "../data/templates.json";
import { keyframes } from "@mui/system";

// Fade-in animation
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px);}
  to { opacity: 1; transform: translateY(0);}
`;

export default function ExplorePage() {
  const navigate = useNavigate();

  const handleUseTemplate = (templateId) => {
    navigate(`/create?template=${templateId}`);
  };

  return (
    <Container
      maxWidth="lg"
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
        sx={{
          mb: 6,
          fontWeight: 700,
          fontFamily: "Poppins, sans-serif",
          letterSpacing: 1,
          color: "#006064",
        }}
      >
        Explore Resume Templates
      </Typography>

      <Grid
        container
        spacing={4}
        sx={{
          display: "flex",
          alignItems: "stretch",
          justifyContent: "center",
        }}
      >
        {templates.map((tpl, idx) => (
          <Grid
            item
            xs={12}
            sm={6}
            md={3}
            key={tpl.id}
            sx={{
              animation: `${fadeIn} 0.6s ease forwards`,
              animationDelay: `${idx * 0.1}s`,
              opacity: 0,
            }}
          >
            <Card
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                padding: "0.5rem",
                borderRadius: "16px",
                boxShadow: 2,
                transition: "all 0.3s ease",
                "&:hover": {
                  transform: "translateY(-8px) scale(1.03)",
                  boxShadow: 6,
                },
              }}
            >
              <Box
                sx={{
                  overflow: "hidden",
                  borderRadius: "12px",
                  boxShadow: 1,
                  mb: 1,
                }}
              >
                <CardMedia
                  component="img"
                  image={tpl.preview}
                  alt={tpl.name}
                  sx={{
                    height: 200,
                    objectFit: "contain",
                    transition: "transform 0.3s ease",
                    "&:hover": {
                      transform: "scale(1.05)",
                    },
                  }}
                />
              </Box>

              <CardContent sx={{ flexGrow: 1 }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: "Poppins, sans-serif",
                    fontWeight: 600,
                    letterSpacing: "0.5px",
                    color: "#004d40",
                  }}
                >
                  {tpl.name}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1 }}
                >
                  {tpl.desc}
                </Typography>
              </CardContent>

              <CardActions sx={{ mt: "auto" }}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => handleUseTemplate(tpl.id)}
                  sx={{
                    backgroundColor: "#00838f",
                    color: "#fff",
                    fontWeight: 600,
                    fontFamily: "Poppins, sans-serif",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      backgroundColor: "#006064",
                      transform: "scale(1.05)",
                      boxShadow: 3,
                    },
                  }}
                >
                  Use this Template
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}
