import api from './api';

// Get all stocks
export const getStocks = async () => {
  return await api.get("/api/stocks");
};

// Add stock
export const addStock = async (stockData) => {
  return await api.post("/api/stocks", stockData);
};

// Update stock
export const updateStock = async (id, updatedStock) => {
  return await api.patch(`/api/stocks/${id}`, updatedStock);
};

// Delet Stock
export const deleteStock = async (id) => {
  try {
    const response = await api.delete(`/api/stocks/${id}`);
    return response.data;
  } catch (e) {
    console.error("Error in deleteStock API:", e);
    throw e;
  }
};
