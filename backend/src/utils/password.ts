import * as argon2 from "argon2";

//A felhasznalo jelszavanak hashelese: Parameternek jelszo, returnoli a hash erteket
//Regisztraciokor hasznosul

export async function hashPassowrd(jelszo: string): Promise<string> {
    return await argon2.hash(jelszo, {
        type: argon2.argon2id, //argon2id algoritmust hasznal
        memoryCost: 19456, //hasheles memoria igenye -> KiB ben (19MiB)
        timeCost: 2, //a memoria feldolgozasanak iteracioszama
        parallelism: 1 //parhuzamos szamitasi savok szama
    });
}

//Bejelentkezesnel hasznosul
export async function verifyPassword(jelszo: string, hash: string): Promise<boolean> {
    return await argon2.verify(hash, jelszo)    
}