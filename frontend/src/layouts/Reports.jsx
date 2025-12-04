import React, { useState } from "react";
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    Divider,
    Tabs,
    Tab,
    useTheme,
} from "@mui/material";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
} from "recharts";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LeaderboardIcon from "@mui/icons-material/Leaderboard";
import AssessmentIcon from "@mui/icons-material/Assessment";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";

export default function Reports() {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    // === Baseline tokens (saved) ===
    const pageBg = isDark
        ? "linear-gradient(145deg, #0f2027, #203a43, #2c5364)"
        : "linear-gradient(145deg, #f9f9f9, #ececec)";
    const cardBg = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)";
    const borderColor = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)";
    const shadow = isDark ? "0 0 15px rgba(0,0,0,0.5)" : "0 4px 10px rgba(0,0,0,0.1)";
    const hoverShadow = isDark
        ? "0 0 20px rgba(255,255,255,0.15)"
        : "0 8px 16px rgba(0,0,0,0.2)";
    const textColor = isDark ? "#fff" : "#111";
    const subText = isDark ? "#ccc" : "#555";
    const accent = isDark ? "#fff" : "#111";
    const dividerColor = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
    const PIE_COLORS = isDark
        ? ["#FDBB2D", "#3BD17A", "#00C49F", "#FF7F27"]
        : ["#FF8C00", "#00897B", "#43A047", "#D84315"];

    const [reportTab, setReportTab] = useState("sales");
    const handleTabChange = (_, v) => setReportTab(v);

    // 📊 Example Data
    const salesData = [
        { month: "Jan", sales: 15000 },
        { month: "Feb", sales: 22000 },
        { month: "Mar", sales: 27000 },
        { month: "Apr", sales: 32000 },
        { month: "May", sales: 29500 },
        { month: "Jun", sales: 31000 },
    ];

    const topSelling = [
        { name: "Grilled Chicken", sold: 85 },
        { name: "Biryani", sold: 72 },
        { name: "Cold Coffee", sold: 60 },
        { name: "Chocolate Cake", sold: 55 },
        { name: "Beef Steak", sold: 48 },
    ];

    const waiterPerformance = [
        { name: "Ali", value: 34 },
        { name: "Sarah", value: 28 },
        { name: "Ahmed", value: 22 },
        { name: "Fatima", value: 18 },
    ];

    const metrics = [
        { label: "Total Sales", value: "$125,400", icon: <TrendingUpIcon /> },
        { label: "Total Orders", value: "6,532", icon: <LeaderboardIcon /> },
        { label: "Average Sale", value: "$22.4", icon: <AssessmentIcon /> },
        { label: "Top Item", value: "Grilled Chicken", icon: <CalendarMonthIcon /> },
    ];

    // Recharts tooltip style
    const tooltipStyle = {
        backgroundColor: isDark ? "#13232c" : "#fff",
        border: `1px solid ${accent}`,
        color: textColor,
    };

    return (
        <Box
            sx={{
                width: "100%",
                overflowX: "hidden",
                p: { xs: 2, sm: 3 },
                minHeight: "100vh",
                background: pageBg,
                color: textColor,
                boxSizing: "border-box",
            }}
        >
            <Box sx={{ maxWidth: 1400, mx: "auto", px: { xs: 0, sm: 2 } }}>
                {/* Header */}
                <Typography
                    variant="h5"
                    sx={{
                        mb: 3,
                        fontWeight: 700,
                        color: accent,
                        textAlign: { xs: "center", sm: "left" },
                    }}
                >
                    Reports & Analytics 📈
                </Typography>

                {/* Tabs */}
                <Tabs
                    value={reportTab}
                    onChange={handleTabChange}
                    textColor="inherit"
                    variant="scrollable"
                    scrollButtons="auto"
                    TabIndicatorProps={{ sx: { backgroundColor: accent, height: 3, borderRadius: 2 } }}
                    sx={{
                        mb: 3,
                        "& .MuiTab-root": {
                            color: subText,
                            fontWeight: 600,
                            textTransform: "capitalize",
                            minHeight: 42,
                        },
                        "& .Mui-selected": { color: accent },
                    }}
                >
                    <Tab value="sales" label="Sales Report" />
                    <Tab value="items" label="Top Items" />
                    <Tab value="waiters" label="Waiter Performance" />
                    <Tab value="revenue" label="Revenue Summary" />
                </Tabs>

                {/* KPI Metrics */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {metrics.map((m, i) => (
                        <Grid item xs={12} sm={6} md={3} key={i}>
                            <Card
                                sx={{
                                    height: "100%",
                                    borderRadius: 3,
                                    background: cardBg,
                                    border: `1px solid ${borderColor}`,
                                    boxShadow: shadow,
                                    transition: "0.3s",
                                    "&:hover": { transform: "translateY(-5px)", boxShadow: hoverShadow },
                                }}
                            >
                                <CardContent>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <Box sx={{ color: accent }}>{m.icon}</Box>
                                        <Typography variant="subtitle2" sx={{ color: subText, fontWeight: 600 }}>
                                            {m.label}
                                        </Typography>
                                    </Box>
                                    <Typography variant="h5" sx={{ mt: 1, fontWeight: 700, color: accent }}>
                                        {m.value}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                {/* Content Tabs */}
                {reportTab === "sales" && (
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={7}>
                            <Card
                                sx={{
                                    borderRadius: 3,
                                    background: cardBg,
                                    border: `1px solid ${borderColor}`,
                                    boxShadow: shadow,
                                    transition: "0.3s",
                                    "&:hover": { transform: "translateY(-5px)", boxShadow: hoverShadow },
                                }}
                            >
                                <CardContent>
                                    <Typography variant="h6" sx={{ mb: 2, color: accent, fontWeight: 600 }}>
                                        Monthly Sales Overview
                                    </Typography>
                                    <ResponsiveContainer width="100%" height={320}>
                                        <BarChart data={salesData}>
                                            <CartesianGrid stroke={isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"} />
                                            <XAxis dataKey="month" stroke={isDark ? "#ccc" : "#333"} />
                                            <YAxis stroke={isDark ? "#ccc" : "#333"} />
                                            <Tooltip contentStyle={tooltipStyle} />
                                            <Bar dataKey="sales" fill={accent} barSize={45} radius={[6, 6, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        </Grid>

                        <Grid item xs={12} md={5}>
                            <Card
                                sx={{
                                    borderRadius: 3,
                                    background: cardBg,
                                    border: `1px solid ${borderColor}`,
                                    boxShadow: shadow,
                                    transition: "0.3s",
                                    "&:hover": { transform: "translateY(-5px)", boxShadow: hoverShadow },
                                }}
                            >
                                <CardContent>
                                    <Typography variant="h6" sx={{ mb: 2, color: accent, fontWeight: 600 }}>
                                        Top Selling Items
                                    </Typography>
                                    {topSelling.map((item, idx) => (
                                        <Box
                                            key={idx}
                                            sx={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                borderBottom:
                                                    idx !== topSelling.length - 1 ? `1px solid ${dividerColor}` : "none",
                                                py: 1,
                                            }}
                                        >
                                            <Typography sx={{ color: textColor }}>{item.name}</Typography>
                                            <Typography sx={{ color: subText }}>{item.sold}</Typography>
                                        </Box>
                                    ))}
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                )}

                {reportTab === "items" && (
                    <Card
                        sx={{
                            borderRadius: 3,
                            background: cardBg,
                            border: `1px solid ${borderColor}`,
                            boxShadow: shadow,
                            p: 2,
                            transition: "0.3s",
                            "&:hover": { transform: "translateY(-5px)", boxShadow: hoverShadow },
                        }}
                    >
                        <Typography variant="h6" sx={{ mb: 2, color: accent, fontWeight: 600 }}>
                            Top Items Distribution
                        </Typography>
                        <ResponsiveContainer width="100%" height={350}>
                            <BarChart data={topSelling}>
                                <CartesianGrid stroke={isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"} />
                                <XAxis dataKey="name" stroke={isDark ? "#ccc" : "#333"} />
                                <YAxis stroke={isDark ? "#ccc" : "#333"} />
                                <Tooltip contentStyle={tooltipStyle} />
                                <Bar dataKey="sold" fill={isDark ? "#3BD17A" : "#111"} radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </Card>
                )}

                {reportTab === "waiters" && (
                    <Card
                        sx={{
                            borderRadius: 3,
                            background: cardBg,
                            border: `1px solid ${borderColor}`,
                            boxShadow: shadow,
                            p: 2,
                            transition: "0.3s",
                            "&:hover": { transform: "translateY(-5px)", boxShadow: hoverShadow },
                        }}
                    >
                        <Typography variant="h6" sx={{ mb: 2, color: accent, fontWeight: 600 }}>
                            Waiter Performance Overview
                        </Typography>
                        <ResponsiveContainer width="100%" height={350}>
                            <PieChart>
                                <Pie
                                    data={waiterPerformance}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    outerRadius={120}
                                    dataKey="value"
                                    label={({ name }) => name}
                                >
                                    {waiterPerformance.map((_, i) => (
                                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={tooltipStyle} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </Card>
                )}

                {reportTab === "revenue" && (
                    <Card
                        sx={{
                            borderRadius: 3,
                            background: cardBg,
                            border: `1px solid ${borderColor}`,
                            boxShadow: shadow,
                            p: 2,
                            transition: "0.3s",
                            "&:hover": { transform: "translateY(-5px)", boxShadow: hoverShadow },
                        }}
                    >
                        <Typography variant="h6" sx={{ mb: 2, color: accent, fontWeight: 600 }}>
                            Revenue Breakdown
                        </Typography>
                        <ResponsiveContainer width="100%" height={350}>
                            <BarChart data={salesData}>
                                <CartesianGrid stroke={isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"} />
                                <XAxis dataKey="month" stroke={isDark ? "#ccc" : "#333"} />
                                <YAxis stroke={isDark ? "#ccc" : "#333"} />
                                <Tooltip contentStyle={tooltipStyle} />
                                <Bar dataKey="sales" fill={isDark ? "#3BD17A" : "#111"} barSize={45} radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </Card>
                )}

                <Divider sx={{ mt: 5, borderColor: dividerColor }} />
                <Typography variant="body2" sx={{ mt: 2, color: subText, textAlign: "center" }}>
                    © 2025 Restaurant POS | All Rights Reserved
                </Typography>
            </Box>
        </Box>
    );
}
