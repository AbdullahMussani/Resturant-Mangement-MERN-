const mongoose = require("mongoose");
const Bill = require("../models/Bill");
const Table = require("../models/tableModel"); // ✅ Import Table model

const num = (v) => Number.parseFloat(v) || 0;

/* ------------------------------------------------------------------
   📘 POST /api/bills
   Create a new bill + Update table status to "Reserved"
------------------------------------------------------------------ */
exports.createBill = async (req, res) => {
  try {
    const { orderType, table, waiter, items, subtotal, discount, tax, total } = req.body;

    // Validation for Dining
    if (orderType === "Dining") {
      if (!table || !waiter) {
        return res.status(400).json({
          success: false,
          message: "Table and waiter are required for Dining orders."
        });
      }
    }

    // Items required for all order types
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Items are required."
      });
    }

    // Create bill
    const bill = await Bill.create({
      orderType,
      table: table ? num(table) : null,
      waiter: waiter || null,
      items,
      subtotal: num(subtotal),
      discount: num(discount),
      tax: num(tax),
      total: num(total),
      status: "Pending",
    });

    // ✅ Update table status to "Reserved" if Dining
    if (orderType === "Dining" && table) {
      await Table.findOneAndUpdate(
        { tableNumber: num(table) },
        { status: "Reserved" }
      );
    }

    // Real-time event for Kitchen screens
    const io = req.app.get("io");
    io?.emit("order:created", {
      _id: bill._id.toString(),
      orderType: bill.orderType,
      table: bill.table,
      waiter: bill.waiter,
      items: bill.items,
      createdAt: bill.createdAt,
      status: bill.status,
    });

    return res.json({
      success: true,
      orderId: bill._id.toString(),
      status: bill.status,
    });
  } catch (e) {
    console.error("createBill error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};

/* ------------------------------------------------------------------
   📘 GET /api/bills?active=true
   List bills (kitchen & cashier)
------------------------------------------------------------------ */
exports.listBills = async (req, res) => {
  try {
    const active = String(req.query.active || "").toLowerCase() === "true";
    const match = active ? { status: { $ne: "Completed" } } : {};

    const bills = await Bill.find(match).sort({ createdAt: -1 }).lean();

    return res.json({
      success: true,
      data: bills.map((b) => ({
        id: b._id.toString(),
        _id: b._id.toString(),
        orderType: b.orderType,
        table: b.table,
        waiter: b.waiter,
        items: b.items,
        status: b.status,
        createdAt: b.createdAt,
      })),
    });
  } catch (e) {
    console.error("listBills error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};

/* ------------------------------------------------------------------
   📘 PATCH /api/bills/:id/status
   Update order status + Reset table to "Available" when Completed
------------------------------------------------------------------ */
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid order id" });
    }

    const allowed = ["Pending", "Preparing", "Completed"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const bill = await Bill.findById(id);
    if (!bill) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (bill.status === status) {
      return res.json({ success: true, orderId: bill._id.toString(), status });
    }

    bill.status = status;
    await bill.save();

    // ✅ Reset table to "Available" when order is Completed
    if (status === "Completed" && bill.orderType === "Dining" && bill.table) {
      await Table.findOneAndUpdate(
        { tableNumber: bill.table },
        { status: "Available" }
      );
    }

    // Emit real-time update
    const io = req.app.get("io");
    io?.emit("order:status", { orderId: bill._id.toString(), status });

    return res.json({ success: true, orderId: bill._id.toString(), status });
  } catch (e) {
    console.error("updateStatus error:", e);
    return res.status(500).json({ success: false, message: e.message });
  }
};