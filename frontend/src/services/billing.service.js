// src/services/billing.service.js (tumhari file)
import api from "./api";

export const saveBill = async (billData) => {
  const res = await api.post("/api/bills", billData);
  return res.data; // 👈 only data
};

export const fetchMenuData = async () => {
  const [catRes, prodRes] = await Promise.all([
    api.get("/api/categories"),
    api.get("/api/products"),
  ]);

  const categories = catRes.data.data || [];
  const products = prodRes.data.data || [];

  const grouped = {};
  for (const c of categories) grouped[c.name] = [];

  for (const p of products) {
    const catName = p.category?.name || "Uncategorized";
    if (!grouped[catName]) grouped[catName] = [];
    grouped[catName].push({ name: p.name, price: p.price });
  }
  return grouped;
};
