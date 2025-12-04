const Table = require("../models/tableModel");

// Get all tables
exports.getAllTables = async (req, res) => {
  try {
    const tables = await Table.find();
    res.status(200).json({ success: true, data: tables });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to fetch tables", error: err.message });
  }
};

// Get table by ID
exports.getTableById = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) return res.status(404).json({ success: false, message: "Table not found" });
    res.status(200).json({ success: true, data: table });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to fetch table", error: err.message });
  }
};

exports.createTable = async (req, res) => {
  try {
    let { tableNumber, numberOfPersons, status } = req.body;

    // YEH LOGS ADD KARO
    console.log("Raw body data:", req.body);
    console.log("Before conversion - tableNumber:", tableNumber, "Type:", typeof tableNumber);

    if (!tableNumber || !numberOfPersons) {
      return res.status(400).json({
        success: false,
        message: "Table number and number of persons are required"
      });
    }

    // Convert to number to avoid string duplicates
    tableNumber = Number(tableNumber);
    numberOfPersons = Number(numberOfPersons);

    // YEH BHI LOG KARO
    console.log("After conversion - tableNumber:", tableNumber, "Type:", typeof tableNumber);

    // Check existing table
    const existingTable = await Table.findOne({ tableNumber });
    console.log("Existing table found:", existingTable); // YEH IMPORTANT HAI

    if (existingTable) {
      return res.status(400).json({
        success: false,
        message: `Table number ${tableNumber} already exists`
      });
    }

    const newTable = new Table({
      tableNumber,
      numberOfPersons,
      status: status || "Available"
    });

    const savedTable = await newTable.save();

    res.status(201).json({
      success: true,
      data: savedTable
    });

  } catch (err) {
    console.error("Error details:", err);

    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Table number already exists"
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create table",
      error: err.message
    });
  }
};


// Update table
exports.updateTable = async (req, res) => {
  try {
    const { tableNumber, numberOfPersons, status } = req.body;
    const updatedTable = await Table.findByIdAndUpdate(
      req.params.id,
      { tableNumber, numberOfPersons, status },
      { new: true }
    );
    if (!updatedTable) return res.status(404).json({ success: false, message: "Table not found" });
    res.status(200).json({ success: true, data: updatedTable });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to update table", error: err.message });
  }
};

// Delete table
exports.deleteTable = async (req, res) => {
  try {
    const deletedTable = await Table.findByIdAndDelete(req.params.id);
    if (!deletedTable) return res.status(404).json({ success: false, message: "Table not found" });
    res.status(200).json({ success: true, message: "Table deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to delete table", error: err.message });
  }
};
