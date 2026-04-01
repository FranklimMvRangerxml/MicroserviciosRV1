// router.js
import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { adduser, vista1, vista2 } from "./controllers/add.controller.js";
import { Login2 } from "./controllers/LogoOpen.js";
import { Ingreso } from "./controllers/ingreso.controller.js";
import { decryptJSON } from "./crypto/crypto256.js";
import { CrearHorario, deleteHOario, editarHorario, VerHOrarios } from "./controllers/horario.controller.js";
    

export const RouterS1 = express.Router();

// Para obtener __dirname en ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Crear carpeta uploads si no existe
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('✅ Carpeta uploads creada:', uploadsDir);
}

// Configurar multer para manejar archivos
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        // Nombre único para evitar conflictos
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({ 
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten imágenes (JPEG, PNG, GIF)'), false);
        }
    }
});

// Middleware de logs para debug
const logRequest = (req, res, next) => {
    console.log('📨 Request recibido:');
    console.log('   Método:', req.method);
    console.log('   URL:', req.url);
    console.log('   Archivo:', req.file ? req.file.originalname : 'Ninguno');
    console.log('   Body:', req.body);
    next();
};

// Validacion de ruta verificada
const segurity360 = async (req, res, next) => {
    const { mrx } = req.params;
   
    if (mrx !== "qwertyuiop" ) {
        return res.status(400).json({ mensaje: "No válido" });
    }

    console.log("✅ Middleware ejecutado");
    req.valorMiddleware = "Hola desde el middleware ✅";
    next();
};


// Validacion de ruta verificada
const segurity361 = async (req, res, next) => {
    const {adm} = req.body;
    const mr = await decryptJSON(adm)
    if ( mr.mrxx !== "qwertyuiop") {
        return res.status(400).json({ mensaje: "No tienes permisos" });
    }

    console.log("✅ Middleware ejecutado");
    req.valorMiddleware = "Hola desde el middleware ✅";
    req.datosSeguros = mr;
    next();
};

// Validacion de ruta Simple
const segurity362 = async (req, res, next) => {
    const {adm} = req.body;
    //const mr = await decryptJSON(adm)
    if ( adm !== "qwertyuiop") {
        return res.status(400).json({ mensaje: "No tienes permisos" });
    }
    console.log("✅ Middleware ejecutado");
    next();
};
// Middleware para manejar errores de Multer
const handleMulterError = (error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                error: 'El archivo es demasiado grande. Máximo 5MB permitido.'
            });
        }
        if (error.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
                error: 'Campo de archivo inesperado. Asegúrate de que el campo se llama "foto2".'
            });
        }
    }
    next(error);
};
//#############################################################
// Rutas  para registrar usuarios
//########################################################
RouterS1.post("/add", upload.single('foto2'), logRequest, adduser);
RouterS1.get("/info/:mrx", segurity360, vista1);
RouterS1.get("/info2", vista2);
RouterS1.put("/register", upload.single('foto2'), logRequest, adduser);
//Ingreso Trabajadores
RouterS1.post("/ingresso",segurity361,Ingreso)
//#################################################################################
//######################Rutas de login de usuario ####################################
//login
RouterS1.post("/LogoOpen", Login2)

//#############################
//### Horario con db Sqlite3 ##
//#############################
RouterS1.post("/adx", CrearHorario)//crear
RouterS1.get("/vadx",VerHOrarios)
RouterS1.put("/padx",segurity362, editarHorario); // Agregar middleware de seguridad
RouterS1.delete("/dadx/:id",deleteHOario);