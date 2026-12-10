interface AuthTabsProps {
  registered:boolean;
  onChange: () => void;
}

export function AuthTabs({ registered, onChange }: AuthTabsProps) {
  return (
    <div className="auth-tabs" role="group" aria-label="Fiókműveletek">
      <button
        type="button"
        aria-pressed={registered}
        disabled={registered}
        onClick={onChange}
      >
        Regisztráció
      </button>
      <button
        type="button"
        aria-pressed={registered}
        disabled={!registered}
        onClick={onChange}
      >
        Bejelentkezés
      </button>
    </div>
  );
}
