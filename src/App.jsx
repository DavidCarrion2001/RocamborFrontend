import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./usuarios/login/page/loginPage";
import RegistrarsePage from "./usuarios/registrarse/page/registrarsePage";
import VerificacionPage from "./usuarios/verificacion/page/verificacionPage";
import MenuJuegoPage from "./juego/menu/page/menuPage";
import JuegoSoloPage from "./juego/juegoSolitario/page/juegos";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/registrarse" element={<RegistrarsePage />} />
        <Route path="/verificacion" element={<VerificacionPage />} />
        <Route path="/menu-juego" element={<MenuJuegoPage />} />
        <Route path="/juego-solo" element={<JuegoSoloPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;