import { conn } from "../../app/db.ts";
import { hashPassword, verifyPassword } from "../../utils/password.ts";
import { generateToken } from "../../utils/jwt.ts";
import type { RowDataPacket, ProcedureCallPacket } from "mysql2";

export interface IFelhasznalo{
    felhasznaloId: number
    vezeteknev: string
    keresztnev: string
    email: string
    jelszo?: string
    telefonszam: string | null
    szerepkor: string
    aktiv: boolean
    letrehozva: Date
    profilkepUrl: string | null
}

//Adatbazis interfacek:

//Regisztraciokor visszakapott adatsor
export interface IRegisztraltSor extends RowDataPacket{
    felhasznalo_id: number
}

//Bejelentkezeskor visszakapott adatsor
export interface IBejelentkezesSor extends RowDataPacket{
    felhasznalo_id: number
    jelszo_hash: string
    szerepkor: string
    aktiv: number
}

//Teljes publikus felhasznalo adatsor
export interface IFelhasznaloSor extends RowDataPacket {
    felhasznalo_id: number
    vezeteknev: string
    keresztnev: string
    email: string
    telefonszam: string | null
    szerepkor: string
    aktiv: number
    letrehozva: Date
    profilkep_url: string | null
}

export class Felhasznalo{
    private felhasznaloId: number
    private vezeteknev: string
    private keresztnev: string
    private email: string
    private telefonszam: string | null
    private szerepkor: string
    private aktiv: boolean
    private letrehozva: Date
    private profilkepUrl: string | null

    constructor(adatok: Partial<IFelhasznalo> = {}){
        this.felhasznaloId = adatok.felhasznaloId ?? 0
        this.vezeteknev = adatok.vezeteknev ?? ""
        this.keresztnev = adatok.keresztnev ?? ""
        this.email = adatok.email ?? ""
        this.telefonszam = adatok.telefonszam ?? null
        this.szerepkor = adatok.szerepkor ?? "TAG"
        this.aktiv = adatok.aktiv ?? true
        this.letrehozva = adatok.letrehozva ?? new Date()
        this.profilkepUrl = adatok.profilkepUrl ?? null
    }

    toJSON(): IFelhasznalo{
        return{
            felhasznaloId: this.felhasznaloId,
            vezeteknev: this.vezeteknev,
            keresztnev: this.keresztnev,
            email: this.email,
            telefonszam: this.telefonszam,
            szerepkor: this.szerepkor,
            aktiv: this.aktiv,
            letrehozva: this.letrehozva,
            profilkepUrl: this.profilkepUrl
        }
    }

    get(): boolean{
        return this.aktiv;
    }

    set(value: boolean){
        this.aktiv = value
    }
}

//Sajat hibaosztaly
export class FelhasznaloHiba extends Error{
    constructor(public statusz: number, uzenet:string){
        super(uzenet) //igy nem csak uzit hanem statuszkodot is meg tudok adni
    }
}

//Uzleti logika:

export class FelhasznaloManager{
    //Post /api/auth/register

