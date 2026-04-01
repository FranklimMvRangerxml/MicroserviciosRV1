import express from "express";
import { Puertos } from "../ports.js";

const app = express();
app.use(express.json());

app.get("/info", (req, res) => {
  res.json({ servicio: "B", puerto: 3002 });
});

app.listen(Puertos[2], () => {
console.log(`✅ Gateway corriendo en puerto ${Puertos[2]}`);
});
