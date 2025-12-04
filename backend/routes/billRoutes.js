const router = require("express").Router();
const { createBill, listBills, updateStatus } = require("../controllers/billController");

// Create bill (cashier)
router.post("/", createBill);

// List bills (kitchen screen). You can filter by ?active=true to exclude Completed
router.get("/", listBills);

// Update status (kitchen: Pending → Preparing → Completed)
router.patch("/:id/status", updateStatus);

module.exports = router;
