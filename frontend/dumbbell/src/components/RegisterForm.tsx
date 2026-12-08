import { useState } from "react";
import type { FormEvent } from "react";
import { register } from "../api/auth";
import { AuthField } from "./AuthField";
import { AuthTabs } from "./AuthTabs";
import type { AuthView } from "./AuthTabs";

interface RegisterFormProps {
  onRegistered: (email: string) => void;
  onViewChange: (view: AuthView) => void;
}

export function RegisterForm({ onRegistered, onViewChange }: RegisterFormProps) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const fields = new FormData(event.currentTarget);
    const vezeteknev = String(fields.get("vezeteknev")).trim();
    const keresztnev = String(fields.get("keresztnev")).trim();
    const email = String(fields.get("email")).trim();
    const jelszo = String(fields.get("jelszo"));
    const telefonszam = String(fields.get("telefonszam")).trim() || null;

    if (!vezeteknev || !keresztnev) {
      setError("Add meg a vezetékneved és a keresztneved.");
      return;
    }

    if (jelszo !== fields.get("jelszoIsmet")) {
      setError("A két jelszó nem egyezik.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      await register({ vezeteknev, keresztnev, email, jelszo, telefonszam });
      onRegistered(email);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Sikertelen regisztráció.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Hozd létre a fiókod</h1>
      <p className="intro register-intro">Regisztrálj néhány egyszerű lépésben.</p>
      <AuthTabs view="register" disabled={loading} onChange={onViewChange} />
      <form method="post" onSubmit={handleSubmit}>
        <fieldset className="register-fields" disabled={loading}>
          <AuthField label="Vezetéknév" name="vezeteknev" autoComplete="family-name" maxLength={50} required />
          <AuthField label="Keresztnév" name="keresztnev" autoComplete="given-name" maxLength={50} required />
          <AuthField label="E-mail-cím" name="email" type="email" autoComplete="username" maxLength={255} required />
          <AuthField label="Telefonszám (opcionális)" name="telefonszam" type="tel" autoComplete="tel" maxLength={20} />
          <AuthField
            label="Jelszó"
            hint="8–128 karakter"
            name="jelszo"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
          />
          <AuthField
            label="Jelszó ismét"
            name="jelszoIsmet"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
          />
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="primary" type="submit">
            {loading ? "Regisztráció folyamatban…" : "Fiók létrehozása"}
          </button>
        </fieldset>
      </form>
      <p className="switch">
        Van már fiókod?{" "}
        <button type="button" disabled={loading} onClick={() => onViewChange("login")}>Jelentkezz be</button>
      </p>
    </>
  );
}
