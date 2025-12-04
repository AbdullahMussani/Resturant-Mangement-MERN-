import api from "./api";

export const register = async (payload) => {
  const { data } = await api.post("/api/auth/register", payload);
  return data; // { success, message, data: { token, ... } }
};

export const login = async (payload) => {
  const { data } = await api.post("/api/auth/login", payload);
  return data;
};

export const me = async () => {
  const { data } = await api.get("/api/auth/me");
  return data;
};
