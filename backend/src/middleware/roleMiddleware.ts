import type { Request, Response, NextFunction } from "express";
import type { JwtPayload } from "jsonwebtoken";
import type { Szerepkor } from "../utils/jwt.ts";

export function authorize(szerepkorok: Szerepkor[]){
    return(req: Request, res: Response, next: NextFunction): void  => {
        const auth: JwtPayload | undefined = res.locals.auth

        //Bejelentkezes ellenorzese
        if(!auth){
            res.status(401).json({message: "Nincsen bejelentkezve!"})
            return
        }

        //Jogosultsag ellenorzese
        if(!szerepkorok.includes(auth.szerepkor)){
            res.status(403).json({message: "Nincsen megfelelő jogosultság"})
            return
        }

        next()
    }
}