import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "./loginPage.css";
import { loginInitialState } from "../models/loginInitialState";
import { loginUser } from "../services/login.service";
import LoginForm from "../component/LoginForm";

const LoginPage = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState(loginInitialState);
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
    if (!form.usuario.trim()) {
      setErrorMessage("Debes ingresar tu correo o nickname");
      return false;
    }

    if (!form.contrasena.trim()) {
      setErrorMessage("Debes ingresar tu contraseña");
      return false;
    }

    if (form.contrasena.trim().length < 6) {
      setErrorMessage("La contraseña debe tener al menos 6 caracteres");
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
      usuario: form.usuario.trim(),
      contrasena: form.contrasena.trim(),
    };

    const result = await loginUser(payload);

    setLoading(false);

    if (!result.success) {
      setErrorMessage(result.message || "No se pudo iniciar sesión");
      return;
    }

    if (result.data?.id) {
  sessionStorage.setItem("rocambor_user_id", String(result.data.id));
}

    setSuccessMessage(result.message || "Inicio de sesión correcto");

    sessionStorage.setItem("rocambor_auth", "true");
    sessionStorage.setItem("rocambor_usuario", form.usuario.trim());

    if (form.recordarme) {
      localStorage.setItem("rocambor_recordarme", form.usuario.trim());
    } else {
      localStorage.removeItem("rocambor_recordarme");
    }

    navigate("/menu-juego");
  };

  const entrarComoInvitado = () => {
    sessionStorage.setItem("rocambor_guest", "true");
    navigate("/menu-juego");
  };

  return (
    <LoginForm
      form={form}
      showPassword={showPassword}
      loading={loading}
      errorMessage={errorMessage}
      successMessage={successMessage}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onTogglePassword={() => setShowPassword(!showPassword)}
      onGuest={entrarComoInvitado}
    />
  );
};

export default LoginPage;