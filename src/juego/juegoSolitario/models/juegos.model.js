export const juegoInitialState = {
  id: null,
  numeroPartida: null,
  triunfo: "-",
  dealer: "-",
  bazaActual: 0,
  bazasTotales: 9,
  mensaje: "",
  marcador: [],
  manoJugador: [],
  mesaActual: [],
  topPlayer: {
    nombre: "CPU",
    cartas: [],
    dealer: false,
    participa: true,
    mensaje: "Esperando...",
  },
  leftPlayer: {
    nombre: "CPU",
    cartas: [],
    dealer: false,
    participa: true,
    mensaje: "Esperando...",
  },
  rightPlayer: {
    nombre: "CPU",
    cartas: [],
    dealer: false,
    participa: true,
    mensaje: "Esperando...",
  },
  bottomPlayer: {
    nombre: "Tú",
    cartas: [],
    dealer: false,
    participa: true,
    mensaje: "",
  },
  turnoActual: "",
  partidaFinalizada: false,
  resultadoFinal: null,
  trickCompleto: false,
  waitingNext: false,
  estadoInterno: null,
};

const nombreCarta = (rank, suit) => {
  if (!rank || !suit) return "Carta";
  return `${rank} de ${suit}`;
};

const normalizarCartas = (cartas) => {
  if (!Array.isArray(cartas)) return [];

  return cartas.map((carta, index) => ({
    id: `${carta?.rank ?? "x"}-${carta?.suit ?? "y"}-${index}`,
    rank: carta?.rank ?? null,
    suit: carta?.suit ?? "",
    texto: nombreCarta(carta?.rank, carta?.suit),
  }));
};

const nombreSeat = (seat) => {
  if (seat === 0) return "Tú";
  if (seat === 1) return "Jugador 2";
  if (seat === 2) return "Jugador 3";
  if (seat === 3) return "Jugador 4";
  return "-";
};

export const normalizarEstadoJuego = (raw) => {
  const data = raw || {};

  let estadoInterno = {};
  try {
    estadoInterno =
      typeof data.estadoJson === "string"
        ? JSON.parse(data.estadoJson)
        : data.estadoJson || {};
  } catch (error) {
    console.error("Error al parsear estadoJson:", error);
    estadoInterno = {};
  }

  const hands = Array.isArray(estadoInterno.hands) ? estadoInterno.hands : [];
  const currentTrick = Array.isArray(estadoInterno.currentTrick)
    ? estadoInterno.currentTrick
    : [];
  const scores = Array.isArray(estadoInterno.scores) ? estadoInterno.scores : [];
  const seatMap = Array.isArray(estadoInterno.seatMap) ? estadoInterno.seatMap : [];

  const humanSeat = estadoInterno.humanSeat ?? 0;
  const dealerSeat = estadoInterno.dealer ?? null;

  const manoHumano = normalizarCartas(hands[0] ?? []);
  const manoRival1 = normalizarCartas(hands[1] ?? []);
  const manoRival2 = normalizarCartas(hands[2] ?? []);

  const leftSeat = seatMap[0] ?? null;
  const topSeat = seatMap[1] ?? null;
  const rightSeat = seatMap[2] ?? null;

  const bottomPlayer = {
    nombre: "Tú",
    cartas: manoHumano,
    dealer: dealerSeat === humanSeat,
    participa: dealerSeat !== humanSeat,
    mensaje:
      dealerSeat === humanSeat
        ? "Eres repartidor en esta ronda"
        : "",
  };

  const leftPlayer = {
    nombre: "CPU 1",
    cartas: manoRival1,
    dealer: leftSeat === dealerSeat,
    participa: true,
    mensaje: manoRival1.length > 0 ? "" : "Esperando...",
    seat: leftSeat,
    realName: nombreSeat(leftSeat),
  };

  const topPlayer = {
    nombre: "CPU 2",
    cartas: manoRival2,
    dealer: topSeat === dealerSeat,
    participa: true,
    mensaje: manoRival2.length > 0 ? "" : "Esperando...",
    seat: topSeat,
    realName: nombreSeat(topSeat),
  };

  const rightPlayer = {
    nombre: "CPU 3",
    cartas: [],
    dealer: dealerSeat === 3 || rightSeat === dealerSeat,
    participa: dealerSeat !== 3,
    mensaje:
      dealerSeat === 3
        ? "No participa en esta ronda"
        : "Esperando...",
    seat: rightSeat,
    realName: nombreSeat(rightSeat),
  };

  return {
    id: data.partidaId ?? null,
    numeroPartida: data.partidaId ?? null,
    triunfo: estadoInterno.trump ?? "-",
    dealer: dealerSeat === 0 ? "Tú" : `CPU ${dealerSeat}`,
    bazaActual: estadoInterno.trickNumber ?? 0,
    bazasTotales: 9,
    mensaje: estadoInterno.playerMessage ?? "Esperando jugada...",
    marcador: [
      { nombre: "Tú", puntos: scores[0] ?? 0 },
      { nombre: "CPU 1", puntos: scores[1] ?? 0 },
      { nombre: "CPU 2", puntos: scores[2] ?? 0 },
      { nombre: "CPU 3", puntos: 0 },
    ],
    manoJugador: manoHumano,
    mesaActual: normalizarCartas(currentTrick.map((item) => item.card ?? item)),
    topPlayer,
    leftPlayer,
    rightPlayer,
    bottomPlayer,
    turnoActual: String(estadoInterno.currentPlayer ?? ""),
    partidaFinalizada: data.finalizada ?? estadoInterno.finished ?? false,
    resultadoFinal: data.resultado
      ? {
          ganaste: data.resultado === "VICTORIA",
          mensaje: data.resultado,
        }
      : null,
    trickCompleto: currentTrick.length === 3,
    waitingNext: estadoInterno.waitingNext ?? false,
    estadoInterno,
  };
};