import axios from "axios";
import { API_BASE_URL } from "../../../api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const obtenerPerfilUsuario = async (id) => {
  try {
    const response = await api.get(`/registrar/perfil/${id}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      return {
        success: false,
        message: error.response.data?.message || "No se pudo obtener el perfil del usuario",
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