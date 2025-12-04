import { useState } from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";
import {
    AppBar,
    Toolbar,
    Typography,
    Drawer,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    CssBaseline,
    Box,
    IconButton,
    Divider,
    Avatar,
    useTheme,
    Tooltip,
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import PointOfSaleIcon from "@mui/icons-material/PointOfSale";
import RequestQuoteIcon from "@mui/icons-material/RequestQuote";
import WarehouseIcon from "@mui/icons-material/Warehouse";
import AssessmentIcon from "@mui/icons-material/Assessment";
import LogoutIcon from "@mui/icons-material/Logout";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import TableBarIcon from '@mui/icons-material/TableBar';
import GroupAddIcon from '@mui/icons-material/GroupAdd';

import { getUser, logout } from "../utils/api";

const drawerWidth = 240;

export default function DashboardLayout() {
    const theme = useTheme();
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();
    const user = getUser();

    const isDark = theme.palette.mode === "dark";

    const handleDrawerToggle = () => setMobileOpen((s) => !s);
    const handleLogout = () => {
        logout();
        navigate("/");
    };

    // Tell App to switch theme (no reload)
    const toggleTheme = () => {
        const next = isDark ? "light" : "dark";
        localStorage.setItem("themeMode", next);
        window.dispatchEvent(new CustomEvent("themeModeChange", { detail: next }));
    };

    const navItems = [
        { text: "Dashboard", icon: <DashboardIcon />, link: "/dashboard" },
        { text: "RoleMangement", icon: <GroupAddIcon />, link: "/rolemangemnet" },
        { text: "Orders", icon: <PointOfSaleIcon />, link: "/orders" },
        { text: "Menu", icon: <RestaurantMenuIcon />, link: "/menu" },
        { text: "Billing", icon: <RequestQuoteIcon />, link: "/bills" },
        { text: "Stocks", icon: <WarehouseIcon />, link: "/stocks" },
        { text: "Tables", icon: <TableBarIcon />, link: "/tables" },
        { text: "Reports", icon: <AssessmentIcon />, link: "/reports" },
    ];

    const drawer = (
        <Box
            sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                bgcolor: "background.paper",
                color: "text.primary",
                p: 1,
            }}
        >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, p: 2 }}>
                <RestaurantMenuIcon sx={{ color: "primary.main" }} />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Restaurant POS
                </Typography>
            </Box>

            <Divider sx={{ my: 1 }} />

            <List sx={{ flexGrow: 1 }}>
                {navItems.map((item) => (
                    <ListItem
                        key={item.text}
                        button
                        component={Link}
                        to={item.link}
                        sx={{
                            borderRadius: 1,
                            mx: 1,
                            my: 0.5,
                            "&:hover": { bgcolor: "action.hover" },
                        }}
                    >
                        <ListItemIcon sx={{ color: "text.secondary", minWidth: 40 }}>
                            {item.icon}
                        </ListItemIcon>
                        <ListItemText
                            primary={item.text}
                            primaryTypographyProps={{ fontWeight: 600 }}
                        />
                    </ListItem>
                ))}
            </List>

            <Divider />

            <ListItem
                button
                onClick={handleLogout}
                sx={{ mt: 1, mx: 1, borderRadius: 1, "&:hover": { bgcolor: "action.hover" } }}
            >
                <ListItemIcon sx={{ color: "error.main", minWidth: 40 }}>
                    <LogoutIcon />
                </ListItemIcon>
                <ListItemText primary="Logout" primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItem>
        </Box>
    );

    return (
        <Box sx={{ display: "flex", width: "100%" }}>
            <CssBaseline />

            {/* AppBar */}
            <AppBar
                position="fixed"
                sx={{
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    ml: { sm: `${drawerWidth}px` },
                    bgcolor: "background.paper",
                    color: "text.primary",
                    boxShadow: 1,
                    borderBottom: 1,
                    borderColor: "divider",
                }}
            >
                <Toolbar sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <IconButton
                            color="inherit"
                            edge="start"
                            onClick={handleDrawerToggle}
                            sx={{ display: { sm: "none" } }}
                        >
                            <MenuIcon />
                        </IconButton>

                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            Dashboard
                        </Typography>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        {/* Theme Toggle (icon button only) */}
                        <Tooltip title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
                            <IconButton onClick={toggleTheme} color="inherit" size="small">
                                {isDark ? <Brightness7Icon /> : <Brightness4Icon />}
                            </IconButton>
                        </Tooltip>

                        {/* User */}
                        {user && (
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {user.name}
                                </Typography>
                                <Avatar
                                    sx={{
                                        width: 36,
                                        height: 36,
                                        bgcolor: "primary.main",
                                        color: "primary.contrastText",
                                        fontWeight: 700,
                                    }}
                                >
                                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                                </Avatar>
                            </Box>
                        )}
                    </Box>
                </Toolbar>
            </AppBar>

            {/* Drawer Nav */}
            <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
                {/* Mobile */}
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{ keepMounted: true }}
                    sx={{
                        display: { xs: "block", sm: "none" },
                        "& .MuiDrawer-paper": { width: drawerWidth },
                    }}
                >
                    {drawer}
                </Drawer>

                {/* Desktop */}
                <Drawer
                    variant="permanent"
                    open
                    sx={{
                        display: { xs: "none", sm: "block" },
                        "& .MuiDrawer-paper": { width: drawerWidth, top: 0 },
                    }}
                >
                    {drawer}
                </Drawer>
            </Box>

            {/* Main content */}
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    width: { xs: "100%", sm: `calc(100% - ${drawerWidth}px)` },
                    bgcolor: "background.default",
                    color: "text.primary",
                    minHeight: "100vh",
                    p: { xs: 2, sm: 3 },
                    boxSizing: "border-box",
                    overflowX: "hidden",
                }}
            >
                {/* offset under AppBar */}
                <Toolbar />
                <Outlet />
            </Box>
        </Box>
    );
}
