    import React from "react";
    import {
        Box,
        Card,
        CardContent,
        Typography,
        Table,
        TableHead,
        TableRow,
        TableCell,
        TableBody,
        TableContainer,
        useMediaQuery,
        useTheme,
    } from "@mui/material";
    import {
        LineChart,
        Line,
        XAxis,
        YAxis,
        CartesianGrid,
        Tooltip,
        ResponsiveContainer,
        PieChart,
        Pie,
        Cell,
    } from "recharts";

    const salesData = [
        { name: "Mon", sales: 400 },
        { name: "Tue", sales: 300 },
        { name: "Wed", sales: 500 },
        { name: "Thu", sales: 700 },
        { name: "Fri", sales: 600 },
        { name: "Sat", sales: 800 },
        { name: "Sun", sales: 650 },
    ];

    const categoryData = [
        { name: "Pizza", value: 400 },
        { name: "Burgers", value: 300 },
        { name: "Drinks", value: 200 },
        { name: "Desserts", value: 100 },
    ];

    export default function DashboardMain() {
        const theme = useTheme();
        const isDark = theme.palette.mode === "dark";
        const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
        const isTablet = useMediaQuery(theme.breakpoints.down("md"));

        const COLORS = isDark
            ? ["#FDBB2D", "#3BD17A", "#00C49F", "#FF7F27"]
            : ["#FF8C00", "#00897B", "#43A047", "#D84315"];

        const statsData = [
            { title: "Total Orders", value: "1,245" },
            { title: "Revenue", value: "$12,340" },
            { title: "Active Tables", value: "32" },
            { title: "Staff On Duty", value: "14" },
        ];

        const cardBackground = isDark
            ? "rgba(255,255,255,0.08)"
            : "rgba(0,0,0,0.04)";
        const borderColor = isDark
            ? "rgba(255,255,255,0.12)"
            : "rgba(0,0,0,0.1)";
        const textColor = isDark ? "#fff" : "#111";
        const accentColor = isDark ? "#fff" : "#111";

        return (
            <Box
                sx={{
                    width: "100%",
                    overflowX: "hidden",
                    p: { xs: 2, sm: 3 },
                    minHeight: "100vh",
                    background: isDark
                        ? "linear-gradient(145deg, #0f2027, #203a43, #2c5364)"
                        : "linear-gradient(145deg, #f9f9f9, #ececec)",
                    color: textColor,
                    boxSizing: "border-box",
                }}
            >
                {/* Header */}
                <Typography
                    variant="h5"
                    sx={{
                        fontWeight: 700,
                        mb: 3,
                        color: accentColor,
                        textAlign: { xs: "center", sm: "left" },
                    }}
                >
                    Dashboard Overview
                </Typography>

                {/* Stats Row */}
                <Box
                    sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "20px",
                        justifyContent: "space-between",
                        mb: 4,
                    }}
                >
                    {statsData.map((stat, index) => (
                        <Card
                            key={index}
                            sx={{
                                flex: "1 1 200px",
                                minWidth: "180px",
                                textAlign: "center",
                                borderRadius: 3,
                                background: cardBackground,
                                border: `1px solid ${borderColor}`,
                                boxShadow: isDark
                                    ? "0 0 15px rgba(0,0,0,0.5)"
                                    : "0 4px 10px rgba(0,0,0,0.1)",
                                transition: "0.3s",
                                "&:hover": {
                                    transform: "translateY(-5px)",
                                    boxShadow: isDark
                                        ? "0 0 20px rgba(255,255,255,0.15)"
                                        : "0 8px 16px rgba(0,0,0,0.2)",
                                },
                            }}
                        >
                            <CardContent>
                                <Typography
                                    variant="subtitle2"
                                    sx={{ fontWeight: 600, color: isDark ? "#ccc" : "#555" }}
                                >
                                    {stat.title}
                                </Typography>
                                <Typography
                                    variant="h4"
                                    sx={{ color: accentColor, fontWeight: 700 }}
                                >
                                    {stat.value}
                                </Typography>
                            </CardContent>
                        </Card>
                    ))}
                </Box>

                {/* Charts Row */}
                <Box
                    sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "20px",
                        justifyContent: "space-between",
                        mb: 4,
                    }}
                >
                    {/* Line Chart */}
                    <Card
                        sx={{
                            flex: "1 1 600px",
                            minWidth: "300px",
                            borderRadius: 3,
                            background: cardBackground,
                            border: `1px solid ${borderColor}`,
                            boxShadow: isDark
                                ? "0 0 15px rgba(0,0,0,0.5)"
                                : "0 4px 10px rgba(0,0,0,0.1)",
                        }}
                    >
                        <CardContent>
                            <Typography
                                variant="h6"
                                sx={{ color: accentColor, fontWeight: 600, mb: 2 }}
                            >
                                Sales Overview
                            </Typography>
                            <ResponsiveContainer
                                width="100%"
                                height={isMobile ? 250 : isTablet ? 300 : 350}
                            >
                                <LineChart data={salesData}>
                                    <CartesianGrid
                                        stroke={isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}
                                    />
                                    <XAxis dataKey="name" stroke={isDark ? "#ccc" : "#333"} />
                                    <YAxis stroke={isDark ? "#ccc" : "#333"} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: isDark ? "#13232c" : "#fff",
                                            border: `1px solid ${accentColor}`,
                                            color: textColor,
                                        }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="sales"
                                        stroke={accentColor}
                                        strokeWidth={3}
                                        dot={{ r: 4, fill: accentColor }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Pie Chart */}
                    <Card
                        sx={{
                            flex: "1 1 300px",
                            minWidth: "250px",
                            borderRadius: 3,
                            background: cardBackground,
                            border: `1px solid ${borderColor}`,
                            boxShadow: isDark
                                ? "0 0 15px rgba(0,0,0,0.5)"
                                : "0 4px 10px rgba(0,0,0,0.1)",
                        }}
                    >
                        <CardContent>
                            <Typography
                                variant="h6"
                                sx={{ color: accentColor, fontWeight: 600, mb: 2 }}
                            >
                                Top Categories
                            </Typography>
                            <ResponsiveContainer
                                width="100%"
                                height={isMobile ? 240 : isTablet ? 280 : 320}
                            >
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={isMobile ? 70 : isTablet ? 90 : 110}
                                        dataKey="value"
                                        label={(entry) => (!isMobile ? entry.name : "")}
                                    >
                                        {categoryData.map((entry, i) => (
                                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: isDark ? "#13232c" : "#fff",
                                            border: `1px solid ${accentColor}`,
                                            color: textColor,
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Box>

                {/* Orders Table */}
                <Card
                    sx={{
                        borderRadius: 3,
                        background: cardBackground,
                        border: `1px solid ${borderColor}`,
                        boxShadow: isDark
                            ? "0 0 15px rgba(0,0,0,0.5)"
                            : "0 4px 10px rgba(0,0,0,0.1)",
                    }}
                >
                    <CardContent sx={{ p: 0 }}>
                        <Typography
                            variant="h6"
                            sx={{
                                p: { xs: 2, sm: 3 },
                                color: accentColor,
                                fontWeight: 600,
                            }}
                        >
                            Recent Orders
                        </Typography>
                        <TableContainer>
                            <Table stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        {["Order ID", "Customer", "Amount", "Status"].map((col) => (
                                            <TableCell
                                                key={col}
                                                sx={{
                                                    color: accentColor,
                                                    fontWeight: 600,
                                                    borderBottom: `1px solid ${borderColor}`,
                                                    background: isDark
                                                        ? "rgba(255,255,255,0.05)"
                                                        : "rgba(0,0,0,0.05)",
                                                }}
                                            >
                                                {col}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {[
                                        {
                                            id: "#1001",
                                            name: "Ali Khan",
                                            amount: "$25",
                                            status: "Completed",
                                            color: "#3BD17A",
                                        },
                                        {
                                            id: "#1002",
                                            name: "Sarah Ahmed",
                                            amount: "$42",
                                            status: "Pending",
                                            color: "#FDBB2D",
                                        },
                                        {
                                            id: "#1003",
                                            name: "John Smith",
                                            amount: "$18",
                                            status: "Cancelled",
                                            color: "#FF5555",
                                        },
                                    ].map((row, i) => (
                                        <TableRow
                                            key={i}
                                            hover
                                            sx={{
                                                "&:hover": {
                                                    background: isDark
                                                        ? "rgba(255,255,255,0.1)"
                                                        : "rgba(0,0,0,0.05)",
                                                },
                                            }}
                                        >
                                            <TableCell sx={{ color: textColor }}>{row.id}</TableCell>
                                            <TableCell sx={{ color: textColor }}>{row.name}</TableCell>
                                            <TableCell sx={{ color: textColor }}>
                                                {row.amount}
                                            </TableCell>
                                            <TableCell sx={{ color: row.color, fontWeight: 600 }}>
                                                {row.status}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </CardContent>
                </Card>
            </Box>
        );
    }
