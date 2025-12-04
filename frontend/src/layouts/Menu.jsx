import React, { useEffect, useMemo, useState } from "react";
import {
  Box, Card, CardContent, Typography, Button, Divider, Chip, Modal,
  TextField, MenuItem, IconButton, Tooltip, Dialog, DialogTitle,
  DialogContent, DialogActions, useTheme
} from "@mui/material";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import CircularProgress from "@mui/material";

import {
  fetchCategories,
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  createCategory,
} from "../services/menu.service";

export default function Menu() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  // style tokens
  const pageBg = isDark
    ? "linear-gradient(145deg, #0f2027, #203a43, #2c5364)"
    : "linear-gradient(145deg, #f9f9f9, #ececec)";
  const cardBg = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)";
  const borderColor = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)";
  const shadow = isDark ? "0 0 15px rgba(0,0,0,0.5)" : "0 4px 10px rgba(0,0,0,0.1)";
  const hoverShadow = isDark
    ? "0 0 20px rgba(255,255,255,0.15)"
    : "0 8px 16px rgba(0,0,0,0.2)";
  const textColor = isDark ? "#fff" : "#111";
  const subText = isDark ? "#ccc" : "#555";
  const accent = isDark ? "#fff" : "#111";
  const dividerColor = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";

  // data
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  // modals
  const [openAdd, setOpenAdd] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [deleteRow, setDeleteRow] = useState(null);

  // add-category modal
  const [openAddCat, setOpenAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  // forms
  const [form, setForm] = useState({ category: "", name: "", price: "" });

  // group products by populated category name
  const grouped = useMemo(() => {
    const map = {};
    for (const p of products) {
      const catName = p.category?.name || "Uncategorized";
      if (!map[catName]) map[catName] = [];
      map[catName].push(p);
    }
    // ensure all categories show up
    categories.forEach((c) => { if (!map[c.name]) map[c.name] = []; });
    return map;
  }, [products, categories]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cats, prods] = await Promise.all([fetchCategories(), fetchProducts()]);
      setCategories(cats);
      setProducts(prods);
    } catch (e) {
      console.error(e);
      alert(e?.response?.data?.message || e.message || "Failed to load menu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const resetForm = () => setForm({ category: "", name: "", price: "" });

  // add product
  const handleAdd = () => { resetForm(); setOpenAdd(true); };
  const closeAdd = () => setOpenAdd(false);

  // edit product
  const handleEdit = (row) => {
    setEditRow(row);
    setForm({
      category: row.category?._id || row.category,
      name: row.name,
      price: row.price,
    });
  };
  const closeEdit = () => { setEditRow(null); resetForm(); };

  // delete
  const handleDelete = (row) => setDeleteRow(row);
  const closeDelete = () => setDeleteRow(null);

  // form change
  const onChange = (e) => setForm((s) => ({ ...s, [e.target.name]: e.target.value }));

  const submitAdd = async () => {
    if (!form.category || !form.name || form.price === "") {
      return alert("Please fill all fields");
    }
    try {
      const payload = {
        name: form.name.trim(),
        price: Number(form.price),
        category: form.category,
      };
      const created = await createProduct(payload);
      setProducts((prev) => [created, ...prev]);
      closeAdd();
      resetForm();
    } catch (e) {
      alert(e?.response?.data?.message || e.message || "Failed to add");
    }
  };

  const submitEdit = async () => {
    if (!editRow) return;
    if (!form.category || !form.name || form.price === "") {
      return alert("Please fill all fields");
    }
    try {
      const payload = {
        name: form.name.trim(),
        price: Number(form.price),
        category: form.category,
      };
      const updated = await updateProduct(editRow._id, payload);
      setProducts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
      closeEdit();
    } catch (e) {
      alert(e?.response?.data?.message || e.message || "Failed to update");
    }
  };

  const confirmDelete = async () => {
    if (!deleteRow) return;
    try {
      await deleteProduct(deleteRow._id);
      setProducts((prev) => prev.filter((p) => p._id !== deleteRow._id));
      closeDelete();
    } catch (e) {
      alert(e?.response?.data?.message || e.message || "Failed to delete");
    }
  };

  // add category inline
  const openAddCategory = () => { setNewCatName(""); setOpenAddCat(true); };
  const closeAddCategory = () => setOpenAddCat(false);

  const submitNewCategory = async () => {
    if (!newCatName.trim()) return alert("Category name required");
    try {
      setSavingCat(true);
      const created = await createCategory({ name: newCatName.trim() });
      setCategories((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      setForm((f) => ({ ...f, category: created._id })); // preselect new category
      setOpenAddCat(false);
    } catch (e) {
      alert(e?.response?.data?.message || e.message || "Failed to create category");
    } finally {
      setSavingCat(false);
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        overflowX: "hidden",
        p: { xs: 2, sm: 3 },
        minHeight: "100vh",
        background: pageBg,
        color: textColor,
        boxSizing: "border-box",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          mb: 3,
          gap: 2,
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: accent,
            textAlign: { xs: "center", sm: "left" },
          }}
        >
          Restaurant Menu 🍽️
          <Typography component="span" sx={{ ml: 1, fontSize: 14, color: subText }}>
            {loading ? "Loading..." : `${products.length} items`}
          </Typography>
        </Typography>

        <Button
          variant="outlined"
          startIcon={<AddCircleOutlineIcon />}
          onClick={handleAdd}
          sx={{
            borderColor: borderColor,
            color: accent,
            fontWeight: 700,
            px: 3,
            "&:hover": {
              backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
              borderColor: borderColor,
            },
          }}
        >
          Add Menu Item
        </Button>
      </Box>

      {/* Categories */}
      {Object.keys(grouped).map((category) => (
        <Box key={category} sx={{ mb: 5 }}>
          {/* Category Header */}
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <RestaurantMenuIcon sx={{ color: accent, mr: 1 }} />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                letterSpacing: 0.5,
                color: accent,
                textTransform: "uppercase",
              }}
            >
              {category}
            </Typography>
            <Divider sx={{ flexGrow: 1, ml: 2, borderColor: dividerColor }} />
          </Box>

          {/* Menu Items */}
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
            {grouped[category].length === 0 ? (
              <Typography sx={{ color: subText, fontStyle: "italic", ml: 1 }}>
                No items yet.
              </Typography>
            ) : null}

            {grouped[category].map((item) => (
              <Card
                key={item._id}
                sx={{
                  flex: {
                    xs: "1 1 100%",
                    sm: "1 1 calc(50% - 10px)",
                    md: "1 1 calc(33.333% - 13.5px)",
                    lg: "1 1 calc(25% - 15px)",
                  },
                  minWidth: { xs: 260, sm: 280 },
                  borderRadius: 3,
                  background: cardBg,
                  border: `1px solid ${borderColor}`,
                  boxShadow: shadow,
                  transition: "0.3s",
                  "&:hover": {
                    transform: "translateY(-5px)",
                    boxShadow: hoverShadow,
                  },
                }}
              >
                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 1.5,
                    }}
                  >
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5, color: textColor }}>
                        {item.name}
                      </Typography>
                      <Typography sx={{ color: subText, fontSize: "0.9rem", mb: 1 }}>
                        Price: ${Number(item.price).toFixed(2)}
                      </Typography>
                      <Chip
                        label={item.category?.name || "Uncategorized"}
                        size="small"
                        sx={{
                          background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
                          color: accent,
                          fontWeight: 600,
                          border: `1px solid ${borderColor}`,
                        }}
                      />
                    </Box>

                    <Box sx={{ whiteSpace: "nowrap" }}>
                      <Tooltip title="Edit">
                        <IconButton onClick={() => handleEdit(item)} size="small" sx={{ color: accent }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton onClick={() => handleDelete(item)} size="small" sx={{ color: "#ff5555" }}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>
      ))}

      {/* Add Product Modal */}
      <Modal
        open={openAdd}
        onClose={closeAdd}
        BackdropProps={{ sx: { backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(3px)" } }}
      >
        <Box
          sx={{
            position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
            width: { xs: "90%", sm: 420 }, borderRadius: 3,
            background: isDark ? "linear-gradient(180deg, #0f2027 0%, #13232c 100%)" : "#fff",
            border: `1px solid ${isDark ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.12)"}`,
            boxShadow: "0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06) inset", p: 3,
          }}
        >
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: accent, textAlign: "center" }}>
            Add New Menu Item
          </Typography>

          {/* category + add */}
          <Box sx={{ display: "flex", gap: 1.5, mb: 2 }}>
            <TextField
              select fullWidth label="Category" name="category" value={form.category} onChange={onChange}
            >
              {categories.map((c) => (
                <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
              ))}
            </TextField>

            <Tooltip title="Add new category">
              <IconButton
                onClick={openAddCategory}
                sx={{
                  flexShrink: 0,
                  border: `1px solid ${borderColor}`,
                  borderRadius: 2,
                  width: 48,
                  height: 56,
                  alignSelf: "flex-start",
                  color: isDark ? "#3BD17A" : "#111",
                }}
              >
                <AddIcon />
              </IconButton>
            </Tooltip>
          </Box>

          <TextField fullWidth label="Item Name" name="name" value={form.name} onChange={onChange} sx={{ mb: 2 }} />
          <TextField fullWidth label="Price" name="price" type="number" value={form.price} onChange={onChange} sx={{ mb: 3 }} />

          <Box sx={{ display: "flex", gap: 2 }}>
            <Button fullWidth variant="contained" onClick={submitAdd} sx={{ bgcolor: "#3BD17A", fontWeight: 800 }}>
              Save
            </Button>
            <Button fullWidth variant="outlined" onClick={closeAdd} sx={{ color: accent, borderColor: borderColor }}>
              Cancel
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* Edit Product Modal */}
      <Modal
        open={!!editRow}
        onClose={closeEdit}
        BackdropProps={{ sx: { backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(3px)" } }}
      >
        <Box
          sx={{
            position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
            width: { xs: "90%", sm: 420 }, borderRadius: 3,
            background: isDark ? "linear-gradient(180deg, #0f2027 0%, #13232c 100%)" : "#fff",
            border: `1px solid ${isDark ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.12)"}`,
            boxShadow: "0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06) inset", p: 3,
          }}
        >
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: accent, textAlign: "center" }}>
            Edit Menu Item
          </Typography>

          <Box sx={{ display: "flex", gap: 1.5, mb: 2 }}>
            <TextField
              select fullWidth label="Category" name="category" value={form.category} onChange={onChange}
            >
              {categories.map((c) => (
                <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
              ))}
            </TextField>

            <Tooltip title="Add new category">
              <IconButton
                onClick={openAddCategory}
                sx={{
                  flexShrink: 0,
                  border: `1px solid ${borderColor}`,
                  borderRadius: 2,
                  width: 48,
                  height: 56,
                  alignSelf: "flex-start",
                  color: isDark ? "#3BD17A" : "#111",
                }}
              >
                <AddIcon />
              </IconButton>
            </Tooltip>
          </Box>

          <TextField fullWidth label="Item Name" name="name" value={form.name} onChange={onChange} sx={{ mb: 2 }} />
          <TextField fullWidth label="Price" name="price" type="number" value={form.price} onChange={onChange} sx={{ mb: 3 }} />

          <Box sx={{ display: "flex", gap: 2 }}>
            <Button fullWidth variant="contained" onClick={submitEdit} sx={{ bgcolor: "#3BD17A", fontWeight: 800 }}>
              Update
            </Button>
            <Button fullWidth variant="outlined" onClick={closeEdit} sx={{ color: accent, borderColor: borderColor }}>
              Cancel
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* Delete Dialog */}
      <Dialog open={!!deleteRow} onClose={closeDelete}>
        <DialogTitle>Delete Item</DialogTitle>
        <DialogContent>
          Are you sure you want to delete <b>{deleteRow?.name}</b>?
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDelete}>Cancel</Button>
          <Button color="error" onClick={confirmDelete}>Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Add Category Modal */}
      <Modal
        open={openAddCat}
        onClose={closeAddCategory}
        BackdropProps={{ sx: { backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(3px)" } }}
      >
        <Box
          sx={{
            position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
            width: { xs: "90%", sm: 420 }, borderRadius: 3,
            background: isDark ? "linear-gradient(180deg, #0f2027 0%, #13232c 100%)" : "#fff",
            border: `1px solid ${isDark ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.12)"}`,
            boxShadow: "0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06) inset", p: 3,
          }}
        >
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: accent, textAlign: "center" }}>
            Add New Category
          </Typography>

          <TextField
            fullWidth
            label="Category Name"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            sx={{ mb: 3 }}
          />

          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              fullWidth
              variant="contained"
              onClick={submitNewCategory}
              disabled={savingCat}
              sx={{ bgcolor: "#3BD17A", fontWeight: 800 }}
            >
              {savingCat ? "Saving..." : "Save"}
            </Button>
            <Button
              fullWidth
              variant="outlined"
              onClick={closeAddCategory}
              sx={{ color: accent, borderColor: borderColor }}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
}
