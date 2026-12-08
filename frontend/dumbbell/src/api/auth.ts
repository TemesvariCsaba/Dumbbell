const apiUrl = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");

export interface LoginData {
  email: string;
  jelszo: string;
}

export interface RegisterData extends LoginData {
  vezeteknev: string;
  keresztnev: string;
  telefonszam: string | null;
}

async function postAuth(endpoint: "login" | "register", data: LoginData | RegisterData) {
  let response: Response;

  try {
    response = await fetch(`${apiUrl}/api/auth/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new Error("A szerver nem válaszolt. Ellenőrizd, hogy fut-e a backend.");
  }

  return response;
}

async function readJson(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

function hasStringProperty<Key extends string>(
  value: unknown,
  key: Key,
): value is Record<Key, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    key in value &&
    typeof (value as Record<Key, unknown>)[key] === "string"
  );
}

export async function login(data: LoginData): Promise<string> {
  const response = await postAuth("login", data);
  const body = await readJson(response);

  if (response.status === 200 && hasStringProperty(body, "token") && body.token) {
    return body.token;
  }

  throw new Error(
    hasStringProperty(body, "message") ? body.message : "Sikertelen bejelentkezés.",
  );
}

export async function register(data: RegisterData): Promise<void> {
  const response = await postAuth("register", data);

  if (response.status === 201) return;

  const body = await readJson(response);
  throw new Error(
    hasStringProperty(body, "message") ? body.message : "Sikertelen regisztráció.",
  );
}
