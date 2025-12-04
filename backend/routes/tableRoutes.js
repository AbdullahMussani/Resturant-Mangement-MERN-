const express = require("express");
const router = express.Router();
const tableController = require("../controllers/tableController"); // correct path

// Routes
router.get("/", tableController.getAllTables);
router.get("/:id", tableController.getTableById);
router.post("/", tableController.createTable);
router.put("/:id", tableController.updateTable);
router.delete("/:id", tableController.deleteTable);

module.exports = router;
