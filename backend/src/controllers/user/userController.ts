import type { Request, Response } from "express";
import { FelhasznaloManager, FelhasznaloHiba } from "./userManager.ts";
import type { JwtPayload } from "jsonwebtoken";

const felhasznaloManager = new FelhasznaloManager()

//A kozos hibakezeles
function hibavalasz(response: Response, error: unknown): Response{

    //A managerben letrehozott sajat hibakivetelek
    if(error instanceof FelhasznaloHiba){
        return response.status(error.statusz).json({message: error.message})
    }

    //Mar letezo email design pattern alapjan szurjuk
    if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "ER_DUP_ENTRY"
    ){
        return response.status(409).json({message: "Az email-cím már foglalt!"})
    }

    //Varatlan szerverhiba
    console.error(error)

    return response.status(500).json({
        message: "Szerverhiba!"
    })
}

//Nyilvanos POST/api/auth/register
export const register = async(request: Request, response: Response): Promise<Response> =>{
    
    try{
        const felhasznalo = await felhasznaloManager.regisztracio(request.body ?? {})
        return response.status(201).json(felhasznalo)
    } catch (error: unknown){
        return hibavalasz(response, error)
    }
}

//Nyilvanos POST/api/auth/login
export const login = async(request: Request, response: Response): Promise<Response> =>{
    const {email, jelszo} = request.body ?? {}

    //Berkezo adatok ellenorzese
    if (
        typeof email !== "string" ||
        typeof jelszo !== "string" ||
        !email.trim() ||
        !jelszo ||
        email.trim().length > 255 ||
        jelszo.length > 128
    ){
        return response.status(400).json({message: "Hiányos vagy hibás adatok!"})
    }

    try{
        const token: string = await felhasznaloManager.bejelentkezes(email, jelszo)
        return response.status(200).json({token})
    } catch (error: unknown){
        return hibavalasz(response, error)
    }
}

//TAG, RECEPCIOS, ADMIN
export const sajatProfil  = async(request: Request, response: Response): Promise<Response> =>{
    const auth: JwtPayload | undefined = response.locals.auth

    if(!auth){
        return response.status(401).json({message: "Nincsen bejelentkezve!"})
    }

    try{
        const felhasznalo  = await felhasznaloManager.sajatProfil(auth.felhasznaloId)
        return response.status(200).json(felhasznalo)

    } catch(error: unknown){
        return hibavalasz(response, error)
    }

}