import api from "./api";

// Categories
export const fetchCategories = async () => {
    const { data } = await api.get("/api/categories");
    return data.data; // array of { _id, name, ... }
};

export const createCategory = async (payload) => {
    const { data } = await api.post("/api/categories", payload);
    return data.data; // created category
};

// Products
export const fetchProducts = async (params = {}) => {
    const { data } = await api.get("/api/products", { params });
    return data.data; // array of products (category populated)
};

export const createProduct = async (payload) => {
    const { data } = await api.post("/api/products", payload);
    return data.data; // created product (category populated)
};

export const updateProduct = async (id, payload) => {
    const { data } = await api.put(`/api/products/${id}`, payload);
    return data.data; // updated product
};

export const deleteProduct = async (id) => {
    const { data } = await api.delete(`/api/products/${id}`);
    return data; // { success:true, message:"..." }
};
