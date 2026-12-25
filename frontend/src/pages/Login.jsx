import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { MailIcon } from "../components/ui/Icons";
import { useAuth } from "../hooks/useAuth";
import { validateLogin } from "../utils/validators";

const REMEMBER_EMAIL_KEY = "deskflow_remembered_email";

function loadRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) || "";
  } catch {
    return "";
  }
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const registeredEmail = location.state?.email || "";
  const showRegisteredSuccess = Boolean(location.state?.registered);
  const savedEmail = loadRememberedEmail();

  const [form, setForm] = useState({
    email: registeredEmail || savedEmail,
    password: "",
    remember: !registeredEmail && Boolean(savedEmail),
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, type, value, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const cleanEmail = form.email.trim();
      await login({
        email: cleanEmail,
        password: form.password,
        remember: form.remember,
      });
      try {
        if (form.remember) {
          localStorage.setItem(REMEMBER_EMAIL_KEY, cleanEmail);
        } else {
          localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // Ignore storage errors (e.g. private browsing restrictions)
      }
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setServerError(err.message || "Failed to sign in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to your DeskFlow account"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-brand-600 hover:text-brand-700"
          >
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {showRegisteredSuccess && !serverError && (
          <Alert type="success">
            Account created successfully. Please sign in.
          </Alert>
        )}
        <Alert type="error">{serverError}</Alert>

        <Input
          id="email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@company.com"
          autoComplete="email"
          leftIcon={<MailIcon />}
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <PasswordInput
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 text-slate-600">
            <input
              type="checkbox"
              name="remember"
              checked={form.remember}
              onChange={handleChange}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span>Remember me</span>
          </label>
          <Link
            to="/forgot-password"
            className="font-medium text-brand-600 hover:text-brand-700"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" disabled={submitting} className="mt-1 w-full">
          {submitting ? "Signing In..." : "Sign In"}
        </Button>
      </form>
    </AuthCard>
  );
}
