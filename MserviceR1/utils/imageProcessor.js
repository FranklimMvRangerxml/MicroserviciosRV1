// utils/imageProcessor.js - Versión limpia
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';

export const procesarImagenConPHP = async (archivoMulter) => {
  try {
    // Verificar que el archivo existe
    if (!fs.existsSync(archivoMulter.path)) {
      throw new Error('Archivo temporal no encontrado');
    }

    const formData = new FormData();
    
    const fileStream = fs.createReadStream(archivoMulter.path);
    formData.append('foto2', fileStream, {
      filename: archivoMulter.originalname,
      contentType: archivoMulter.mimetype
    });

    const response = await axios.post(
      'https://rangerxml.com/anonimous/perfil/xtz.php',
      formData,
      {
        headers: {
          ...formData.getHeaders(),
        },
        timeout: 30000
      }
    );

    // Limpiar archivo temporal
    if (fs.existsSync(archivoMulter.path)) {
      fs.unlinkSync(archivoMulter.path);
    }

    return response.data;

  } catch (error) {
    // Limpiar archivo temporal en caso de error
    if (archivoMulter && archivoMulter.path && fs.existsSync(archivoMulter.path)) {
      fs.unlinkSync(archivoMulter.path);
    }
    
    throw error;
  }
};