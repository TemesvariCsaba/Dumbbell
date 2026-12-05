import app from "./app.ts";
import dotenv from "dotenv";
import {conn} from "./db.ts"

dotenv.config()

const PORT = Number(process.env.PORT) || 3000

//Db kapcsolat ellenorzese
await conn.ping()
console.log("Sikeres adatbázis kapcsolat")

//Express szerver elinditas
app.listen(PORT, () => {
    console.log(`Fut a szerver a ${PORT}-es porton!`)
});