import React, { useState } from "react";
import axios from "axios";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  InputAdornment,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "notistack";
import Loader from "./Loader";

export default function AuthModal({ open, setOpen, mode, setMode, onSuccess }) {
  const { enqueueSnackbar } = useSnackbar();
  const isLogin = mode === "login";
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [serverSuccess, setServerSuccess] = useState(null);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const handleClose = () => {
    setOpen(false);
    setErrors({});
    setServerError(null);
    setServerSuccess(null);
    setUsername("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
  };

  const validateFields = (updateErrors = true) => {
    const newErrors = {};
    if (!email) newErrors.email = "Email is required";
    if (!password) newErrors.password = "Password is required";

    if (!isLogin) {
      if (!username) newErrors.name = "Username is required";
      if (!confirmPassword) {
        newErrors.confirmPassword = "Please confirm your password";
      } else if (password !== confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }

    if (updateErrors) setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setServerError(null);
    setServerSuccess(null);
    if (!validateFields()) return;

    try {
      const url = `${API_BASE_URL}/${isLogin ? "login" : "signup"}`;
      const payload = isLogin
        ? { email, password }
        : { username, email, password };

      const { data } = await axios.post(url, payload, {
        withCredentials: true,
      });

      if (data.success) {
        const me = await axios.get(`${API_BASE_URL}/me`, {
          withCredentials: true,
        });
        onSuccess?.(me.data.user);

        enqueueSnackbar(
          isLogin ? "Logged in successfully!" : "Account created successfully!",
          { variant: "success" }
        );

        handleClose();
      } else {
        enqueueSnackbar(data.message || "Something went wrong!", {
          variant: "error",
        });
      }
    } catch (error) {
      console.log(error);
      const errMsg =
        error.response?.data?.message ||
        error.message ||
        "Something went wrong!";
      enqueueSnackbar(errMsg, { variant: "error" });
    } finally {
      setLoading(false);
    }
  };
  const hasErrors = () => {
    return Object.keys(errors).length > 0;
  };
  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>
        {isLogin ? "Login to CVCraft" : "Create an Account"}
        <IconButton
          onClick={handleClose}
          sx={{ position: "absolute", right: 8, top: 8 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {serverError && <Alert severity="error">{serverError}</Alert>}
        {serverSuccess && <Alert severity="success">{serverSuccess}</Alert>}

        <Box
          component="form"
          sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}
          onSubmit={handleSubmit}
        >
          {!isLogin && (
            <TextField
              label="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              error={!!errors.name}
              helperText={errors.name}
            />
          )}

          <TextField
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={!!errors.email}
            helperText={errors.email}
          />

          <TextField
            label="Password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={!!errors.password}
            helperText={errors.password}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {!isLogin && (
            <TextField
              label="Confirm Password"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      {showConfirmPassword ? (
                        <VisibilityOffIcon />
                      ) : (
                        <VisibilityIcon />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          )}

          <Button
            variant="contained"
            type="submit"
            disabled={loading || !validateFields(false)}
            sx={{ backgroundColor: "#0d47a1" }}
          >
            {isLogin ? "Login" : "Signup"}
          </Button>
          <Loader open={loading} />
        </Box>

        <Typography variant="body2" sx={{ mt: 2, textAlign: "center" }}>
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <Button
            onClick={() => {
              setMode(isLogin ? "Signup" : "login");
              setErrors({});
              setServerError(null);
              setServerSuccess(null);
            }}
            sx={{ textTransform: "none" }}
          >
            {isLogin ? "Signup" : "Login"}
          </Button>
        </Typography>
      </DialogContent>
    </Dialog>
  );
}
