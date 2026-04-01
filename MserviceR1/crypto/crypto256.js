import crypto from "crypto";

// --- CONFIGURACIÓN DEL CIFRADO ---
const algoritmo = "aes-256-cbc";
const clave = crypto.createHash("sha256").update("ElquehabitaalabrigodelAltisimomorarabajolasombradelOmnipotente").digest(); // 32 bytes
const iv = Buffer.alloc(16, 0);
 
// --- FUNCIÓN PARA CIFRAR ---
export  function encryptJSON(obj) {
  const jsonString = JSON.stringify(obj);
  const cipher = crypto.createCipheriv(algoritmo, clave, iv);
  let encrypted = cipher.update(jsonString, "utf8", "base64");
  encrypted += cipher.final("base64");
  return encrypted;
}


// Función para desencriptar (la que ya tenías)
// Función para desencriptar
export function decryptJSON(encryptedBase64) {
  try {
    if (typeof encryptedBase64 !== "string") {
      console.error("⚠️ Valor recibido no es string:", encryptedBase64);
      return null;
    }

    const cleanData = encryptedBase64.replace(/^"|"$/g, "").trim();
    
    // Método alternativo más directo
    const encryptedBuffer = Buffer.from(cleanData, 'base64');
    const decipher = crypto.createDecipheriv('aes-256-cbc', clave, iv);
    decipher.setAutoPadding(true);
    
    let decrypted = decipher.update(encryptedBuffer, 'binary', 'utf8');
    decrypted += decipher.final('utf8');
    
    if (!decrypted) {
      console.warn("⚠️ Desencriptación vacía");
      return null;
    }

    return JSON.parse(decrypted);
  } catch (err) {
    console.error("❌ Error al desencriptar:", err);
    return null;
  }
}