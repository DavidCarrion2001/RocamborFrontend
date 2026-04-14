import { Link } from "react-router-dom";
import { FaEnvelope, FaLock, FaGamepad, FaEye, FaEyeSlash } from "react-icons/fa";

const LoginForm = ({
  form,
  showPassword,
  loading,
  errorMessage,
  successMessage,
  onChange,
  onSubmit,
  onTogglePassword,
  onGuest,
}) => {
  return (
    <div className="login-container">
      <div className="login-overlay" />

      <div className="login-card">
        <div className="login-left">
          <div className="brand-box">
            <div className="brand-icon">
              <FaGamepad />
            </div>
            <h1>ROCAMBOR</h1>
            <p>Bienvenido al juego de cartas donde cada partida cuenta.</p>
          </div>

          <div className="login-illustration">
            <div className="glow glow-1"></div>
            <div className="glow glow-2"></div>
            <div className="glow glow-3"></div>
          </div>
        </div>

        <div className="login-right">
          <div className="login-header">
            <h2>Iniciar sesión</h2>
            <p>Ingresa con tu correo o nickname para continuar</p>
          </div>

          <form className="login-form" onSubmit={onSubmit}>
            <div className="input-group">
              <label>Correo o nickname</label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <FaEnvelope />
                </span>
                <input
                  type="text"
                  name="usuario"
                  value={form.usuario}
                  onChange={onChange}
                  placeholder="Ingresa tu correo o nickname"
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="input-group">
              <label>Contraseña</label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <FaLock />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="contrasena"
                  value={form.contrasena}
                  onChange={onChange}
                  placeholder="Ingresa tu contraseña"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={onTogglePassword}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {errorMessage && <div className="login-message error">{errorMessage}</div>}
            {successMessage && <div className="login-message success">{successMessage}</div>}

            <div className="login-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  name="recordarme"
                  checked={form.recordarme}
                  onChange={onChange}
                />
                <span>Recordarme</span>
              </label>

              <a href="#" className="forgot-link">
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? "Ingresando..." : "Ingresar al juego"}
            </button>

            {/* <button
              type="button"
              className="guest-button"
              onClick={onGuest}
              disabled={loading}
            >
              Entrar como invitado
            </button> */}
          </form>

          <div className="divider">
            <span>o</span>
          </div>

          <p className="register-text">
            ¿No tienes cuenta?{" "}
            <Link to="/registrarse" className="register-link">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;