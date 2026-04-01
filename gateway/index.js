import express from "express";
import axios from "axios";
import cors from "cors"; // ← Agregar esta línea
import { Puertos } from "../ports.js";

const app = express();

app.use(express.json());
// Configurar CORS
app.use(cors({
    origin: true, // Permite cualquier origen (en producción especifica los dominios)
    credentials: true, // Permite cookies y auth headers
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));


app.get("/servicioA", async (req, res) => {
  const respuesta = await axios.get("http://localhost:3002/info");
  res.json(respuesta.data);
});

app.get("/servicioB", async (req, res) => {
  const respuesta = await axios.get("http://localhost:3003/info");
  res.json(respuesta.data);
});

app.listen(Puertos[0], () => {
  console.log(`✅ Gateway corriendo en puerto ${Puertos[0]}`);
});