import { db } from "../../database/db.js";
import axios from "axios";

// Implementación de Timsort optimizado para búsqueda
class TimsortSearch {
  static MIN_MERGE = 32;

  static minRunLength(n) {
    let r = 0;
    while (n >= this.MIN_MERGE) {
      r |= (n & 1);
      n >>= 1;
    }
    return n + r;
  }

  static insertionSort(arr, left, right, key) {
    for (let i = left + 1; i <= right; i++) {
      const temp = arr[i];
      let j = i - 1;
      while (j >= left && arr[j][key] > temp[key]) {
        arr[j + 1] = arr[j];
        j--;
      }
      arr[j + 1] = temp;
    }
  }

  static merge(arr, l, m, r, key) {
    const len1 = m - l + 1;
    const len2 = r - m;
    const left = new Array(len1);
    const right = new Array(len2);
    
    for (let x = 0; x < len1; x++) {
      left[x] = arr[l + x];
    }
    for (let x = 0; x < len2; x++) {
      right[x] = arr[m + 1 + x];
    }

    let i = 0, j = 0, k = l;

    while (i < len1 && j < len2) {
      if (left[i][key] <= right[j][key]) {
        arr[k] = left[i];
        i++;
      } else {
        arr[k] = right[j];
        j++;
      }
      k++;
    }

    while (i < len1) {
      arr[k] = left[i];
      i++;
      k++;
    }

    while (j < len2) {
      arr[k] = right[j];
      j++;
      k++;
    }
  }

  static sort(arr, key = 'licencia') {
    const n = arr.length;
    
    for (let i = 0; i < n; i += this.MIN_MERGE) {
      this.insertionSort(
        arr, 
        i, 
        Math.min(i + this.MIN_MERGE - 1, n - 1), 
        key
      );
    }

    for (let size = this.MIN_MERGE; size < n; size = 2 * size) {
      for (let left = 0; left < n; left += 2 * size) {
        const mid = left + size - 1;
        const right = Math.min(left + 2 * size - 1, n - 1);

        if (mid < right) {
          this.merge(arr, left, mid, right, key);
        }
      }
    }
    return arr;
  }

  // Búsqueda binaria sobre array ordenado
  static binarySearch(arr, target, key = 'licencia') {
    let left = 0;
    let right = arr.length - 1;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      const midVal = arr[mid][key];

      if (midVal === target) {
        return arr[mid];
      } else if (midVal < target) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }
    return null;
  }
}

// Cache para empresas ordenadas
let cachedEmpresas = null;
let lastCacheTime = 0;
const CACHE_DURATION = 30000; // 30 segundos

// Función optimizada para obtener empresas
const obtenerEmpresasOptimizado = async () => {
  const now = Date.now();
  
  // Usar cache si está disponible y no ha expirado
  if (cachedEmpresas && (now - lastCacheTime) < CACHE_DURATION) {
    return cachedEmpresas;
  }

  // Obtener datos frescos
  const response = await axios.get(`http://localhost:3002/info2`);
  const empresas = response.data.RangerNormal.dataranger;

  // Ordenar con Timsort para búsquedas rápidas
  cachedEmpresas = TimsortSearch.sort([...empresas], 'licencia');
  lastCacheTime = now;

  return cachedEmpresas;
};

