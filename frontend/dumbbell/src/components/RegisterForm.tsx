import { useState } from "react";
import type { FormEvent } from "react";
import { register, type RegisteredProfile } from "../api/auth";
import { AuthField } from "./AuthField";


interface RegisterFormProps {
  onRegistered: (profile? : RegisteredProfile) => void;
}

export function RegisterForm({ onRegistered }: RegisterFormProps) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const fields = new FormData(event.currentTarget);
    const datas = {
       vezeteknev : String(fields.get("vezeteknev")).trim(),
       keresztnev : String(fields.get("keresztnev")).trim(),
       email : String(fields.get("email")).trim(),
       jelszo : String(fields.get("jelszo")),
       telefonszam : String(fields.get("telefonszam")).trim() || null
    }
    

    if (!datas.vezeteknev || !datas.keresztnev) {
      setError("Add meg a vezetékneved és a keresztneved.");
      return;
    }

    if (datas.jelszo !== fields.get("jelszoIsmet")) {
      setError("A két jelszó nem egyezik.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const newcomer = await register(datas)
      onRegistered(newcomer);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Sikertelen regisztráció.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
    <form method="post" onSubmit={handleSubmit}>
      <h1>Hozd létre a fiókod</h1>
      <p className="intro register-intro">Regisztrálj néhány egyszerű lépésben.</p>
      <fieldset className="register-fields" disabled={loading}>
     <div>
      <label >
        Vezetéknév
        <input name="vezeteknev" autoComplete="family-name" maxLength={50} required />
      </label>
      <label >
        Keresztnév
        <input name="keresztnev" autoComplete="given-name" maxLength={50} required />
      </label>
      <label >
        E-mail cím
        <input name="email" type="email" autoComplete="username" maxLength={255} required />
      </label>
      <label >
        Telefonszám (opcionáis)
        <input name="telefonszám" type="tel" autoComplete="tel" maxLength={20} required />
      </label>
      <AuthField name="jelszo" label="jelszo" newPassword/>
      <AuthField name="jelszoIsmet" label="jelszó ismét" newPassword/>
     </div>
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="primary" type="submit">
            {loading ? "Regisztráció folyamatban…" : "Fiók létrehozása"}
          </button>

     
      <p className="switch">
        Van már fiókod?{" "}
        <button type="button" disabled={loading} onClick={() =>onRegistered()}>Jelentkezz be</button>
        </p>
                </fieldset>
       </form>
    </>
  );
}
