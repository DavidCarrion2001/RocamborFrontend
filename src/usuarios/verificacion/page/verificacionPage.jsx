import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { FaEnvelopeOpenText, FaShieldAlt, FaRedo, FaArrowLeft } from "react-icons/fa";
import "./verificacionPage.css";
import { verificacionInitialState } from "../models/verificacion.model";
import {
  verificarCodigo,
  reenviarCodigo,
  cancelarRegistroPendiente,
} from "../services/verificacion.service";

const TIEMPO_INICIAL = 60; // 1 minutos

const VerificacionPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const correoRecibido = useMemo(() => {
    return (
      location.state?.correo ||
      sessionStorage.getItem("rocambor_correo_verificacion") ||
      ""
    );
  }, [location.state]);

  const [form, setForm] = useState(verificacionInitialState);
  const [segundosRestantes, setSegundosRestantes] = useState(TIEMPO_INICIAL);
  const [loadingVerificar, setLoadingVerificar] = useState(false);
  const [loadingReenviar, setLoadingReenviar] = useState(false);
  const [loadingCancelar, setLoadingCancelar] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (!correoRecibido) {
      navigate("/registrarse");
      return;
    }

    sessionStorage.setItem("rocambor_correo_verificacion", correoRecibido);
  }, [correoRecibido, navigate]);

  useEffect(() => {
    if (segundosRestantes <= 0) return;

    const interval = setInterval(() => {
      setSegundosRestantes((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [segundosRestantes]);

  const formatearTiempo = (totalSegundos) => {
    const minutos = Math.floor(totalSegundos / 60);
    const segundos = totalSegundos % 60;
    return `${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;
  };

  const handleChange = (e) => {
    const { value } = e.target;

    const soloNumeros = value.replace(/\D/g, "").slice(0, 6);

    setForm({
      codigo: soloNumeros,
    });
  };

  const handleVerificar = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!correoRecibido) {
      setErrorMessage("No se encontró el correo a verificar");
      return;
    }

    if (!form.codigo.trim()) {
      setErrorMessage("Debes ingresar el código de verificación");
      return;
    }

    if (form.codigo.trim().length !== 6) {
      setErrorMessage("El código debe tener 6 dígitos");
      return;
    }

    setLoadingVerificar(true);

    const result = await verificarCodigo({
      correo: correoRecibido.trim().toLowerCase(),
      codigo: form.codigo.trim(),
    });

    setLoadingVerificar(false);

    if (!result.success) {
      setErrorMessage(result.message || "No se pudo verificar el código");
      return;
    }

    setSuccessMessage(result.message || "Cuenta verificada correctamente");
    sessionStorage.removeItem("rocambor_correo_verificacion");

    setTimeout(() => {
      navigate("/");
    }, 1200);
  };

  const handleReenviar = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    if (!correoRecibido) {
      setErrorMessage("No se encontró el correo para reenviar el código");
      return;
    }

    setLoadingReenviar(true);

    const result = await reenviarCodigo(correoRecibido.trim().toLowerCase());

    setLoadingReenviar(false);

    if (!result.success) {
      setErrorMessage(result.message || "No se pudo reenviar el código");
      return;
    }

    setSuccessMessage(result.message || "Se envió un nuevo código");
    setSegundosRestantes(TIEMPO_INICIAL);
  };

  const handleCancelarRegistro = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    if (!correoRecibido) {
      navigate("/registrarse");
      return;
    }

    setLoadingCancelar(true);

    const result = await cancelarRegistroPendiente(
      correoRecibido.trim().toLowerCase()
    );

    setLoadingCancelar(false);

    if (!result.success) {
      setErrorMessage(
        result.message || "No se pudo cancelar el registro pendiente"
      );
      return;
    }

    sessionStorage.removeItem("rocambor_correo_verificacion");
    navigate("/registrarse");
  };

  return (
    <div className="verification-container">
      <div className="verification-overlay" />

      <div className="verification-card">
        <div className="verification-left">
          <div className="verification-brand-box">
            <div className="verification-brand-icon">
              <FaShieldAlt />
            </div>
            <h1>ROCAMBOR</h1>
            <p>
              Tu cuenta está a un paso de quedar lista. Verifica tu correo para
              continuar.
            </p>
          </div>

          <div className="verification-illustration">
            <div className="verification-glow verification-glow-1"></div>
            <div className="verification-glow verification-glow-2"></div>
            <div className="verification-glow verification-glow-3"></div>
          </div>
        </div>

        <div className="verification-right">
          <div className="verification-header">
            <h2>Verificación de cuenta</h2>
            <p>
              Felicidades, se envió un código de verificación al siguiente
              correo:
            </p>
            <div className="verification-email-box">
              <FaEnvelopeOpenText />
              <span>{correoRecibido || "correo no disponible"}</span>
            </div>
          </div>

          <form className="verification-form" onSubmit={handleVerificar}>
            <div className="verification-input-group">
              <label>Código de verificación</label>
              <div className="verification-input-wrapper">
                <input
                  type="text"
                  name="codigo"
                  value={form.codigo}
                  onChange={handleChange}
                  placeholder="Ingresa el código de 6 dígitos"
                  maxLength={6}
                />
              </div>
            </div>

            {errorMessage && (
              <div className="verification-message error">{errorMessage}</div>
            )}

            {successMessage && (
              <div className="verification-message success">
                {successMessage}
              </div>
            )}

            <div className="verification-timer-box">
              <span className="verification-timer-label">
                Tiempo restante para reenviar:
              </span>
              <span className="verification-timer-value">
                {formatearTiempo(segundosRestantes)}
              </span>
            </div>

            <button
              type="submit"
              className="verification-button"
              disabled={loadingVerificar}
            >
              {loadingVerificar ? "Verificando..." : "Validar código"}
            </button>

            {segundosRestantes === 0 && (
              <button
                type="button"
                className="verification-secondary-button"
                onClick={handleReenviar}
                disabled={loadingReenviar}
              >
                <FaRedo />
                <span>
                  {loadingReenviar ? "Reenviando..." : "Reenviar código"}
                </span>
              </button>
            )}
          </form>

          <div className="verification-divider">
            <span>o</span>
          </div>

          <button
            type="button"
            className="verification-link-button"
            onClick={handleCancelarRegistro}
            disabled={loadingCancelar}
          >
            <FaArrowLeft />
            <span>
              {loadingCancelar
                ? "Cancelando..."
                : "¿Aún no deseas continuar o quieres volver? Presiona aquí"}
            </span>
          </button>

          {/* <p className="verification-login-text">
            ¿Ya verificaste tu cuenta?{" "}
            <Link to="/" className="verification-login-link">
              Ir al inicio de sesión
            </Link>
          </p> */}
        </div>
      </div>
    </div>
  );
};

export default VerificacionPage;