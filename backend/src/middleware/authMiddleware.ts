import type { Request, Response, NextFunction } from "express";
import type { RowDataPacket } from "mysql2";
import type { JwtPayload } from "jsonwebtoken";
import { conn } from "../app/db.ts";
import { verifyToken } from "../utils/jwt.ts";

export const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    //Token lekerese
    const token = req.headers["x-access-token"]

    if(typeof token !== "string" || !token.trim()){
        res.status(401).json({message: "Hiányzó token!"})
        return
    }

    let decodedToken: JwtPayload

    //token ellenorzese
    try{
        decodedToken = verifyToken(token)
    } catch{
        res.status(401).json({message: "Érvénytelen vagy lejárt token!"})
        return
    }
    
    //Felhasznalo ellenorzese az adatbazisban
    try{
        const [sorok] = await conn.execute<RowDataPacket[]>(
            `SELECT
                felhasznalo_id,
                szerepkor,
                aktiv
            FROM felhasznalo
            WHERE felhasznalo_id = ?`,
            [decodedToken.felhasznaloId]
        )

        const felhasznalo = sorok[0]
        if(!felhasznalo){
            res.status(401).json({message: "A felhasználó nem található!"})
            return
        }

        if(!felhasznalo.aktiv){
            res.status(403).json({message: "A felhasználói fiók inaktív!"})
            return
        }

        //Hitelesitett felhasznalo adatinak tarolasa
        res.locals.auth = {
            felhasznaloId: felhasznalo.felhasznalo_id,
            szerepkor: felhasznalo.szerepkor
        }

    } catch(error){
        console.error(error)
        res.status(500).json({message: "Szerverhiba!"})
        return
    }

    next()
    
}

