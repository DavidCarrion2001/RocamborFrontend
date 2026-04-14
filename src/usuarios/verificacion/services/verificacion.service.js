import axios from "axios";
import { API_BASE_URL } from "../../../api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const verificarCodigo = async (payload) => {
  try {
    const response = await api.post("/registrar/verificar-codigo", payload);
    return response.data;
  } catch (error) {
    if (error.response) {
      return {
        success: false,
        message: error.response.data?.message || "No se pudo verificar el código",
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

export const reenviarCodigo = async (correo) => {
  try {
    const response = await api.post(
      `/registrar/reenviar-codigo?correo=${encodeURIComponent(correo)}`
    );
    return response.data;
  } catch (error) {
    if (error.response) {
      return {
        success: false,
        message: error.response.data?.message || "No se pudo reenviar el código",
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

export const cancelarRegistroPendiente = async (correo) => {
  try {
    const response = await api.post("/registrar/cancelar-registro-pendiente", {
      correo,
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      return {
        success: false,
        message:
          error.response.data?.message ||
          "No se pudo cancelar el registro pendiente",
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