const mongoose = require("mongoose");

const tableSchema = new mongoose.Schema(
  {
    tableNumber: { type: Number, required: true, unique: true }, 
    numberOfPersons: { type: Number, required: true },
    status: { type: String, enum: ["Available", "Reserved"], default: "Available" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Table", tableSchema);
