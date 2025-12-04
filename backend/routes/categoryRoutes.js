const express = require("express");
const router = express.Router();
const { protect, managerOrAdmin } = require("../middleware/authMiddleware");
const ctrl = require("../controllers/categoryController");

// ✅ Each method must receive a function (ctrl.list, ctrl.create, etc.)
router.get("/", protect, ctrl.list);
router.post("/", protect, managerOrAdmin, ctrl.create);
router.put("/:id", protect, managerOrAdmin, ctrl.update);
router.delete("/:id", protect, managerOrAdmin, ctrl.remove);

module.exports = router;
