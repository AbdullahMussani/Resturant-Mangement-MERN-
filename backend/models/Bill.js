const mongoose = require("mongoose");

const BillItemSchema = new mongoose.Schema(
  { category: String, name: String, price: Number, quantity: { type: Number, default: 1 } },
  { _id: false }
);

const BillSchema = new mongoose.Schema(
  {
    orderType: { type: String, enum: ["Dining", "Takeaway", "Delivery"], required: true }, 
    table: { type: Number, default: null }, 
    waiter: { type: String, default: null }, 
    items: { type: [BillItemSchema], required: true },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },
    status: { type: String, enum: ["Pending", "Preparing", "Completed"], default: "Pending" },
  },
  { timestamps: true }
);

BillSchema.index({ createdAt: -1 });
BillSchema.index({ status: 1, createdAt: -1 });

BillSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => { ret.id = ret._id.toString(); delete ret._id; },
});

module.exports = mongoose.model("Bill", BillSchema);