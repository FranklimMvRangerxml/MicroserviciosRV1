import mysql from "mysql2/promise";
import { envAnonimo } from "./anonimous.js";

export const db = mysql.createPool({
  host: envAnonimo[0].host,
  user: envAnonimo[0].usr,
  password: envAnonimo[0].pw,
  database: envAnonimo[0].db,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

console.log("✅ Pool MySQL inicializado");
