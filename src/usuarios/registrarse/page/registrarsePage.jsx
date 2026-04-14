import { Link, useNavigate } from "react-router-dom";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaIdBadge,
  FaGamepad,
} from "react-icons/fa";
import { useState } from "react";
import "./registrarsePage.css";
import { registerInitialState } from "../models/registerInitialState";
import { registerUser } from "../services/registrarse.service";

const RegistrarsePage = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [form, setForm] = useState(registerInitialState);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validarFormulario = () => {
    if (!form.nombre.trim()) {
      setErrorMessage("Debes ingresar tus nombres");
      return false;
    }

    if (!form.apellidoPaterno.trim()) {
      setErrorMessage("Debes ingresar tu apellido paterno");
      return false;
    }

    if (!form.apellidoMaterno.trim()) {
      setErrorMessage("Debes ingresar tu apellido materno");
      return false;
    }

    if (!form.nickname.trim()) {
      setErrorMessage("Debes ingresar un nickname");
      return false;
    }

    if (form.nickname.trim().length < 3) {
      setErrorMessage("El nickname debe tener al menos 3 caracteres");
      return false;
    }

    if (!form.correo.trim()) {
      setErrorMessage("Debes ingresar tu correo electrónico");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.correo.trim())) {
      setErrorMessage("Debes ingresar un correo válido");
      return false;
    }

    if (!form.password.trim()) {
      setErrorMessage("Debes ingresar una contraseña");
      return false;
    }

    if (form.password.trim().length < 6) {
      setErrorMessage("La contraseña debe tener al menos 6 caracteres");
      return false;
    }

    if (!form.confirmPassword.trim()) {
      setErrorMessage("Debes confirmar tu contraseña");
      return false;
    }

    if (form.password !== form.confirmPassword) {
      setErrorMessage("Las contraseñas no coinciden");
      return false;
    }

    if (!form.aceptaTerminos) {
      setErrorMessage("Debes aceptar los términos y condiciones");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!validarFormulario()) return;

    setLoading(true);

    const payload = {
      nombre: form.nombre.trim(),
      apellidoPaterno: form.apellidoPaterno.trim(),
      apellidoMaterno: form.apellidoMaterno.trim(),
      correo: form.correo.trim().toLowerCase(),
      nickname: form.nickname.trim(),
      contrasena: form.password.trim(),
    };

    const result = await registerUser(payload);

    setLoading(false);

    if (!result.success) {
      setErrorMessage(result.message || "No se pudo registrar la cuenta");
      return;
    }

    setSuccessMessage(result.message || "Código enviado correctamente");

    sessionStorage.setItem(
      "rocambor_correo_verificacion",
      form.correo.trim().toLowerCase()
    );

    navigate("/verificacion", {
      state: {
        correo: form.correo.trim().toLowerCase(),
      },
    });
  };

  return (
    <div className="register-container">
      <div className="register-overlay" />

      <div className="register-card">
        <div className="register-left">
          <div className="register-brand-box">
            <div className="register-brand-icon">
              <FaGamepad />
            </div>
            <h1>ROCAMBOR</h1>
            <p>
              Crea tu cuenta y prepárate para vivir la experiencia del juego.
            </p>
          </div>

          <div className="register-illustration">
            <div className="register-glow register-glow-1"></div>
            <div className="register-glow register-glow-2"></div>
            <div className="register-glow register-glow-3"></div>
          </div>
        </div>

        <div className="register-right">
          <div className="register-header">
            <h2>Crear cuenta</h2>
            <p>Completa tus datos para registrarte en ROCAMBOR</p>
          </div>

          <form className="register-form" onSubmit={handleSubmit}>
            <div className="register-grid">
              <div className="register-input-group">
                <label>Nombres</label>
                <div className="register-input-wrapper">
                  <span className="register-input-icon">
                    <FaUser />
                  </span>
                  <input
                    type="text"
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    placeholder="Ingresa tus nombres"
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Apellido paterno</label>
                <div className="register-input-wrapper">
                  <span className="register-input-icon">
                    <FaUser />
                  </span>
                  <input
                    type="text"
                    name="apellidoPaterno"
                    value={form.apellidoPaterno}
                    onChange={handleChange}
                    placeholder="Ingresa tu apellido paterno"
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Apellido materno</label>
                <div className="register-input-wrapper">
                  <span className="register-input-icon">
                    <FaUser />
                  </span>
                  <input
                    type="text"
                    name="apellidoMaterno"
                    value={form.apellidoMaterno}
                    onChange={handleChange}
                    placeholder="Ingresa tu apellido materno"
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Nickname</label>
                <div className="register-input-wrapper">
                  <span className="register-input-icon">
                    <FaIdBadge />
                  </span>
                  <input
                    type="text"
                    name="nickname"
                    value={form.nickname}
                    onChange={handleChange}
                    placeholder="Elige tu nickname"
                  />
                </div>
              </div>

              <div className="register-input-group register-full-width">
                <label>Correo electrónico</label>
                <div className="register-input-wrapper">
                  <span className="register-input-icon">
                    <FaEnvelope />
                  </span>
                  <input
                    type="email"
                    name="correo"
                    value={form.correo}
                    onChange={handleChange}
                    placeholder="Ingresa tu correo electrónico"
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Contraseña</label>
                <div className="register-input-wrapper">
                  <span className="register-input-icon">
                    <FaLock />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Crea una contraseña"
                  />
                  <button
                    type="button"
                    className="register-toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="register-input-group">
                <label>Confirmar contraseña</label>
                <div className="register-input-wrapper">
                  <span className="register-input-icon">
                    <FaLock />
                  </span>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repite tu contraseña"
                  />
                  <button
                    type="button"
                    className="register-toggle-password"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
            </div>

            {errorMessage && (
              <div className="register-message error">{errorMessage}</div>
            )}
            {successMessage && (
              <div className="register-message success">{successMessage}</div>
            )}

            <div className="register-terms">
              <label className="register-checkbox">
                <input
                  type="checkbox"
                  name="aceptaTerminos"
                  checked={form.aceptaTerminos}
                  onChange={handleChange}
                />
                <span>
                  Acepto los términos, condiciones y políticas del juego
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="register-button"
              disabled={loading}
            >
              {loading ? "Registrando..." : "Registrarme"}
            </button>
          </form>

          <div className="register-divider">
            <span>o</span>
          </div>

          <p className="register-login-text">
            ¿Ya tienes cuenta?{" "}
            <Link to="/" className="register-login-link">
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegistrarsePage;