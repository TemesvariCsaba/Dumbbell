import dotenv from "dotenv";

dotenv.config();

class Config {
    secret: string;
    db: any;

    constructor() {
        this.db = {
            host: process.env.DB_HOST || "localhost",
            user: process.env.DB_USER || "root",
            password: process.env.DB_PASSWORD || "jelszo",
            database: process.env.DB_NAME || "db_dumbell",

            // RSA nyilvános kulcs lekérésének engedélyezése
            // Kizárólag helyi fejlesztéshez
            allowPublicKeyRetrieval: true
        };

        if (!process.env.JWT_SECRET) {
            throw new Error("Hiányzik a JWT_SECRET!");
        }

        this.secret = process.env.JWT_SECRET;
    }
}

const config = new Config();

export default config;