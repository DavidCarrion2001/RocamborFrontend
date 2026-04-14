import axios from "axios";
import { API_BASE_URL } from "../../../api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const registerUser = async (payload) => {
  try {
    const response = await api.post("/registrar/registro", payload);
    return response.data;
  } catch (error) {
    if (error.response) {
      return {
        success: false,
        message: error.response.data?.message || "No se pudo registrar la cuenta",
      };
    }

    if (error.request) {
      return {
        success: false,
        message: "No se pudo conectar con el servidor",
      };
    }

    return {
      success: false,
      message: "Ocurrió un error inesperado",
    };
  }
};