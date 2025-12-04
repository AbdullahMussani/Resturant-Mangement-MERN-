import React, { useMemo, useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";

import Login from "./pages/Login";          
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./pages/Dashboard";
import DashboardMain from "./layouts/DashboardMain";
import Orders from "./layouts/Orders";
import Billing from "./layouts/Billing";
import Stocks from "./layouts/Stocks";
import Menu from "./layouts/Menu";
import Reports from "./layouts/Reports";
import Tables from "./layouts/Table";
import Register from "./pages/Register";

function App() {
  const [mode, setMode] = useState("dark");

  // Load saved theme (fallback to system preference)
  useEffect(() => {
    const saved =
      localStorage.getItem("themeMode") ||
      (window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");
    setMode(saved);
  }, []);

  // Listen for theme changes dispatched from DashboardLayout
  useEffect(() => {
    const onThemeChange = (e) => {
      const next = e.detail === "light" ? "light" : "dark";
      setMode(next);
      localStorage.setItem("themeMode", next);
    };
    window.addEventListener("themeModeChange", onThemeChange);
    return () => window.removeEventListener("themeModeChange", onThemeChange);
  }, []);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          ...(mode === "light"
            ? {
              background: { default: "#f6f7fb", paper: "#ffffff" },
              text: { primary: "#111", secondary: "#333" },
            }
            : {
              background: { default: "#0f2027", paper: "#1a1f25" },
              text: { primary: "#fff", secondary: "#aaa" },
            }),
        },
        typography: { fontFamily: "Poppins, sans-serif" },
      }),
    [mode]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Default -> login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Protected */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardMain />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/bills" element={<Billing />} />
          <Route path="/stocks" element={<Stocks />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/tables" element={<Tables />} />
        </Route>

        {/* Fallback 404 -> login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
