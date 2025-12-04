const Stock = require("../models/Stock");

// Add Stock
exports.addStock = async (req, res) => {
  try {
    const { name, category, quantity, minRequired } = req.body;

    if (!name || !category || !quantity || !minRequired) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }

    const newStock = new Stock({ name, category, quantity, minRequired });
    await newStock.save();

    res.json({ success: true, stock: newStock });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Stocks
exports.getStocks = async (req, res) => {
  try {
    const stocks = await Stock.find();
    res.json({ success: true, data: stocks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Stock
exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, minRequired } = req.body;

    const stock = await Stock.findById(id);
    if (!stock) return res.status(404).json({ success: false, message: "Stock not found." });

    stock.quantity = quantity || stock.quantity;
    stock.minRequired = minRequired || stock.minRequired;
    stock.lastUpdated = Date.now();

    await stock.save();
    res.json({ success: true, stock });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Stock (Alternative with deleteOne)
exports.deleteStock = async (req, res) => {
  try {
    const { id } = req.params;
    const stock = await Stock.findById(id);

    if (!stock) {
      return res.status(404).json({ success: false, message: "Stock not found." });
    }

    // Use deleteOne instead of remove
    await Stock.deleteOne({ _id: id });
    res.json({ success: true, message: "Stock deleted successfully." });
  } catch (error) {
    console.error("Error deleting stock:", error); // Log the error
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};


