import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  Alert,
  FormControlLabel,
  Checkbox,
  CircularProgress,
} from "@mui/material";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import LockIcon from "@mui/icons-material/Lock";
import { login as loginApi } from "../services/auth.service.js"; // ← keep ".js" for Vite

export default function Login() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ email: "", password: "", remember: true });

  const onChange = (e) =>
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await loginApi({ email: form.email, password: form.password });
      if (res?.success) {
        // save token (simple localStorage; you can switch to cookies later)
        console.log(res.data.token);
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data));
        nav("/dashboard", { replace: true }); // ✅ go to dashboard after login
      } else {
        setError(res?.message || "Login failed");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        // Restaurant POS dark gradient
        background:
          "linear-gradient(145deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
        px: 2,
      }}
    >
      <Container maxWidth="sm" sx={{ py: { xs: 4, md: 6 } }}>
        <Paper
          elevation={10}
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            backdropFilter: "blur(8px)",
            backgroundColor: "rgba(26,31,37,0.85)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {/* Header */}
          <Box sx={{ textAlign: "center", mb: 3 }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                mx: "auto",
                display: "grid",
                placeItems: "center",
                mb: 1.5,
                boxShadow: "0 0 20px rgba(59,209,122,0.35)",
                border: "1px solid rgba(59,209,122,0.5)",
                background:
                  "radial-gradient(60% 60% at 50% 40%, rgba(59,209,122,0.25), transparent)",
              }}
            >
              <RestaurantMenuIcon sx={{ fontSize: 32, color: "#3bd17a" }} />
            </Box>
            <Typography variant="h5" fontWeight={700} color="white">
              Restaurant POS
            </Typography>
            <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.7)" }}>
              Sign in to manage orders, billing & stock
            </Typography>
          </Box>

          {error ? (
            <Alert
              severity="error"
              sx={{
                mb: 2,
                bgcolor: "rgba(255, 85, 85, 0.1)",
                color: "#ffb4b4",
                border: "1px solid rgba(255,85,85,0.35)",
              }}
            >
              {error}
            </Alert>
          ) : null}

          {/* Form */}
          <Box component="form" onSubmit={onSubmit} noValidate sx={{ mt: 1 }}>
            <TextField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              fullWidth
              required
              margin="dense"
              autoComplete="email"
              autoFocus
              InputProps={{
                sx: {
                  borderRadius: 2,
                  bgcolor: "rgba(255,255,255,0.04)",
                },
              }}
            />

            <TextField
              label="Password"
              name="password"
              type={showPw ? "text" : "password"}
              value={form.password}
              onChange={onChange}
              fullWidth
              required
              margin="dense"
              autoComplete="current-password"
              InputProps={{
                sx: {
                  borderRadius: 2,
                  bgcolor: "rgba(255,255,255,0.04)",
                },
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ opacity: 0.6 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={() => setShowPw((s) => !s)}
                      edge="end"
                    >
                      {showPw ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mt: 0.5,
                mb: 1.5,
              }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.remember}
                    onChange={(e) =>
                      setForm((s) => ({ ...s, remember: e.target.checked }))
                    }
                    sx={{ color: "rgba(255,255,255,0.6)" }}
                  />
                }
                label={
                  <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.7)" }}>
                    Remember me
                  </Typography>
                }
              />
              <Typography
                component={Link}
                to="#"
                variant="body2"
                sx={{
                  textDecoration: "none",
                  color: "#3bd17a",
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                Forgot password?
              </Typography>
            </Box>

            <Button
              type="submit"
              fullWidth
              disabled={loading}
              sx={{
                py: 1.2,
                borderRadius: 2,
                fontWeight: 700,
                letterSpacing: 0.4,
                background:
                  "linear-gradient(90deg, rgba(59,209,122,1) 0%, rgba(59,209,122,0.85) 100%)",
                color: "#061a12",
                "&:hover": {
                  background:
                    "linear-gradient(90deg, rgba(59,209,122,0.95) 0%, rgba(59,209,122,0.8) 100%)",
                  transform: "translateY(-1px)",
                },
                transition: "all .2s ease",
              }}
            >
              {loading ? <CircularProgress size={22} sx={{ color: "#061a12" }} /> : "Sign In"}
            </Button>

            
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
