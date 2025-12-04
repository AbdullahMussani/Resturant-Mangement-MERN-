const Product = require("../models/Product");

exports.list = async (req, res) => {
  try {
    const { q, category, page = 1, limit = 100 } = req.query;
    const filter = {};
    if (q) filter.name = { $regex: q, $options: "i" };
    if (category) filter.category = category;

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Product.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, total, page: Number(page) });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, price, category, sku, isActive } = req.body;
    if (!name || price == null || !category) {
      return res.status(400).json({ success: false, message: "name, price, category required" });
    }
    const item = await Product.create({ name, price, category, sku, isActive });
    res.status(201).json({ success: true, data: await item.populate("category", "name") });
  } catch (e) {
    const status = e.code === 11000 ? 409 : 500;
    res.status(status).json({ success: false, message: e.message });
  }
};

exports.update = async (req, res) => {
  try {
    const item = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    }).populate("category", "name");
    if (!item) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, data: item });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const item = await Product.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Product not found" });
    await item.deleteOne();
    res.json({ success: true, message: "Product deleted" });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
