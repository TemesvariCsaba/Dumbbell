import { useState } from "react";
import { LoginForm } from "./components/LoginForm";
import { RegisterForm } from "./components/RegisterForm";

import type { AuthView } from "./components/AuthTabs";
import logo from "./assets/logo.png";
import desktopLogo from "./assets/logo-desktop.png";
import dumbbell from "./assets/dumbbell.png";

export default function App() {
  const [view, setView] = useState<AuthView>("login");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [token, setToken] = useState<string | null>(null);

  function switchView(nextView: AuthView) {
    if (view === nextView) return;
    setRegisteredEmail("");
    setView(nextView);
  }

  function handleRegistered(email: string) {
    setRegisteredEmail(email);
    setView("login");
  }

  function handleLogout() {
    setToken(null);
    setRegisteredEmail("");
    setView("login");
  }

  return (
    <>
      <header className="brand">
        <picture>
          <source media="(min-width: 992px)" srcSet={desktopLogo} />
          <img src={logo} alt="Dumbbell" width={142} height={25} />
        </picture>
      </header>
      <main className="layout">
        <div className="auth-art" aria-hidden="true">
          <span>Dumbbell</span>
          <img src={dumbbell} alt="" width={697} height={457} />
        </div>
        <div className="auth-card">
          {token ? (
            <section aria-label="Fiók">
              <h1>Sikeres bejelentkezés</h1>
              <p className="intro" role="status">Bejelentkeztél a Dumbbell-fiókodba.</p>
              <button type="button" className="primary" onClick={handleLogout}>Kijelentkezés</button>
            </section>
          ) : view === "login" ? (
            <>
              {registeredEmail && (
                <p className="notice success" role="status">Sikeres regisztráció. Most már bejelentkezhetsz.</p>
              )}
              <LoginForm
                initialEmail={registeredEmail}
                onLogin={setToken}
                onViewChange={switchView}
              />
            </>
          ) : (
            <RegisterForm onRegistered={handleRegistered} onViewChange={switchView} />
          )}
        </div>
      </main>
    </>
  );
}
