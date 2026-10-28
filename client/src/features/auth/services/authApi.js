import api from "../../../services/api.js";

export async function registerUser(formData) {
  const response = await api.post(
    "/auth/register",
    formData
  );

  return response.data;
}