import {
  Button,
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <Box sx={{ backgroundColor: "#f9f9f9", width: "100%" }}>
      {/* Hero Section */}
      <Box
        sx={{
          background: "#f0f7ff",
          color: "black",
          py: 10,
          textAlign: "center",
        }}
      >
        <Container>
          <Typography variant="h3" fontWeight="bold">
            Build Your Resume Effortlessly
          </Typography>
          <Typography variant="h6" sx={{ mt: 2, mb: 4 }}>
            CVCraft helps you create professional resumes in minutes with modern
            templates.
          </Typography>
          <Box>
            <Button
              variant="contained"
              sx={{ backgroundColor: "#0d47a1", color: "#fff", mr: 2 }}
              onClick={() => navigate("/create")}
            >
              Create Resume
            </Button>
            <Button
              variant="outlined"
              sx={{ color: "#0d47a1", borderColor: "#0d47a1" }}
              onClick={() => navigate("/explore")}
            >
              Explore
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Features Section */}
      <Box
        sx={{
          height: "fit-content",
          py: 8,
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.7)),url('/landingBg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "bottom",
        }}
      >
        <Typography
          variant="h4"
          align="center"
          fontWeight="bold"
          color="white"
          gutterBottom
        >
          Why Choose CVCraft?
        </Typography>
        <Grid
          container
          spacing={4}
          sx={{
            padding:"0.5rem",
            display: "flex",
            justifyContent: "center",
            flexDirection: { xs: "column", sm: "column", md: "row" },
            alignContent: { xs: "center", sm: "center", md: "flex-start" },
          }}
        >
          {[
            {
              title: "Easy to Use",
              desc: "Create resumes with a simple step-by-step editor.",
            },
            {
              title: "Professional Templates",
              desc: "Pick from modern, ATS-friendly resume templates.",
            },
            {
              title: "One-click Export",
              desc: "Download your resume as PDF instantly.",
            },
          ].map((f, i) => (
            <Grid item xs={12} md={4} key={i}>
              <Card sx={{ borderRadius: "16px", boxShadow: 3 }}>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    {f.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {f.desc}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* How it Works */}
      <Box sx={{ backgroundColor: "#f0f7ff", py: 8 }}>
        <Container>
          <Typography
            variant="h4"
            align="center"
            fontWeight="bold"
            gutterBottom
            color="black"
          >
            How It Works
          </Typography>
          <Grid
            container
            spacing={4}
            sx={{ mt: 2, display: "flex", justifyContent: "center" }}
          >
            {[
              {
                step: "1",
                title: "Sign Up",
                desc: "Create your free account in seconds.",
              },
              {
                step: "2",
                title: "Build",
                desc: "Fill in details with our easy editor.",
              },
              {
                step: "3",
                title: "Export",
                desc: "Download your resume instantly.",
              },
            ].map((step, i) => (
              <Grid item xs={12} md={4} key={i}>
                <Card
                  sx={{
                    borderRadius: "16px",
                    textAlign: "center",
                    padding: "1rem",
                    boxShadow: 2,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Typography
                    variant="h3"
                    sx={{ color: "#0d47a1", fontWeight: "bold", mb: 2 }}
                  >
                    {step.step}
                  </Typography>
                  <Typography variant="h6" fontWeight="bold">
                    {step.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {step.desc}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* AI Enhancement Section */}
      <Box sx={{ py: 8, textAlign: "center" }}>
        <Container>
          <Typography variant="h4" fontWeight="bold" gutterBottom color="black">
            AI-Powered Resume Enhancement
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
            Let our AI improve your resume instantly by suggesting better
            phrasing, structure, and skills.
          </Typography>
          <Button
            variant="contained"
            sx={{ backgroundColor: "#0d47a1", color: "#fff" }}
            onClick={() => navigate("/create")}
          >
            Try AI Enhancement
          </Button>
        </Container>
      </Box>

      {/* Call-to-Action */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #003366, #0066cc)",
          color: "white",
          py: 10,
          textAlign: "center",
        }}
      >
        <Container>
          <Typography variant="h4" fontWeight="bold">
            Ready to Build Your Career?
          </Typography>
          <Typography variant="h6" sx={{ mt: 2, mb: 4 }}>
            Join thousands of job seekers who built their resumes with CVCraft.
          </Typography>
          <Button
            variant="contained"
            sx={{ backgroundColor: "white", color: "#0d47a1" }}
            onClick={() => navigate("/create")}
          >
            Get Started
          </Button>
        </Container>
      </Box>
    </Box>
  );
}
