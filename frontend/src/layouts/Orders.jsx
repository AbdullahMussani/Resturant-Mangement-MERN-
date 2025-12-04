import React, { useEffect, useState } from "react";
import io from "socket.io-client";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Divider,
  useTheme,
} from "@mui/material";
import TableBarIcon from "@mui/icons-material/TableBar";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocalMallIcon from "@mui/icons-material/LocalMall";
import DeliveryDiningIcon from "@mui/icons-material/DeliveryDining";
import { getActiveOrders, setOrderStatus } from "../services/orders.service";

const socket = io("http://localhost:5000"); // same as your server

export default function Orders() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const pageBg = isDark
    ? "linear-gradient(145deg, #0f2027, #203a43, #2c5364)"
    : "linear-gradient(145deg, #f9f9f9, #ececec)";
  const cardBg = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)";
  const borderColor = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)";
  const shadow = isDark
    ? "0 0 15px rgba(0,0,0,0.5)"
    : "0 4px 10px rgba(0,0,0,0.1)";
  const hoverShadow = isDark
    ? "0 0 20px rgba(255,255,255,0.15)"
    : "0 8px 16px rgba(0,0,0,0.2)";
  const textColor = isDark ? "#fff" : "#111";
  const subText = isDark ? "#ccc" : "#555";
  const accent = isDark ? "#fff" : "#111";
  const dividerColor = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)";

  const [orders, setOrders] = useState([]);
  const [celebrate, setCelebrate] = useState(false);

  // Load existing active orders on mount
  useEffect(() => {
    (async () => {
      try {
        const list = await getActiveOrders();
        const transformed = list.map((o) => ({
          id: o._id || o.id,
          table: o.table,
          orderType: o.orderType,
          items: o.items?.map((i) => ({
            name: i.name,
            quantity: i.quantity || 1,
          })) || [],
          time: new Date(o.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          status: o.status,
        }));
        setOrders(transformed);
      } catch (e) {
        console.error("Failed to load orders:", e);
      }
    })();
  }, []);

  // Socket listeners: order created + status update
  useEffect(() => {
    const onCreated = (o) => {
      setOrders((prev) => [
        {
          id: o._id,
          table: o.table,
          orderType: o.orderType,
          items:
            (o.items || []).map((i) => ({
              name: i.name,
              quantity: i.quantity || 1,
            })) || [],
          time: new Date(o.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          status: o.status,
        },
        ...prev,
      ]);
    };

    const onStatus = ({ orderId, status }) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
    };

    socket.on("order:created", onCreated);
    socket.on("order:status", onStatus);

    return () => {
      socket.off("order:created", onCreated);
      socket.off("order:status", onStatus);
    };
  }, []);

  // Kitchen triggers backend (no local-only updates)
  const updateStatus = async (id, newStatus) => {
    try {
      await setOrderStatus(id, newStatus);
      setOrders((prev) => {
        const updated = prev.map((o) =>
          o.id === id ? { ...o, status: newStatus } : o
        );
        const allCompleted =
          updated.length > 0 &&
          updated.every((o) => o.status === "Completed");
        if (allCompleted && newStatus === "Completed") {
          setCelebrate(true);
          setTimeout(() => setCelebrate(false), 4000);
        }
        return updated;
      });
    } catch (e) {
      console.error("Failed to update status:", e);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Pending":
        return { chip: "#FDBB2D" };
      case "Preparing":
        return { chip: "#00C49F" };
      case "Completed":
        return { chip: "#3BD17A" };
      default:
        return { chip: subText };
    }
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
      }}
    >
      <Typography
        variant="h5"
        sx={{
          fontWeight: 700,
          mb: 3,
          color: accent,
          textAlign: { xs: "center", sm: "left" },
        }}
      >
        Kitchen Orders
      </Typography>

      {celebrate && (
        <Box
          sx={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 9999,
            background: isDark
              ? "linear-gradient(135deg, #13232c, #0b1820)"
              : "linear-gradient(135deg, #ffffff, #f5f5f5)",
            padding: { xs: "25px 40px", sm: "35px 60px" },
            borderRadius: 3,
            border: `1px solid ${borderColor}`,
            boxShadow: shadow,
          }}
        >
          <Typography
            variant="h4"
            sx={{ fontWeight: 800, textAlign: "center", mb: 1, color: accent }}
          >
            🎉 All Orders Completed 🎉
          </Typography>
          <Typography
            variant="h6"
            sx={{ textAlign: "center", opacity: 0.9, color: subText }}
          >
            Time for a chai break ☕
          </Typography>
        </Box>
      )}

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: "20px",
          justifyContent: "flex-start",
        }}
      >
        {orders.map((order) => {
          const { chip } = getStatusStyle(order.status);

          // 👇 Determine display title (Table or Order Type)
          const displayTitle =
            order.orderType === "Dining"
              ? `Table ${order.table}`
              : `${order.orderType} Order`;

          const orderIcon =
            order.orderType === "Dining"
              ? TableBarIcon
              : order.orderType === "Takeaway"
              ? LocalMallIcon
              : DeliveryDiningIcon;

          const IconComp = orderIcon;

          return (
            <Card
              key={order.id}
              sx={{
                flex: {
                  xs: "1 1 100%",
                  sm: "1 1 calc(50% - 10px)",
                  md: "1 1 calc(33.333% - 13.5px)",
                  lg: "1 1 calc(25% - 15px)",
                },
                minWidth: { xs: 280, sm: 300 },
                borderRadius: 3,
                background: cardBg,
                border: `1px solid ${borderColor}`,
                boxShadow: shadow,
                transition: "0.3s",
                "&:hover": {
                  transform: "translateY(-5px)",
                  boxShadow: hoverShadow,
                },
              }}
            >
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{ color: chip, fontWeight: 700 }}
                  >
                    {displayTitle}
                  </Typography>
                  <Chip
                    label={order.status}
                    sx={{
                      backgroundColor: chip,
                      color: "#000",
                      fontWeight: 600,
                    }}
                  />
                </Box>

                <Divider sx={{ mb: 1, borderColor: dividerColor }} />

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    mb: 1.5,
                  }}
                >
                  <IconComp sx={{ color: accent }} />
                  <Typography sx={{ color: subText }}>
                    <strong>{displayTitle}</strong>
                  </Typography>
                  <AccessTimeIcon sx={{ ml: "auto", color: "#3BD17A" }} />
                  <Typography
                    sx={{ color: subText, fontSize: "0.9rem" }}
                  >
                    {order.time}
                  </Typography>
                </Box>

                {/* 🧾 Show items with quantity */}
                <Box sx={{ mb: 1 }}>
                  {order.items.map((item, i) => (
                    <Typography
                      key={i}
                      sx={{ color: textColor, fontSize: "0.95rem" }}
                    >
                      • {item.name} x {item.quantity}
                    </Typography>
                  ))}
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 1,
                    mt: 2,
                  }}
                >
                  <Button
                    variant="outlined"
                    onClick={() => updateStatus(order.id, "Preparing")}
                    disabled={
                      order.status === "Preparing" || order.status === "Completed"
                    }
                    sx={{
                      flex: 1,
                      borderColor: "#00C49F",
                      color: isDark ? "#00C49F" : "#111",
                      fontWeight: 600,
                      "&:hover": {
                        backgroundColor: "#00C49F",
                        color: "#000",
                        borderColor: "#00C49F",
                      },
                    }}
                  >
                    Preparing
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => updateStatus(order.id, "Completed")}
                    disabled={order.status === "Completed"}
                    sx={{
                      flex: 1,
                      borderColor: "#3BD17A",
                      color: isDark ? "#3BD17A" : "#111",
                      fontWeight: 600,
                      "&:hover": {
                        backgroundColor: "#3BD17A",
                        color: "#000",
                        borderColor: "#3BD17A",
                      },
                    }}
                  >
                    Completed
                  </Button>
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      {orders.length === 0 && (
        <Typography
          align="center"
          sx={{ mt: 5, color: subText, fontStyle: "italic" }}
        >
          No orders yet. Waiting for new kitchen requests...
        </Typography>
      )}
    </Box>
  );
}