// Función para validar licencia China usando búsqueda optimizada
const validarLicenciaChina = async (datos) => {
  try {
    // 1. Extraer la licencia China de los datos recibidos
    const licenciaChina = datos.China.replace(/"/g, '');

    // 2. Obtener empresas ordenadas (con cache)
    const empresasOrdenadas = await obtenerEmpresasOptimizado();
    
    // 3. Búsqueda binaria ultra rápida O(log n)
    const empresa = TimsortSearch.binarySearch(empresasOrdenadas, licenciaChina, 'licencia');
    
    if (!empresa) {
      return { 
        mensaje: "Licencia China no encontrada en la base de datos",
        existe: false 
      };
    }

    // 4. Preparar datos para actualizar
    let ingresoActualizado = empresa.ingreso || '';
    
    if (empresa.ingreso) {
      try {
        const ingresoExistente = JSON.parse(empresa.ingreso);
        if (Array.isArray(ingresoExistente)) {
          ingresoExistente.push({
            cedula: datos.cedula,
            tipo: datos.tipo,
            observaciones: datos.observaciones,
            ubicacion: datos.ubicacion,
            timestamp: datos.timestamp,
            dni: datos.dni,
            mrxx: datos.mrxx,
            fechaRegistro: new Date().toISOString()
          });
          ingresoActualizado = JSON.stringify(ingresoExistente);
        } else {
          ingresoActualizado = JSON.stringify([
            ingresoExistente,
            {
              cedula: datos.cedula,
              tipo: datos.tipo,
              observaciones: datos.observaciones,
              ubicacion: datos.ubicacion,
              timestamp: datos.timestamp,
              dni: datos.dni,
              mrxx: datos.mrxx,
              fechaRegistro: new Date().toISOString()
            }
          ]);
        }
      } catch (error) {
        ingresoActualizado = JSON.stringify([
          {
            historico: empresa.ingreso,
            nuevoRegistro: {
              cedula: datos.cedula,
              tipo: datos.tipo,
              observaciones: datos.observaciones,
              ubicacion: datos.ubicacion,
              timestamp: datos.timestamp,
              dni: datos.dni,
              mrxx: datos.mrxx,
              fechaRegistro: new Date().toISOString()
            }
          }
        ]);
      }
    } else {
      ingresoActualizado = JSON.stringify([{
        cedula: datos.cedula,
        tipo: datos.tipo,
        observaciones: datos.observaciones,
        ubicacion: datos.ubicacion,
        timestamp: datos.timestamp,
        dni: datos.dni,
        mrxx: datos.mrxx,
        fechaRegistro: new Date().toISOString()
      }]);
    }

    // 5. Actualizar en base de datos
    const [updateResult] = await db.query(
      "UPDATE Empresas SET ingreso = ? WHERE licencia = ?",
      [ingresoActualizado, licenciaChina]
    );

    // 6. Devolver resultado
    return {
      mensaje: "Licencia validada y datos actualizados correctamente",
      existe: true,
      empresaId: empresa.pegasoid,
      licencia: licenciaChina,
      registrosActualizados: updateResult.affectedRows,
      datosGuardados: JSON.parse(ingresoActualizado)
    };

  } catch (error) {
    console.error("Error al validar licencia China:", error);
    return {
      mensaje: "Error al procesar la validación de licencia",
      error: error.message
    };
  }
};

// Función principal Ingreso optimizada
export async function Ingreso(req, res) {
  const datosSeguros = req.datosSeguros;
  console.log("Datos recibidos:", datosSeguros);
  
  try {
    if (!datosSeguros || !datosSeguros.China) {
      return res.status(400).json({
        success: false,
        message: "Datos incompletos: falta el campo China"
      });
    }

    // Obtener empresas optimizado (con cache y ordenamiento)
    const empresas = await obtenerEmpresasOptimizado();

    if (empresas.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Tabla vacía",
        data: []
      });
    }

    // Validar licencia con búsqueda optimizada
    const resultadoValidacion = await validarLicenciaChina(datosSeguros);

    if (!resultadoValidacion.existe) {
      return res.status(400).json({
        success: false,
        message: resultadoValidacion.mensaje,
        data: resultadoValidacion
      });
    }

    // Respuesta exitosa
    res.status(200).json({
      success: true,
      message: "Ingreso registrado exitosamente",
      data: {
        empresas: empresas,
        validacionLicencia: resultadoValidacion,
        cacheInfo: "Búsqueda optimizada con Timsort + Cache"
      }
    });
    
  } catch (error) {
    console.error("Error en función Ingreso:", error);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(500).json({
        success: false,
        message: "Error de conexión con el servidor de datos",
        error: "No se pudo conectar a http://localhost:3002"
      });
    }
    
    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      error: error.message
    });
  }
}