import mysql from "mysql2/promise";
import config from "./config.ts";
import type { Connection } from "mysql2/promise";

export const conn: Connection = await mysql.createConnection(config.db);