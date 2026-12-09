import jwt from "jsonwebtoken";
import config from "../app/config.ts";
import type { JwtPayload } from "jsonwebtoken";

export type Szerepkor = "TAG" | "RECEPCIOS" | "ADMIN";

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

//Token ellenorzese
export function verifyToken(token: string): JwtPayload{
    const decodedToken = jwt.verify(token, config.secret, {algorithms: ["HS256"]})

     if(
        typeof decodedToken === "string" ||
        typeof decodedToken.felhasznaloId !== "number" ||
        !Number.isInteger(decodedToken.felhasznaloId) ||
        decodedToken.felhasznaloId <= 0 ||
        typeof decodedToken.exp !== "number" ||
        (
            decodedToken.szerepkor !== "TAG" &&
            decodedToken.szerepkor !== "RECEPCIOS" &&
            decodedToken.szerepkor !== "ADMIN"
        )
    ){
        throw new Error("Érvénytelen token!")
    }
    return decodedToken
}