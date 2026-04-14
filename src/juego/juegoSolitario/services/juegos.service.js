import axios from "axios";
import { API_BASE_URL } from "../../../api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const crearPartidaIndividual = async (payload) => {
  try {
    const response = await api.post("/juego/partida-individual/crear", payload);
    return response.data;
  } catch (error) {
    if (error.response) {
      return {
        success: false,
        message: error.response.data?.message || "No se pudo crear la partida",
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
      message: "Ocurrió un error inesperado al crear la partida",
    };
  }
};

export const obtenerEstadoPartidaIndividual = async (partidaId) => {
  try {
    const response = await api.get(`/juego/partida-individual/${partidaId}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      return {
        success: false,
        message: error.response.data?.message || "No se pudo obtener el estado de la partida",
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
      message: "Ocurrió un error inesperado al consultar la partida",
    };
  }
};

export const jugarCartaPartidaIndividual = async (payload) => {
  try {
    const response = await api.post("/juego/partida-individual/jugar-carta", payload);
    return response.data;
  } catch (error) {
    if (error.response) {
      return {
        success: false,
        message: error.response.data?.message || "No se pudo jugar la carta",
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
      message: "Ocurrió un error inesperado al jugar la carta",
    };
  }
};

export const pasarASiguienteTrick = async (partidaId) => {
  try {
    const response = await api.post(`/juego/partida-individual/${partidaId}/siguiente-trick`);
    return response.data;
  } catch (error) {
    if (error.response) {
      return {
        success: false,
        message: error.response.data?.message || "No se pudo avanzar al siguiente trick",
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
      message: "Ocurrió un error inesperado al avanzar de trick",
    };
  }
};