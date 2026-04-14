import axios from "axios";
import { API_BASE_URL } from "../../../api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const loginUser = async (payload) => {
  try {
    const response = await api.post("/registrar/login", payload);
    return response.data;
  } catch (error) {
    if (error.response) {
      return {
        success: false,
        message: error.response.data?.message || "Error al iniciar sesión",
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