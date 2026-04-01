// add.controller.js - Versión corregida
import { encryptJSON } from "../crypto/crypto256.js";
import { 
  consulta, 
  login, 
  verificarUsuarioExistente, 
  obtenerUsuariosPorPegasoid, 
  actualizarUsuariosPorPegasoid,
  obtenerPrimerPegasoid 
} from "../logicaMidleware/s1.js";

import { procesarImagenConPHP } from "../utils/imageProcessor.js";

// Vista1 - consulta de data encryptada
export const vista1 = async(req, res, next) => {
  try {
    const ejec1 = await consulta();
    const cryptoData = encryptJSON(ejec1);
    res.json({
      RangerNormal: ejec1,
      DataRangercrypto: cryptoData, 
      desdeMiddleware: req.valorMiddleware
    });
  } catch (error) {
    next(error);
  }
};

export const vista2 = async(req, res, next) => {
  try {
    const ejec1 = await consulta();
    const cryptoData = encryptJSON(ejec1);
    res.json({
      RangerNormal: ejec1,
      DataRangercrypto: cryptoData, 
      desdeMiddleware: req.valorMiddleware
    });
  } catch (error) {
    next(error);
  }
};


export const adduser = async(req, res, next) => {
  try {
    const {cedula, nombre, email2, phone, password, sede, rol } = req.body;
    let foto2 = "fotousuario.png";

    // Validar datos requeridos
    if (!email2 || !password) {
      return res.status(400).json({ 
        error: "Email y password son requeridos" 
      });
    }

    // Procesar imagen si se envió un archivo
    let imagenProcesada = false;
    
    // CAMBIO IMPORTANTE: usar req.file en lugar de req.files
    if (req.file) {
      try {
        const archivo = req.file; // ← req.file, no req.files[0]
        const nombreArchivoComprimido = await procesarImagenConPHP(archivo);
        foto2 = nombreArchivoComprimido;
        console.log(JSON.stringify(foto2.filename))
        imagenProcesada = true;
      } catch (error) {
        foto2 = "fotousuario.png";
        imagenProcesada = false;
      }
    }

    // Verificar si el usuario ya existe
    const verificacion = await verificarUsuarioExistente(email2, password);
    
    if (verificacion.existe) {
      return res.status(409).json({ 
        error: "El usuario ya existe en la base de datos",
        existe: true,
        pegasoid: verificacion.pegasoid
      });
    }

    // Obtener pegasoid
    const pegasoid = await obtenerPrimerPegasoid();

    // Obtener usuarios existentes
    const usuariosExistentes = await obtenerUsuariosPorPegasoid(pegasoid);

    // Crear nuevo usuario
    const nuevoUsuario = {
      foto2: `https://rangerxml.com/anonimous/perfil/${foto2.filename}`,
      cedula:cedula,
      nombre: nombre || "",
      email2: email2,
      phone: phone || "",
      password: password,
      fechaInicioContrato: "",
      fechaFinContrato: "",
      horaEntrada: "",
      horaSalida: "",
      sede: sede || "",
      SalarioBasico: "",
      HoraExtra: "",
      fecha: new Date().toLocaleDateString(),
      rol: rol || "usuario",
      statud: "Active"
    };

    // Agregar usuario al array
    const arrayUsuariosActualizado = [...usuariosExistentes, nuevoUsuario];

    // Actualizar base de datos
    const resultado = await actualizarUsuariosPorPegasoid(pegasoid, arrayUsuariosActualizado);
    const encryptacionData = encryptJSON(resultado);

    // Respuesta final
    res.status(200).json({ 
      message: "Usuario agregado exitosamente al array",
      success: true,
      usuarioAgregado: nuevoUsuario,
      pegasoid: pegasoid,
      totalUsuarios: arrayUsuariosActualizado.length,
      dbResult: resultado,
      imagenProcesada: imagenProcesada,
      datacryp: encryptacionData
    });
    
  } catch (error) {
    next(error);
  }
}