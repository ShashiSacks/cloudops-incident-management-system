
import api from "./axios";

export const getUsers = async () => {
  const response = await api.get("/auth/users");
  return response.data;
};

export const createEngineer = async (userData) => {
  const response = await api.post("/auth/engineers", userData);
  return response.data;
};

export const updateUser = async (id, updates) => {
  const response = await api.patch(`/auth/users/${id}`, updates);
  return response.data;
};
