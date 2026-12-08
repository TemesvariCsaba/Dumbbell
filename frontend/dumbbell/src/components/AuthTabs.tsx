export type AuthView = "login" | "register";

interface AuthTabsProps {
  view: AuthView;
  disabled: boolean;
  onChange: (view: AuthView) => void;
}

export function AuthTabs({ view, disabled, onChange }: AuthTabsProps) {
  return (
    <div className="auth-tabs" role="group" aria-label="Fiókműveletek">
      <button
        type="button"
        aria-pressed={view === "register"}
        disabled={disabled}
        onClick={() => onChange("register")}
      >
        Regisztráció
      </button>
      <button
        type="button"
        aria-pressed={view === "login"}
        disabled={disabled}
        onClick={() => onChange("login")}
      >
        Bejelentkezés
      </button>
    </div>
  );
}
