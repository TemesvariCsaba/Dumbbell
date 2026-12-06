import jwt from "jsonwebtoken";
import config from "../app/config.ts";

export function generateToken(felhasznaloId: number,szerepkor: string): string{
    //sign letrehozza es alairja a tokent, 3 adatot adunk at, (adatok(payload), titkoskulcs, beallitasok)
    return jwt.sign(
        {
            felhasznaloId: felhasznaloId,
            szerepkor: szerepkor
        },
        config.secret,
        {
            algorithm: "HS256",
            expiresIn: "1h"
        }
    )
}
