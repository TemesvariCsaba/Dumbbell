import { useState } from "react";
import type { FormEvent } from "react";
import { logIn , type RegisteredProfile, type LoggedInProfile} from "../api/auth";
import { AuthField } from "./AuthField";
import { AuthTabs } from "./AuthTabs";

interface LoginFormProps {
  newcomer : RegisteredProfile | null
  onLogin: (profile : LoggedInProfile) => void;
  onRegister: () => void;
}

export function LoginForm({newcomer, onLogin, onRegister }: LoginFormProps) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("jelszo") ?? "")
    setError("");
    setLoading(true);

    try {
      const profile = await logIn(email, password);
      onLogin(profile);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Sikertelen bejelentkezés.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
    <form method="post" onSubmit={handleSubmit}>
      {newcomer && (
        <p className="success" role="status">Sikeres regisztráció, {newcomer.vezeteknev} {newcomer.keresztnev}! </p>
      )}
      <h1 className="login-title">
        <span className="login-title-default">Jelentkezz be a fiókodba</span>
        <span className="login-title-tablet">Üdv újra!</span>
      </h1>
      <p className="intro login-intro">
        <span className="login-title-default">Örülünk, hogy újra itt vagy!</span>
        <span className="login-title-tablet">Jelentkezz be a fiókodba</span>
      </p>
      <fieldset disabled={loading}>
          <AuthTabs registered={false} onChange={onRegister}/>
          <div className="fields">
            <label className="field">E-mail cím
              <input name="email" type="email" autoComplete="username" defaultValue={newcomer?.email ?? ""} maxLength={255} required />
            </label>
          <AuthField name="jelszo" label="jelszo"/>
          </div>
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="primary" type="submit">
            {loading ? "Bejelentkezés…" : "Bejelentkezés"}
          </button>
          <p className="switch">
        Még nincs fiókod?{" "}
        <button type="button" onClick={onRegister}>Regisztrálj</button>
          </p>
        </fieldset>
      </form>
    </>
  );
}
