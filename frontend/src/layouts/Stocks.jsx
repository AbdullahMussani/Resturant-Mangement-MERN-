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
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import { getStocks, addStock, updateStock, deleteStock } from "../services/stocks.service";

export default function Stocks() {
  const [stocks, setStocks] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState({
    _id: "",
    name: "",
    category: "",
    quantity: "",
    minRequired: "",
  });

  // Load stocks from backend
  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const response = await getStocks();
        setStocks(response.data.data); // Assuming response.data.data contains the stock data
      } catch (e) {
        console.error("Failed to fetch stocks", e);
      }
    };
    fetchStocks();
  }, []);

  // Handle Add Stock
  const handleAddStock = async () => {
    if (!selectedStock.name || !selectedStock.category || !selectedStock.quantity || !selectedStock.minRequired) {
      alert("Please fill all fields.");
      return;
    }

    try {
      const newStock = {
        name: selectedStock.name,
        category: selectedStock.category,
        quantity: parseInt(selectedStock.quantity, 10),
        minRequired: parseInt(selectedStock.minRequired, 10),
      };
      const response = await addStock(newStock);
      setStocks((prev) => [...prev, response.data.stock]); // Add new stock to the table
      setOpen(false); // Close the dialog
    } catch (e) {
      console.error("Failed to add stock", e);
    }
  };

  // Open modal for updating stock
  const handleOpenUpdateModal = (stock) => {
    setSelectedStock(stock);
    setOpen(true); // Open the modal
  };

  // Handle Update Stock
  const handleUpdateStock = async () => {
    if (!selectedStock.name || !selectedStock.category || !selectedStock.quantity || !selectedStock.minRequired) {
      alert("Please fill all fields.");
      return;
    }

    try {
      const updatedStock = {
        name: selectedStock.name,
        category: selectedStock.category,
        quantity: parseInt(selectedStock.quantity, 10),
        minRequired: parseInt(selectedStock.minRequired, 10),
      };
      const response = await updateStock(selectedStock._id, updatedStock);
      setStocks((prev) =>
        prev.map((stock) =>
          stock._id === selectedStock._id ? response.data.stock : stock
        )
      );
      setOpen(false); // Close the modal
    } catch (e) {
      console.error("Failed to update stock", e);
    }
  };

  // Handle Delete Stock
  const handleDeleteStock = async (id) => {
    console.log("Deleting stock with ID:", id); // Log the ID to verify it's valid
    try {
      const response = await deleteStock(id);
      console.log("Stock deleted successfully:", response);
      setStocks((prev) => prev.filter((stock) => stock._id !== id));
    } catch (e) {
      console.error("Failed to delete stock", e);
      alert("Failed to delete stock, please try again.");
    }
  };


  const handleDialogChange = (e) => {
    const { name, value } = e.target;
    setSelectedStock((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <Box sx={{ width: "100%", p: { xs: 2, sm: 3 }, minHeight: "100vh" }}>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
        Stock Management
      </Typography>

      <Card>
        <CardContent>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
            <Typography variant="h6">Current Inventory</Typography>
            <Button
              variant="outlined"
              startIcon={<AddCircleOutlineIcon />}
              onClick={() => setOpen(true)}
            >
              Add Stock
            </Button>
          </Box>

          <Divider />

          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Item</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {stocks.map((stock) => (
                <TableRow key={stock._id}>
                  <TableCell>{stock.name}</TableCell>
                  <TableCell>{stock.category}</TableCell>
                  <TableCell>{stock.quantity}</TableCell>
                  <TableCell>
                    <Chip label={stock.quantity <= stock.minRequired ? "Low" : "In Stock"} color="primary" />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      onClick={() => handleOpenUpdateModal(stock)}
                    >
                      Update
                    </Button>
                    <Button variant="outlined" color="error" onClick={() => handleDeleteStock(stock._id)}>
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add or Update Stock Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>{selectedStock._id ? "Update Stock" : "Add New Stock"}</DialogTitle>
        <DialogContent>
          <TextField
            label="Item Name"
            fullWidth
            margin="dense"
            name="name"
            value={selectedStock.name}
            onChange={handleDialogChange}
          />
          <TextField
            label="Category"
            fullWidth
            margin="dense"
            name="category"
            value={selectedStock.category}
            onChange={handleDialogChange}
          />
          <TextField
            label="Quantity"
            type="number"
            fullWidth
            margin="dense"
            name="quantity"
            value={selectedStock.quantity}
            onChange={handleDialogChange}
          />
          <TextField
            label="Min Required"
            type="number"
            fullWidth
            margin="dense"
            name="minRequired"
            value={selectedStock.minRequired}
            onChange={handleDialogChange}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} color="primary">
            Cancel
          </Button>
          <Button
            onClick={selectedStock._id ? handleUpdateStock : handleAddStock}
            color="primary"
          >
            {selectedStock._id ? "Update Stock" : "Add Stock"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
