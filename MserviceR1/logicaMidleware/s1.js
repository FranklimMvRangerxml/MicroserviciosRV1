import { db } from "../../database/db.js";

//consulta de datos global
export const consulta = async () => {
  const [rows] = await db.query("SELECT * FROM Empresas");

  if (rows.length === 0) {
    return { mensaje: "Tabla vacía", data: [] };
  }

  return { dataranger: rows };
};

//######################## LOGIN###########################
//###################################################
export const login = async () => {
  // Traer solo la columna usuariosA 
  const [rows] = await db.query("SELECT pegasoid, usuariosA FROM Empresas");
  
  if (rows.length === 0) {
    return { mensaje: "Tabla vacía", data: [] };
  }
  
  // Extraer solo los valores de usuariosA en un array simple
  const usuarios = rows.map(row => row.usuariosA);
  
  return { dataM: JSON.parse(usuarios) };
}

// Nueva función para verificar si un usuario existe y retornar el pegasoid
export const verificarUsuarioExistente = async (email, password) => {
  try {
    const [rows] = await db.query("SELECT pegasoid, usuariosA FROM Empresas");
    
    if (rows.length === 0) {
      return { existe: false, pegasoid: null };
    }
    
    // Buscar en todos los registros y en cada array de usuarios
    for (let row of rows) {
      const usuariosArray = JSON.parse(row.usuariosA);
      
      // Si es un array, buscar en cada usuario
      if (Array.isArray(usuariosArray)) {
        for (let usuario of usuariosArray) {
          if (usuario.email2 === email && usuario.password === password) {
            return { 
              existe: true, 
              pegasoid: row.pegasoid // Retornar el pegasoid donde se encontró
            };
          }
        }
      } else {
        // Si es un objeto individual (para compatibilidad con datos existentes)
        if (usuariosArray.email2 === email && usuariosArray.password === password) {
          return { 
            existe: true, 
            pegasoid: row.pegasoid // Retornar el pegasoid donde se encontró
          };
        }
      }
    }
    
    return { existe: false, pegasoid: null }; // Usuario no encontrado
    
  } catch (error) {
    console.error("Error al verificar usuario:", error);
    throw error;
  }
}

// Función para obtener el primer pegasoid disponible (para nuevos usuarios)
export const obtenerPrimerPegasoid = async () => {
  try {
    const [rows] = await db.query("SELECT pegasoid FROM Empresas LIMIT 1");
    
    if (rows.length === 0) {
      throw new Error("No hay registros en la tabla Empresas");
    }
    
    return rows[0].pegasoid;
    
  } catch (error) {
    console.error("Error al obtener pegasoid:", error);
    throw error;
  }
}

// Función para obtener usuarios existentes por pegasoid
export const obtenerUsuariosPorPegasoid = async (pegasoid) => {
  try {
    const [rows] = await db.query("SELECT usuariosA FROM Empresas WHERE pegasoid = ?", [pegasoid]);
    
    if (rows.length === 0) {
      return [];
    }
    
    const usuariosData = rows[0].usuariosA;
    
    // Si ya es un array, retornarlo
    if (Array.isArray(JSON.parse(usuariosData))) {
      return JSON.parse(usuariosData);
    } else {
      // Si es un objeto individual, convertirlo a array
      return [JSON.parse(usuariosData)];
    }
    
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    throw error;
  }
}

// Función para actualizar el array de usuarios por pegasoid
export const actualizarUsuariosPorPegasoid = async (pegasoid, arrayUsuarios) => {
  try {
    // Convertir el array de usuarios a JSON string
    const usuariosJSON = JSON.stringify(arrayUsuarios);
    
    // Actualizar el registro específico por pegasoid
    const [result] = await db.query(
      "UPDATE Empresas SET usuariosA = ? WHERE pegasoid = ?",
      [usuariosJSON, pegasoid]
    );
    
    if (result.affectedRows === 0) {
      throw new Error(`No se encontró el registro con pegasoid: ${pegasoid}`);
    }
    
    return { 
      success: true, 
      message: "Usuarios actualizados exitosamente",
      affectedRows: result.affectedRows 
    };
    
  } catch (error) {
    console.error("Error al actualizar usuarios:", error);
    throw error;
  }
}