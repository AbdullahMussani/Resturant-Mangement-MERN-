const express = require("express");
const {
  addStock,
  getStocks,
  updateStock,
  deleteStock,
} = require("../controllers/stockController");

const router = express.Router();

router.post("/", addStock);              // Add new stock
router.get("/", getStocks);               // Get all stocks
router.patch("/:id", updateStock);       // Update stock quantity
router.delete("/:id", deleteStock);      // Delete stock

module.exports = router;
