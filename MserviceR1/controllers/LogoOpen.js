import { encryptJSON } from "../crypto/crypto256.js";

export async function Login2(req, res) {
  try {
    // Recibe email crudo sin modificar
    const rawEmail = req.body.email ?? req.body.email2;
    const password = req.body.password;

    console.log("📧 Email recibido:", rawEmail);

    if (!rawEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Email y password son requeridos"
      });
    }

    // Fetch datos
    const response = await fetch("http://localhost:3002/info/qwertyuiop");
    const data = await response.json();

    const dataranger = data?.RangerNormal?.dataranger ?? [];

    for (const ranger of dataranger) {
      if (!ranger.usuariosA) continue;

      let usuarios = [];
      try {
        usuarios = JSON.parse(ranger.usuariosA);
      } catch {
        continue;
      }

      // ✅ Buscar usuario según tus reglas
      const usuarioEncontrado = usuarios.find(u => {
        const emailUsuarioRaw = u.email2;

        // ✅ 1. Comparación EXACTA directa
        if (emailUsuarioRaw === rawEmail && u.password === password) {
          console.log("✅ COINCIDENCIA EXACTA");
          return true;
        }

        // ✅ 2. Comparación normalizada (fallback)
        const emailReqNormalized = rawEmail.trim().toLowerCase();
        const emailUsrNormalized = String(emailUsuarioRaw).trim().toLowerCase();

        const match = (emailReqNormalized === emailUsrNormalized) && (u.password === password);

        if (match) {
          console.log("✅ COINCIDENCIA NORMALIZADA");
        }

        return match;
      });

 if (usuarioEncontrado) {
  const usuarioM = {
             cedula:usuarioEncontrado.cedula,
            nombre: usuarioEncontrado.nombre,
            email: usuarioEncontrado.email2,
            rol: usuarioEncontrado.rol,
            sede: usuarioEncontrado.sede,
            statud: usuarioEncontrado.statud,
            foto: usuarioEncontrado.foto2,
            pegasoid: ranger.pegasoid,
            licencia: ranger.licencia,
            status: ranger.status
          };
           //usuario: usuarioM,
 const usuarioCrypto = encryptJSON(usuarioM)
     
        return res.json({
          success: true,
          message: "Login exitoso",
          anonimous:usuarioCrypto,
        });
      }
    }

    // ❌ No encontrado
    return res.status(401).json({
      success: false,
      message: "Credenciales incorrectas"
    });

  } catch (error) {
    console.error("💥 Error Login2:", error);
    return res.status(500).json({
      success: false,
      message: "Error del servidor"
    });
  }
}
