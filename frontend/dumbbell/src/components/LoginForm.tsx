import { useState } from "react";
import type { FormEvent } from "react";
import { login } from "../api/auth";
import { AuthField } from "./AuthField";
import { AuthTabs } from "./AuthTabs";
import type { AuthView } from "./AuthTabs";

interface LoginFormProps {
  initialEmail: string;
  onLogin: (token: string) => void;
  onViewChange: (view: AuthView) => void;
}

export function LoginForm({ initialEmail, onLogin, onViewChange }: LoginFormProps) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const fields = new FormData(event.currentTarget);
    setError("");
    setLoading(true);

    try {
      const token = await login({
        email: String(fields.get("email")).trim(),
        jelszo: String(fields.get("jelszo")),
      });
      onLogin(token);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Sikertelen bejelentkezés.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1 className="login-title">
        <span className="login-title-default">Jelentkezz be a fiókodba</span>
        <span className="login-title-tablet">Üdv újra!</span>
      </h1>
      <p className="intro login-intro">
        <span className="login-title-default">Örülünk, hogy újra itt vagy!</span>
        <span className="login-title-tablet">Jelentkezz be a fiókodba</span>
      </p>
      <AuthTabs view="login" disabled={loading} onChange={onViewChange} />
      <form method="post" onSubmit={handleSubmit}>
        <fieldset disabled={loading}>
          <AuthField
            label="E-mail-cím"
            name="email"
            type="email"
            autoComplete="username"
            defaultValue={initialEmail}
            maxLength={255}
            required
          />
          <AuthField
            label="Jelszó"
            name="jelszo"
            type="password"
            autoComplete="current-password"
            maxLength={128}
            required
          />
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="primary" type="submit">
            {loading ? "Bejelentkezés…" : "Bejelentkezés"}
          </button>
        </fieldset>
      </form>
      <p className="switch">
        Még nincs fiókod?{" "}
        <button type="button" disabled={loading} onClick={() => onViewChange("register")}>Regisztrálj</button>
      </p>
    </>
  );
}
