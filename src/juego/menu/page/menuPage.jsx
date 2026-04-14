import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaGamepad } from "react-icons/fa";
import "./menuPage.css";
import { obtenerPerfilUsuario } from "../services/menu.service";

const MenuPage = () => {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState(null);
  const [loadingPerfil, setLoadingPerfil] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const cargarPerfil = async () => {
      const userId = sessionStorage.getItem("rocambor_user_id");

      if (!userId) {
        setErrorMessage("No se encontró la sesión del usuario");
        setLoadingPerfil(false);
        return;
      }

      const result = await obtenerPerfilUsuario(userId);

      if (!result.success) {
        setErrorMessage(result.message || "No se pudo cargar el perfil");
        setLoadingPerfil(false);
        return;
      }

      setUsuario(result.data);
      setLoadingPerfil(false);
    };

    cargarPerfil();
  }, []);

  const obtenerInicialAvatar = () => {
    if (usuario?.nickname?.trim()) {
      return usuario.nickname.charAt(0).toUpperCase();
    }

    if (usuario?.nombre?.trim()) {
      return usuario.nombre.charAt(0).toUpperCase();
    }

    return "R";
  };

  const obtenerEstadoTexto = () => {
    if (usuario?.activo === 1) return "Activo";
    return "Inactivo";
  };

  const irAJuegoSolo = () => {
    navigate("/juego-solo");
  };

  return (
    <div className="menu-container">
      <div className="menu-card">
        <div className="menu-header">
          <h1>ROCAMBOR</h1>
          <p>Bienvenido al menú principal del juego</p>
        </div>

        <div className="menu-content">
          <div className="perfil-card">
            <div className="perfil-avatar">
              {obtenerInicialAvatar()}
            </div>

            <h2>Perfil del jugador</h2>

            {loadingPerfil ? (
              <p className="perfil-loading">Cargando perfil...</p>
            ) : errorMessage ? (
              <p className="perfil-error">{errorMessage}</p>
            ) : (
              <>
                <p>
                  <strong>Usuario:</strong> {usuario?.nickname || "-"}
                </p>
                <p>
                  <strong>Correo:</strong> {usuario?.correo || "-"}
                </p>
                <p>
                  <strong>Estado:</strong> {obtenerEstadoTexto()}
                </p>
              </>
            )}
          </div>

          <div className="modo-card">
            <h2>Modalidad de juego</h2>
            <p>Selecciona cómo deseas jugar</p>

            <div className="modo-item">
              <div className="modo-icon">
                <FaGamepad />
              </div>

              <div className="modo-info">
                <h3>Jugar solo</h3>
                <p>
                  Practica una partida individual contra jugadores
                  controlados por la CPU.
                </p>
              </div>

              <button className="modo-button" onClick={irAJuegoSolo}>
                Jugar solo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuPage;