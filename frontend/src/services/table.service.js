import axios from "axios";

const API_URL = "http://localhost:5000/api/tables";

export const getTables = async () => {
  return await axios.get(API_URL); // backend returns { success: true, data: [...] }
};

export const addTable = async (tableData) => {
  return await axios.post(API_URL, {
    ...tableData,
    tableNumber: Number(tableData.tableNumber),
    numberOfPersons: Number(tableData.numberOfPersons),
  });
};


export const updateTable = async (id, updatedData) => {
  return await axios.put(`${API_URL}/${id}`, updatedData); // backend returns { success: true, data: {...} }
};

export const deleteTable = async (id) => {
  return await axios.delete(`${API_URL}/${id}`); // backend returns { success: true, message: "..." }
};
