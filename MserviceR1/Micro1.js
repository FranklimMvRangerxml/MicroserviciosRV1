import express from "express";
import session from "express-session";
import { RouterS1 } from "./router.js";
import { Puertos } from "../ports.js";
import cors from"cors"
const app = express();


app.use(express.json());
app.use(cors({
    origin: true, // Permite cualquier origen (en producción especifica los dominios)
    credentials: true, // Permite cookies y auth headers
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
// Middleware para parsear URL-encoded
app.use(express.urlencoded({ extended: true }));

// Configuración de sesiones
app.use(session({
  secret: "tu-clave-secreta-aqui", // Cambia esto por una clave segura
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // Cambia a true si usas HTTPS
    maxAge: 1000 * 60 * 60 * 24 // 24 horas
  }
}));

app.use("/", RouterS1);

app.listen(Puertos[1], () => {
  console.log(`✅ Gateway corriendo en puerto ${Puertos[1]}`);
});