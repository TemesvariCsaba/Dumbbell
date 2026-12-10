import {jwtDecode} from "jwt-decode";

const apiUrl = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");

export interface RegisteredProfile{ 
  vezeteknev: string; 
  keresztnev: string; 
  email: string; 
}

interface RegisterData extends RegisteredProfile { 
  jelszo: string;
  telefonszam: string | null; 
} 

interface TokenData{
  felhasznaloId:number;
  szerepkor:string;
  exp:number; //token lejarata
}

export interface LoggedInProfile extends TokenData{
  token:string
}


async function postAuth(endpoint: "login" | "register", data: Object, successCode:number) {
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
  if(response.status != successCode){
    const err = await response.json().catch(()=>null)
    const errMessage = typeof err?.message === "string" ? err.message : "sikertelen kérés a szerverhez";
    throw new Error(errMessage)
  }

  return response;
}

export async function logIn(email:string, password:string):Promise<LoggedInProfile>{
  const response = await postAuth("login", {email,password}, 200);
  const data = await response.json().catch(()=>null)
  if(typeof data?.token !== "string" || !data.token){
    throw new Error("A szerver válaszából hiányzik a belépési token")
  }
  let profile : TokenData;
  try{
    profile = jwtDecode<TokenData>(data.token)
  }catch{
    throw new Error("A szervertől kapott token nem olvasható")
  }
  if (!Number.isInteger(profile?.felhasznaloId) || typeof profile.szerepkor !== "string" || !Number.isFinite(profile.exp)) { 
    throw new Error("Hiányos fiókadatok érkeztek a szervertől."); 
  } 
  if (profile.exp * 1000 <= Date.now()) { // A JWT masodpercben, a bongeszo oraja ezredmasodpercben szamol.
    throw new Error("A bejelentkezés lejárt. Jelentkezz be újra."); 
  }
  return { ...profile, token: data.token }; 
}

export async function register(adatok: RegisterData): Promise<RegisteredProfile> { 
  const response = await postAuth("register", adatok, 201); 
  const tag: RegisteredProfile | null = await response.json().catch(() => null); 
  if (typeof tag?.email !== "string" || typeof tag.vezeteknev !== "string" || typeof tag.keresztnev !== "string") { 
    throw new Error("A regisztrációs válaszból hiányzik a mentett név vagy e-mail-cím."); 
  } 
  return tag; 
} 
