import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  crearPartidaIndividual,
  obtenerEstadoPartidaIndividual,
  jugarCartaPartidaIndividual,
  pasarASiguienteTrick,
} from "../services/juegos.service";
import { juegoInitialState, normalizarEstadoJuego } from "../models/juegos.model";
import "./juegos.css";

const JuegosPage = () => {
  const navigate = useNavigate();

  const [partida, setPartida] = useState(juegoInitialState);
  const [loading, setLoading] = useState(true);
  const [jugandoCarta, setJugandoCarta] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [resultadoVisible, setResultadoVisible] = useState("");

  const userId = useMemo(() => sessionStorage.getItem("rocambor_user_id"), []);

  const guardarPartidaId = (id) => {
    sessionStorage.setItem("rocambor_partida_individual_id", String(id));
  };

  const obtenerPartidaIdGuardada = () => {
    return sessionStorage.getItem("rocambor_partida_individual_id");
  };

  const limpiarPartidaGuardada = () => {
    sessionStorage.removeItem("rocambor_partida_individual_id");
  };

  const construirPayloadCrear = () => {
    return {
      usuarioId: Number(userId),
    };
  };

  const construirPayloadJugada = (carta) => {
    return {
      partidaId: Number(partida.id),
      usuarioId: Number(userId),
      carta: {
        rank: carta.rank,
        suit: carta.suit,
      },
    };
  };

  const finalizarYVolver = (mensaje) => {
    setResultadoVisible(mensaje);
    limpiarPartidaGuardada();

    setTimeout(() => {
      navigate("/menu-juego");
    }, 3000);
  };

  const procesarEstado = async (rawData) => {
    const estado = normalizarEstadoJuego(rawData);
    setPartida(estado);

    if (estado.partidaFinalizada) {
      const mensajeFinal =
        estado.resultadoFinal?.mensaje === "VICTORIA"
          ? "¡Ganaste la partida!"
          : estado.resultadoFinal?.mensaje === "DERROTA"
          ? "Perdiste la partida"
          : estado.resultadoFinal?.mensaje === "EMPATE"
          ? "La partida terminó en empate"
          : estado.resultadoFinal?.mensaje || "La partida terminó";

      finalizarYVolver(mensajeFinal);
      return;
    }

    if (estado.waitingNext && estado.id) {
      const resultSiguiente = await pasarASiguienteTrick(estado.id);

      if (!resultSiguiente.success) {
        setErrorMessage(resultSiguiente.message || "No se pudo avanzar a la siguiente baza");
        return;
      }

      const nuevoEstado = normalizarEstadoJuego(resultSiguiente.data);
      setPartida(nuevoEstado);

      if (nuevoEstado.partidaFinalizada) {
        const mensajeFinal =
          nuevoEstado.resultadoFinal?.mensaje === "VICTORIA"
            ? "¡Ganaste la partida!"
            : nuevoEstado.resultadoFinal?.mensaje === "DERROTA"
            ? "Perdiste la partida"
            : nuevoEstado.resultadoFinal?.mensaje === "EMPATE"
            ? "La partida terminó en empate"
            : nuevoEstado.resultadoFinal?.mensaje || "La partida terminó";

        finalizarYVolver(mensajeFinal);
      }
    }
  };

  const cargarPartidaExistente = async (partidaId) => {
    const result = await obtenerEstadoPartidaIndividual(partidaId);

    if (!result.success) {
      setErrorMessage(result.message || "No se pudo cargar la partida");
      setLoading(false);
      return;
    }

    await procesarEstado(result.data);
    setLoading(false);
  };

  const crearNuevaPartida = async () => {
    const result = await crearPartidaIndividual(construirPayloadCrear());

    if (!result.success) {
      setErrorMessage(result.message || "No se pudo crear la partida");
      setLoading(false);
      return;
    }

    const partidaIdCreada = result.data?.partidaId ?? result.data?.id;

    if (!partidaIdCreada) {
      setErrorMessage("El backend no devolvió el id de la partida");
      setLoading(false);
      return;
    }

    guardarPartidaId(partidaIdCreada);
    await cargarPartidaExistente(partidaIdCreada);
  };

  useEffect(() => {
    const iniciarFlujo = async () => {
      if (!userId) {
        setErrorMessage("No se encontró la sesión del usuario");
        setLoading(false);
        return;
      }

      const partidaIdGuardada = obtenerPartidaIdGuardada();

      if (partidaIdGuardada) {
        await cargarPartidaExistente(partidaIdGuardada);
        return;
      }

      await crearNuevaPartida();
    };

    iniciarFlujo();
  }, []);

  const esTurnoDelHumano = () => {
    const humanSeat = partida?.estadoInterno?.humanSeat ?? 0;
    const seatMap = partida?.estadoInterno?.seatMap ?? [];
    const humanIdx = seatMap.indexOf(humanSeat);

    return String(partida.turnoActual) === String(humanIdx);
  };

  const obtenerTextoTurno = () => {
    if (partida.partidaFinalizada) return "Partida finalizada";
    if (esTurnoDelHumano()) return "Te toca jugar";
    return "Turno de la CPU";
  };

  const obtenerTextoRol = () => {
    if (partida?.bottomPlayer?.dealer) return "Repartidor";
    return "Jugador activo";
  };

  const handleJugarCarta = async (carta) => {
    if (jugandoCarta || loading || partida.partidaFinalizada || !esTurnoDelHumano()) return;

    setJugandoCarta(true);
    setErrorMessage("");

    const result = await jugarCartaPartidaIndividual(construirPayloadJugada(carta));

    setJugandoCarta(false);

    if (!result.success) {
      setErrorMessage(result.message || "No se pudo jugar la carta");
      return;
    }

    await procesarEstado(result.data);
  };

  const renderCarta = (carta, clickeable = false) => {
    return (
      <button
        key={carta.id}
        type="button"
        className={`carta-item ${clickeable ? "carta-item-jugable" : ""}`}
        onClick={() => clickeable && handleJugarCarta(carta)}
        disabled={
          !clickeable ||
          jugandoCarta ||
          partida.partidaFinalizada ||
          !esTurnoDelHumano()
        }
      >
        {carta.texto}
      </button>
    );
  };

  if (loading) {
    return (
      <div className="juego-solo-container">
        <div className="juego-loading-box">
          <h2>Cargando partida...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="juego-solo-container">
      <div className="juego-topbar">
        <div>
          <h1>ROCAMBOR - JUEGO SOLITARIO</h1>
          <p>Partida #{partida.numeroPartida || partida.id || "-"}</p>
        </div>

        <div className="topbar-right">
          <div className="mini-mesa-card">
            <h4>Resumen de mesa</h4>
            <p><strong>Tu posición:</strong> Abajo</p>
            <p><strong>Tu rol:</strong> {obtenerTextoRol()}</p>
            <p><strong>Dealer:</strong> {partida.dealer}</p>
            <p><strong>Turno:</strong> {obtenerTextoTurno()}</p>
            <p><strong>Triunfo:</strong> {partida.triunfo}</p>
          </div>

          <span className={`estado-badge ${partida.partidaFinalizada ? "finalizado" : "en-curso"}`}>
            {partida.partidaFinalizada ? "FINALIZADO" : "EN CURSO"}
          </span>
        </div>
      </div>

      <div className="juego-layout">
        <aside className="juego-sidebar">
          <div className="info-card">
            <h3>Información de partida</h3>
            <p><strong>Triunfo:</strong> {partida.triunfo}</p>
            <p><strong>Dealer:</strong> {partida.dealer}</p>
            <p><strong>Baza actual:</strong> {partida.bazaActual}/{partida.bazasTotales}</p>
            <p>
              <strong>Mensaje:</strong>{" "}
              {esTurnoDelHumano()
                ? "Es tu turno. Elige una carta."
                : partida.mensaje || "Esperando jugada..."}
            </p>
          </div>

          <div className="info-card">
            <h3>Marcador</h3>
            <div className="score-list">
              {partida.marcador.map((item, index) => (
                <div key={`${item.nombre}-${index}`} className="score-item">
                  <span>{item.nombre}</span>
                  <strong>{item.puntos}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="info-card">
            <h3>Acciones</h3>
            <button
              type="button"
              className="accion-button"
              onClick={() => {
                limpiarPartidaGuardada();
                navigate("/menu-juego");
              }}
            >
              Volver al menú
            </button>
          </div>

          {errorMessage && (
            <div className="info-card error-card">
              <p>{errorMessage}</p>
            </div>
          )}

          {resultadoVisible && (
            <div className="info-card success-card">
              <p>{resultadoVisible}</p>
              <small>Redirigiendo al menú...</small>
            </div>
          )}
        </aside>

        <main className="mesa-card">
          <div className="jugador-top">
            <div className="jugador-badge">{partida.topPlayer.nombre}</div>
            {partida.topPlayer.dealer && <div className="dealer-badge">Dealer</div>}
            <div className="cartas-fila">
              {partida.topPlayer.cartas.length > 0
                ? partida.topPlayer.cartas.map((carta) => renderCarta(carta))
                : <div className="mensaje-jugador">{partida.topPlayer.mensaje}</div>}
            </div>
          </div>

          <div className="jugador-left">
            <div className="jugador-badge">{partida.leftPlayer.nombre}</div>
            {partida.leftPlayer.dealer && <div className="dealer-badge">Dealer</div>}
            <div className="cartas-columna">
              {partida.leftPlayer.cartas.length > 0
                ? partida.leftPlayer.cartas.map((carta) => renderCarta(carta))
                : <div className="mensaje-jugador">{partida.leftPlayer.mensaje}</div>}
            </div>
          </div>

          <div className="jugador-right">
            <div className="jugador-badge">{partida.rightPlayer.nombre}</div>
            {partida.rightPlayer.dealer && <div className="dealer-badge">Dealer</div>}
            <div className="cartas-columna">
              {partida.rightPlayer.participa
                ? partida.rightPlayer.cartas.length > 0
                  ? partida.rightPlayer.cartas.map((carta) => renderCarta(carta))
                  : <div className="mensaje-jugador">{partida.rightPlayer.mensaje}</div>
                : <div className="mensaje-jugador">{partida.rightPlayer.mensaje}</div>}
            </div>
          </div>

          <div className="mesa-centro">
            <div className="mesa-label">Mesa actual</div>
            <div className="cartas-fila mesa-fila">
              {partida.mesaActual.length > 0
                ? partida.mesaActual.map((carta) => renderCarta(carta))
                : <div className="mensaje-jugador">Aún no hay cartas en mesa</div>}
            </div>
          </div>

          <div className="jugador-bottom">
            <div className="jugador-badge">{partida.bottomPlayer.nombre}</div>
            {partida.bottomPlayer.dealer && <div className="dealer-badge">Dealer</div>}
            <div className="cartas-fila mano-fila">
              {partida.bottomPlayer.participa
                ? partida.manoJugador.length > 0
                  ? partida.manoJugador.map((carta) => renderCarta(carta, true))
                  : <div className="mensaje-jugador">Ya no tienes cartas</div>
                : <div className="mensaje-jugador">{partida.bottomPlayer.mensaje}</div>}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default JuegosPage;