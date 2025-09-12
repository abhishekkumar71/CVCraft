import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { SnackbarProvider } from "notistack";
import axios from "axios";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AuthModal from "./components/Authentication";
import LandingPage from "./pages/landingPage";
import Dashboard from "./pages/dashboard";
import Explore from "./pages/explore";
import CreateResume from "./pages/createResume";
import "./styles/App.css";
import ViewResume from "./pages/viewResume";
import { createTheme, ThemeProvider } from "@mui/material/styles";

const theme = createTheme({
  typography: {
    fontFamily: "'Poppins', sans-serif",
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          fontFamily: "'Poppins', sans-serif",
        },
      },
    },
  },
});
const App = () => {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const API_BASE_URL = import.meta.env.VITE_API_URL;
  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/me`, { withCredentials: true })
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);
  return (
    <ThemeProvider theme={theme}>
      <SnackbarProvider maxSnack={1}>
        <div className="layout" style={{ paddingTop: "55px" }}>
          <Router>
            <Navbar
              setAuthOpen={setAuthOpen}
              setAuthMode={setAuthMode}
              user={user}
              setUser={setUser}
            />
            <div className="pageContent">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/explore" element={<Explore />} />{" "}
                <Route
                  path="/create"
                  element={
                    <CreateResume user={user} setAuthOpen={setAuthOpen} />
                  }
                />
                <Route
                  path="/create/:id"
                  element={
                    <CreateResume user={user} setAuthOpen={setAuthOpen} />
                  }
                />{" "}
                <Route path="/resumes/:id" element={<ViewResume />} />
              </Routes>
            </div>
            <Footer />
            {authOpen && (
              <AuthModal
                open={authOpen}
                setOpen={setAuthOpen}
                mode={authMode}
                setMode={setAuthMode}
                onClose={() => setAuthOpen(false)}
                onSuccess={(user) => {
                  setUser(user);
                  setAuthOpen(false);
                }}
              />
            )}{" "}
          </Router>
        </div>
      </SnackbarProvider>
    </ThemeProvider>
  );
};

export default App;
