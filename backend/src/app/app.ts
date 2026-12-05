import express from "express";
import router from "../routes/routes.ts";
import cors from "cors";

const app = express();

// JSON és űrlapadatok feldolgozása
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Frontend kommunikáció engedélyezése
app.use(cors({origin: "*"}));

// Routerek bekötése
app.use("/", router);

export default app;