import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Button,
    Chip,
    Divider,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Alert,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import { getTables, addTable, updateTable, deleteTable } from "../services/table.service";

export default function Tables() {
    const [tables, setTables] = useState([]);
    const [open, setOpen] = useState(false);
    const [selectedTable, setSelectedTable] = useState({ tableNumber: "", numberOfPersons: "", status: "Available" });
    const [error, setError] = useState("");

    // === Fetch tables from backend
    useEffect(() => {
        fetchTables();
    }, []);

    const fetchTables = async () => {
        try {
            const response = await getTables();
            setTables(response.data.data || []);
        } catch (err) {
            console.error("Failed to fetch tables", err);
            setError("Failed to load tables.");
        }
    };

    // === Add Table
    const handleAddTable = async () => {
        if (!selectedTable.tableNumber || !selectedTable.numberOfPersons) {
            alert("Please fill all fields.");
            return;
        }
        try {
            const response = await addTable(selectedTable);
            setTables((prev) => [...prev, response.data.data]); // <-- use data from backend
            setOpen(false);
            setSelectedTable({ tableNumber: "", numberOfPersons: "", status: "Available" });
        } catch (e) {
            console.error("Failed to add table", e);
            alert(e.response?.data?.message || "Failed to add table");
        }
    };


    // === Toggle Status
    const handleToggleStatus = async (table) => {
        try {
            const newStatus = table.status === "Available" ? "Reserved" : "Available";
            const response = await updateTable(table._id, { status: newStatus });
            if (response.data.success) {
                setTables((prev) =>
                    prev.map((t) => (t._id === table._id ? { ...t, status: response.data.data.status } : t))
                );
            }
        } catch (err) {
            console.error("Failed to update status", err);
            setError("Failed to update table status.");
        }
    };

    // === Delete Table
    const handleDeleteTable = async (id) => {
        if (!window.confirm("Are you sure you want to delete this table?")) return;
        try {
            const response = await deleteTable(id);
            if (response.data.success) {
                setTables((prev) => prev.filter((table) => table._id !== id));
            }
        } catch (err) {
            console.error("Failed to delete table", err);
            setError("Failed to delete table.");
        }
    };

    const handleDialogChange = (e) => {
        const { name, value } = e.target;
        setSelectedTable((prev) => ({ ...prev, [name]: value }));
    };

    return (
        <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
                Table Management
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Card>
                <CardContent>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                        <Typography variant="h6">Current Tables</Typography>
                        <Button variant="outlined" startIcon={<AddCircleOutlineIcon />} onClick={() => setOpen(true)}>
                            Add Table
                        </Button>
                    </Box>

                    <Divider />

                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Table No.</TableCell>
                                <TableCell>Persons</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {tables.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} align="center">No tables available</TableCell>
                                </TableRow>
                            ) : (
                                tables.map((table) => (
                                    <TableRow key={table._id}>
                                        <TableCell>{table.tableNumber}</TableCell>
                                        <TableCell>{table.numberOfPersons}</TableCell>
                                        <TableCell>
                                            <Chip label={table.status} color={table.status === "Reserved" ? "error" : "primary"} />
                                        </TableCell>
                                        <TableCell>
                                            <Button variant="outlined" sx={{ mr: 1 }} onClick={() => handleToggleStatus(table)}>
                                                Update Status
                                            </Button>
                                            <Button variant="outlined" color="error" onClick={() => handleDeleteTable(table._id)}>
                                                Delete
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Add Table Dialog */}
            <Dialog open={open} onClose={() => setOpen(false)}>
                <DialogTitle>Add New Table</DialogTitle>
                <DialogContent>
                    <TextField
                        label="Table Number"
                        fullWidth
                        margin="dense"
                        name="tableNumber"
                        value={selectedTable.tableNumber}
                        onChange={handleDialogChange}
                    />
                    <TextField
                        label="Number of Persons"
                        fullWidth
                        margin="dense"
                        type="number"
                        name="numberOfPersons"
                        value={selectedTable.numberOfPersons}
                        onChange={handleDialogChange}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddTable}>Add Table</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
