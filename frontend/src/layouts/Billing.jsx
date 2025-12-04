import React, { useEffect, useState } from "react";
import io from "socket.io-client";
import {
    Box,
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Button,
    Card,
    CardContent,
    Divider,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    TextField,
    IconButton,
    Snackbar,
    Alert,
    RadioGroup,
    FormControlLabel,
    Radio,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/RemoveCircleOutline";
import { useTheme } from "@mui/material/styles";
import { fetchMenuData, saveBill } from "../services/billing.service";
import axios from "axios";

const socket = io("http://localhost:5000");

export default function Billing() {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const pageBg = isDark
        ? "linear-gradient(145deg,#0f2027,#203a43,#2c5364)"
        : "linear-gradient(145deg,#f9f9f9,#ececec)";
    const cardBg = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)";
    const borderColor = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)";
    const shadow = isDark
        ? "0 0 15px rgba(0,0,0,0.5)"
        : "0 4px 10px rgba(0,0,0,0.1)";
    const textColor = isDark ? "#fff" : "#111";
    const subText = isDark ? "#ccc" : "#555";

    const [menu, setMenu] = useState({});
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [tables, setTables] = useState([]);
    const [loadingTables, setLoadingTables] = useState(true);
    const [table, setTable] = useState("");
    const [waiter, setWaiter] = useState("");
    const [orderType, setOrderType] = useState("Dining");
    const [selectedItems, setSelectedItems] = useState([]);
    const [discount, setDiscount] = useState(0);
    const [notif, setNotif] = useState({ open: false, text: "", severity: "info" });

    const waiters = ["Ali", "Sarah", "Ahmed", "Fatima"];
    const extras = ["Red Sauce", "Cheese", "Mushrooms", "Extra Sauce", "Olives"];

    // === Fetch Menu ===
    useEffect(() => {
        const loadMenu = async () => {
            try {
                setLoading(true);
                const data = await fetchMenuData();
                setMenu(data);
            } catch (e) {
                setNotif({
                    open: true,
                    text: e?.response?.data?.message || e.message || "Failed to load menu",
                    severity: "error",
                });
            } finally {
                setLoading(false);
            }
        };
        loadMenu();
    }, []);

    // === Fetch Tables ===
    useEffect(() => {
        const fetchTables = async () => {
            try {
                setLoadingTables(true);
                const res = await axios.get("http://localhost:5000/api/tables");
                if (res.data.success) {
                    const available = res.data.data.filter((t) => t.status === "Available");
                    setTables(available);
                    if (available.length === 0) {
                        setNotif({
                            open: true,
                            text: "No available tables found. Please add tables first.",
                            severity: "warning",
                        });
                    }
                }
            } catch (err) {
                setNotif({
                    open: true,
                    text: "Failed to load tables.",
                    severity: "error",
                });
            } finally {
                setLoadingTables(false);
            }
        };
        fetchTables();
    }, []);

    // === Real-time events ===
    useEffect(() => {
        const onCreated = (o) => {
            setNotif({
                open: true,
                text: `🧾 New order created #${o._id} (Table ${o.table || "N/A"})`,
                severity: "info",
            });
        };

        const onStatus = ({ orderId, status }) => {
            setNotif({
                open: true,
                text: `🍽️ Order ${orderId} is now ${status}!`,
                severity:
                    status === "Completed"
                        ? "success"
                        : status === "Preparing"
                            ? "warning"
                            : "info",
            });
        };

        socket.on("order:created", onCreated);
        socket.on("order:status", onStatus);
        return () => {
            socket.off("order:created", onCreated);
            socket.off("order:status", onStatus);
        };
    }, []);

    // === Add Item (Merge Extras Only, No Quantity Change) ===
    const handleAddItem = (category, item, extra = "") => {
        setSelectedItems((prev) => {
            const updated = [...prev];
            const baseName = item.name;

            const existingIndex = updated.findIndex((i) => i.name.startsWith(baseName));

            if (existingIndex !== -1) {
                if (extra) {
                    const currentName = updated[existingIndex].name;
                    if (!currentName.includes(extra)) {
                        updated[existingIndex].name = `${currentName} + ${extra}`;
                    }
                }
                return updated; // don't change quantity
            }

            return [
                ...updated,
                {
                    category,
                    name: extra ? `${item.name} + ${extra}` : item.name,
                    price: item.price,
                    quantity: 1,
                },
            ];
        });
    };

    // === Remove Item ===
    const handleRemoveItem = (index) => {
        setSelectedItems((prev) => prev.filter((_, i) => i !== index));
    };

    // === Calculations ===
    const subtotal = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const tax = subtotal * 0.1;
    const discountAmount = subtotal * (discount / 100);
    const total = subtotal - discountAmount + tax;

    // === Confirm Bill ===
    const handleConfirmBill = async () => {
        if (orderType === "Dining" && (!table || !waiter)) {
            setNotif({
                open: true,
                text: "Please select table and waiter for dining orders.",
                severity: "warning",
            });
            return;
        }
        if (selectedItems.length === 0) {
            setNotif({
                open: true,
                text: "Please add at least one item.",
                severity: "warning",
            });
            return;
        }

        try {
            setSaving(true);
            const billData = {
                orderType,
                table: orderType === "Dining" ? table : null,
                waiter: orderType === "Dining" ? waiter : null,
                items: selectedItems,
                subtotal,
                discount,
                tax,
                total,
            };

            await saveBill(billData);

            // Print
            const html = `
        <div id="print-section">
          <h2 style="text-align:center;color:#FDBB2D;">DOMINANT RESTAURANT</h2>
          <h3 style="text-align:center;color:#3BD17A;">Customer Bill</h3>
          <p><b>Order Type:</b> ${orderType}</p>
          ${table ? `<p><b>Table:</b> ${table}</p>` : ""}
          ${waiter ? `<p><b>Waiter:</b> ${waiter}</p>` : ""}
          <hr />
          ${selectedItems
                    .map(
                        (i) => `
            <div style='display:flex;justify-content:space-between;margin:5px 0;'>
              <span>${i.name} x ${i.quantity}</span><span>$${(
                                i.price * i.quantity
                            ).toFixed(2)}</span>
            </div>`
                    )
                    .join("")}
          <hr />
          <p>Subtotal: $${subtotal.toFixed(2)}</p>
          <p>Discount: ${discount}% (-$${discountAmount.toFixed(2)})</p>
          <p>Tax (10%): $${tax.toFixed(2)}</p>
          <p style='font-size:18px;'><b>Total: $${total.toFixed(2)}</b></p>
          <hr />
          <p style='text-align:center;'>Thank you for your order!</p>
        </div>`;
            const win = window.open("", "", "width=400,height=600");
            if (win) {
                win.document.write(`
          <html><head><title>Customer Bill</title></head><body>${html}</body></html>
        `);
                win.document.close();
                win.print();
                win.close();
            }

            setTable("");
            setWaiter("");
            setSelectedItems([]);
            setDiscount(0);
            setOrderType("Dining");
            setNotif({
                open: true,
                text: `✅ Bill Saved & Printed Successfully`,
                severity: "success",
            });
        } catch (err) {
            setNotif({
                open: true,
                text: err?.response?.data?.message || "Failed to save bill",
                severity: "error",
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box sx={{ p: 3, minHeight: "100vh", background: pageBg, color: textColor }}>
            <Snackbar
                open={notif.open}
                autoHideDuration={5000}
                onClose={() => setNotif({ ...notif, open: false })}
                anchorOrigin={{ vertical: "top", horizontal: "center" }}
            >
                <Alert severity={notif.severity} variant="filled">
                    {notif.text}
                </Alert>
            </Snackbar>

            <Typography variant="h5" fontWeight={700} mb={3}>
                Cashier Billing 💵
            </Typography>

            {/* Fixed Layout */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 3,
                    flexWrap: { xs: "wrap", md: "nowrap" },
                }}
            >
                {/* LEFT SECTION */}
                <Box
                    sx={{
                        flex: { xs: "1 1 100%", md: "1 1 50%" },
                        minWidth: { md: "48%" },
                    }}
                >
                    <Card
                        sx={{
                            background: cardBg,
                            border: `1px solid ${borderColor}`,
                            boxShadow: shadow,
                        }}
                    >
                        <CardContent>
                            <Typography variant="h6" fontWeight={600} mb={2}>
                                Order Details
                            </Typography>

                            {/* Order Type */}
                            <Typography sx={{ mb: 1, fontWeight: 600 }}>Order Type:</Typography>
                            <RadioGroup
                                row
                                value={orderType}
                                onChange={(e) => {
                                    setOrderType(e.target.value);
                                    if (e.target.value !== "Dining") {
                                        setTable("");
                                        setWaiter("");
                                    }
                                }}
                                sx={{ mb: 2 }}
                            >
                                <FormControlLabel value="Dining" control={<Radio />} label="Dining" />
                                <FormControlLabel value="Takeaway" control={<Radio />} label="Takeaway" />
                                <FormControlLabel value="Delivery" control={<Radio />} label="Delivery" />
                            </RadioGroup>

                            {/* Table */}
                            <FormControl fullWidth sx={{ mb: 2 }} disabled={orderType !== "Dining"}>
                                <InputLabel>Table *</InputLabel>
                                <Select value={table} onChange={(e) => setTable(e.target.value)} label="Table">
                                    {loadingTables ? (
                                        <MenuItem disabled>Loading tables...</MenuItem>
                                    ) : tables.length === 0 ? (
                                        <MenuItem disabled>No available tables</MenuItem>
                                    ) : (
                                        tables.map((t) => (
                                            <MenuItem key={t._id} value={t.tableNumber}>
                                                Table {t.tableNumber} ({t.numberOfPersons} persons)
                                            </MenuItem>
                                        ))
                                    )}
                                </Select>
                            </FormControl>

                            {/* Waiter */}
                            <FormControl fullWidth sx={{ mb: 2 }} disabled={orderType !== "Dining"}>
                                <InputLabel>Waiter *</InputLabel>
                                <Select
                                    value={waiter}
                                    onChange={(e) => setWaiter(e.target.value)}
                                    label="Waiter"
                                >
                                    {waiters.map((w) => (
                                        <MenuItem key={w} value={w}>
                                            {w}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <Divider sx={{ my: 3 }} />

                            {/* Menu Items */}
                            <Typography variant="h6" fontWeight={600} mb={2}>
                                Menu Items
                            </Typography>

                            {loading ? (
                                <Typography>Loading menu...</Typography>
                            ) : (
                                Object.keys(menu).map((category) => (
                                    <Box key={category} sx={{ mb: 3 }}>
                                        <Typography
                                            variant="subtitle1"
                                            sx={{
                                                fontWeight: 700,
                                                mb: 1,
                                                color: isDark ? "#FDBB2D" : "#ff6b35",
                                            }}
                                        >
                                            {category}
                                        </Typography>
                                        {menu[category].map((item) => (
                                            <Box
                                                key={item.name}
                                                sx={{
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                    mb: 1.5,
                                                    p: 1,
                                                    borderRadius: 1,
                                                    bgcolor: isDark
                                                        ? "rgba(255,255,255,0.03)"
                                                        : "rgba(0,0,0,0.02)",
                                                }}
                                            >
                                                <Box>
                                                    <Typography fontWeight={500}>{item.name}</Typography>
                                                    <Typography variant="body2" color={subText}>
                                                        ${item.price.toFixed(2)}
                                                    </Typography>
                                                </Box>
                                                <Box sx={{ display: "flex", gap: 1 }}>
                                                    <Button
                                                        size="small"
                                                        variant="contained"
                                                        onClick={() => handleAddItem(category, item)}
                                                        sx={{
                                                            bgcolor: "#FDBB2D",
                                                            color: "#000",
                                                            fontWeight: 600,
                                                            "&:hover": { bgcolor: "#f8c948" },
                                                        }}
                                                    >
                                                        Add
                                                    </Button>
                                                    <Select
                                                        displayEmpty
                                                        size="small"
                                                        onChange={(e) => {
                                                            if (e.target.value)
                                                                handleAddItem(category, item, e.target.value);
                                                        }}
                                                        sx={{ minWidth: 120 }}
                                                        value=""
                                                    >
                                                        <MenuItem disabled value="">
                                                            + Extras
                                                        </MenuItem>
                                                        {extras.map((ex) => (
                                                            <MenuItem key={ex} value={ex}>
                                                                {ex}
                                                            </MenuItem>
                                                        ))}
                                                    </Select>
                                                </Box>
                                            </Box>
                                        ))}
                                    </Box>
                                ))
                            )}
                        </CardContent>
                    </Card>
                </Box>

                {/* RIGHT SECTION */}
                <Box
                    sx={{
                        flex: { xs: "1 1 100%", md: "1 1 50%" },
                        minWidth: { md: "48%" },
                    }}
                >
                    <Card
                        sx={{
                            background: cardBg,
                            border: `1px solid ${borderColor}`,
                            boxShadow: shadow,
                        }}
                    >
                        <CardContent sx={{ maxHeight: "70vh", overflowY: "auto" }}>
                            <Typography variant="h6" fontWeight={600} mb={2}>
                                Order Summary
                            </Typography>

                            {selectedItems.length === 0 ? (
                                <Box sx={{ textAlign: "center", py: 5 }}>
                                    <Typography color={subText}>No items added yet...</Typography>
                                    <Typography variant="body2" color={subText} sx={{ mt: 1 }}>
                                        Select items from the menu to start
                                    </Typography>
                                </Box>
                            ) : (
                                <>
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 700 }}>Item</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 700 }}>
                                                    Price
                                                </TableCell>
                                                <TableCell align="center" sx={{ fontWeight: 700 }}>
                                                    Qty
                                                </TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 700 }}>
                                                    Total
                                                </TableCell>
                                                <TableCell />
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {selectedItems.map((i, idx) => (
                                                <TableRow key={idx}>
                                                    <TableCell>{i.name}</TableCell>
                                                    <TableCell align="right">${i.price.toFixed(2)}</TableCell>
                                                    <TableCell align="center">
                                                        <TextField
                                                            size="small"
                                                            type="number"
                                                            value={i.quantity}
                                                            onChange={(e) => {
                                                                const qty = Math.max(1, Number(e.target.value));
                                                                const items = [...selectedItems];
                                                                items[idx].quantity = qty;
                                                                setSelectedItems(items);
                                                            }}
                                                            sx={{ width: 70 }}
                                                            inputProps={{ min: 1 }}
                                                        />
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        ${(i.price * i.quantity).toFixed(2)}
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <IconButton
                                                            color="error"
                                                            onClick={() => handleRemoveItem(idx)}
                                                            size="small"
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>

                                    <Divider sx={{ my: 2 }} />

                                    {/* Totals */}
                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            mb: 1,
                                        }}
                                    >
                                        <Typography>Subtotal:</Typography>
                                        <Typography fontWeight={600}>
                                            ${subtotal.toFixed(2)}
                                        </Typography>
                                    </Box>

                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            mb: 1,
                                        }}
                                    >
                                        <Typography>Discount (%):</Typography>
                                        <TextField
                                            type="number"
                                            value={discount}
                                            onChange={(e) =>
                                                setDiscount(
                                                    Math.max(0, Math.min(100, Number(e.target.value)))
                                                )
                                            }
                                            size="small"
                                            sx={{ width: 100 }}
                                            inputProps={{ min: 0, max: 100 }}
                                        />
                                    </Box>

                                    {discount > 0 && (
                                        <Box
                                            sx={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                mb: 1,
                                            }}
                                        >
                                            <Typography color="success.main">Discount Amount:</Typography>
                                            <Typography color="success.main" fontWeight={600}>
                                                -${discountAmount.toFixed(2)}
                                            </Typography>
                                        </Box>
                                    )}

                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            mb: 1,
                                        }}
                                    >
                                        <Typography>Tax (10%):</Typography>
                                        <Typography fontWeight={600}>${tax.toFixed(2)}</Typography>
                                    </Box>

                                    <Divider sx={{ my: 2 }} />

                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            mb: 3,
                                        }}
                                    >
                                        <Typography variant="h6" fontWeight={700}>
                                            Total:
                                        </Typography>
                                        <Typography variant="h6" fontWeight={700} color="#FDBB2D">
                                            ${total.toFixed(2)}
                                        </Typography>
                                    </Box>

                                    <Button
                                        fullWidth
                                        variant="contained"
                                        size="large"
                                        sx={{
                                            bgcolor: "#FDBB2D",
                                            color: "#000",
                                            fontWeight: 800,
                                            fontSize: "1.1rem",
                                            py: 1.5,
                                            "&:hover": { bgcolor: "#f8c948" },
                                            "&:disabled": { bgcolor: "#ccc" },
                                        }}
                                        onClick={handleConfirmBill}
                                        disabled={saving}
                                    >
                                        {saving ? "PROCESSING..." : "CONFIRM & PRINT BILL"}
                                    </Button>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </Box>
            </Box>
        </Box>
    );
}