    //Regisztracio:
    async regisztracio(adatok: Partial<IFelhasznalo>): Promise<IFelhasznalo>{
        const {
            vezeteknev,
            keresztnev,
            email,
            jelszo,
            telefonszam
        } = adatok

        //kotelezo adatok ellenorzese

        if(
            typeof vezeteknev !== "string" ||
            typeof keresztnev !== "string" ||
            typeof email !== "string" ||
            typeof jelszo !== "string" ||
            !vezeteknev.trim() ||
            !keresztnev.trim()
        ){
            throw new FelhasznaloHiba(400, "Hiányos adatok!")
        }
        
        if(
            vezeteknev.trim().length > 50 ||
            keresztnev.trim().length > 50 ||
            email.trim().length > 255 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || //regex hogy jo e a formatum
            jelszo.length < 8 ||
            jelszo.length > 128 ||
            (
                telefonszam != null &&
                (
                    typeof telefonszam !== "string" ||
                    telefonszam.length > 20
                )
            )
        ) {
            throw new FelhasznaloHiba(400, "Érvénytelen adatok!")
        }
        
        //Jelszo hashelese
        const hash: string = await hashPassword(jelszo)

        //jon a tarolt eljaras hivasa korabbrol
        const [eredmeny] = await conn.execute<ProcedureCallPacket<IRegisztraltSor[]>>(
            "CALL tag_letrehozasa(?, ?, ?, ?, ?)",
            [
                vezeteknev.trim(),
                keresztnev.trim(),
                email.trim().toLowerCase(),
                hash,
                telefonszam ?? null
            ]
        )

        // A CALL első eredményhalmazának első sora tartalmazza a létrehozott tag adatait
        const regisztraltSor = eredmeny[0][0]
        if (!regisztraltSor) {
            throw new Error("Sikertelen regisztráció!")
        }
        const felhasznaloId: number = regisztraltSor.felhasznalo_id

         //A letrehozott felhasznalo adatinak lekerese
        const [sorok] = await conn.execute<IFelhasznaloSor[]>(
            `SELECT
                felhasznalo_id,
                vezeteknev,
                keresztnev,
                email,
                telefonszam,
                szerepkor,
                aktiv,
                letrehozva,
                profilkep_url
            FROM felhasznalo
            WHERE felhasznalo_id = ?`,
            [felhasznaloId]
        )
        
        const sor = sorok[0]
        if(!sor){
            throw new Error("A felhasználó nem található");
        }

        const felhasznalo = new Felhasznalo({
            felhasznaloId: sor.felhasznalo_id,
            vezeteknev: sor.vezeteknev,
            keresztnev: sor.keresztnev,
            email: sor.email,
            telefonszam: sor.telefonszam,
            szerepkor: sor.szerepkor,
            aktiv: Boolean(sor.aktiv),
            letrehozva: sor.letrehozva,
            profilkepUrl: sor.profilkep_url
        })

        return felhasznalo.toJSON()
    }

    async bejelentkezes(email: string, jelszo: string): Promise<string>{

        //Tarolt eljarassal email alapjan lekerem a felhasznalot az emailje alapjan
        const [eredmeny] = await conn.execute<ProcedureCallPacket<IBejelentkezesSor[]>>
        (
            "CALL felhasznalo_email_alapjan(?)",
            [email.trim().toLowerCase()]
        )

        const felhasznalo = eredmeny[0][0]

        //Ellenorzes, hogy letezik e a felhasznalo
        if(!felhasznalo){
            throw new FelhasznaloHiba(401, "Hibás email vagy jelszó!")
        }

        //Jelszo ellenorzese
        const helyesJelszo: boolean = await verifyPassword(jelszo, felhasznalo.jelszo_hash)

        if(!helyesJelszo){
            throw new FelhasznaloHiba(401, "Hibás email vagy jelszó!")
        }

        if(!felhasznalo.aktiv){
            throw new FelhasznaloHiba(403, "A felhasználói fiók inaktív")
        }

        //JWT token generalas
        return generateToken(felhasznalo.felhasznalo_id, felhasznalo.szerepkor)
    }

    async sajatProfil(id: number): Promise<IFelhasznalo>{
        const [sorok] = await conn.execute<RowDataPacket[]>(
            `SELECT
                felhasznalo_id,
                vezeteknev,
                keresztnev,
                email,
                telefonszam,
                szerepkor,
                aktiv,
                letrehozva,
                profilkep_url
            FROM felhasznalo
            WHERE felhasznalo_id = ? `,
            [id]
        )

        const sor = sorok[0]
        if(!sor){
            throw new FelhasznaloHiba(404, "A felhasználó nem található")
        }

        const felhasznalo = new Felhasznalo({
            felhasznaloId: sor.felhasznalo_id,
            vezeteknev: sor.vezeteknev,
            keresztnev: sor.keresztnev,
            email: sor.email,
            telefonszam: sor.telefonszam,
            szerepkor: sor.szerepkor,
            aktiv: Boolean(sor.aktiv),
            letrehozva: sor.letrehozva,
            profilkepUrl: sor.profilkep_url
        })

        return felhasznalo.toJSON()
    }
}