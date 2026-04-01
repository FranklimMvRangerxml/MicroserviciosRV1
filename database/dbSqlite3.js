import sqlite3 from "sqlite3";
sqlite3.verbose();

export const dbSqlite2Con = new sqlite3.Database("./ranger.db", (err) => {
  if (err) {
    console.error("❌ Error al conectar con SQLite:", err.message);
  } else {
    console.log("✅ Conectado a ranger.db");
  }
});

// Activar llaves foráneas
dbSqlite2Con.run("PRAGMA foreign_keys = ON");

// Crear todas las tablas
const schema = `
CREATE TABLE IF NOT EXISTS empresas (
  id_empresa INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT,
  foto_url TEXT,
  email_contacto TEXT UNIQUE,
  direccion TEXT,
  telefono TEXT,
  password_admin TEXT,
  salario_basico_standard REAL,
  valor_hora_standard REAL,
  valor_hora_extra_standard REAL,
  status TEXT NOT NULL DEFAULT 'active',
  fecha_registro DATETIME
);

CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
  id_empresa INTEGER NOT NULL,
  cedula TEXT UNIQUE,
  nombre TEXT NOT NULL,
  foto_url TEXT,
  email TEXT UNIQUE NOT NULL,
  telefono TEXT,
  password TEXT NOT NULL,
  sede TEXT,
  fecha_inicio_contrato DATE,
  fecha_fin_contrato DATE,
  hora_entrada TIME,
  hora_salida TIME,
  salario_basico REAL,
  valor_hora_extra REAL,
  fecha_registro DATETIME,
  rol TEXT NOT NULL DEFAULT 'trabajador',
  status TEXT NOT NULL DEFAULT 'Active',
  FOREIGN KEY (id_empresa) REFERENCES empresas(id_empresa)
);

CREATE TABLE IF NOT EXISTS registros_ingreso (
  id_registro INTEGER PRIMARY KEY AUTOINCREMENT,
  id_usuario INTEGER NOT NULL,
  tipo TEXT NOT NULL,
  observaciones TEXT,
  ubicacion_url TEXT,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  timestamp DATETIME NOT NULL,
  token_sesion TEXT,
  fecha_registro DATETIME,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

CREATE TABLE IF NOT EXISTS horarios (
  id_horario INTEGER PRIMARY KEY AUTOINCREMENT,
  id_usuario INTEGER NOT NULL,
  dia_semana INTEGER NOT NULL,
  hora_entrada TIME,
  hora_salida TIME,
  tolerancia_minutos INTEGER,
  fecha_registro DATETIME,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

CREATE TABLE IF NOT EXISTS incapacidades (
  id_incapacidad INTEGER PRIMARY KEY AUTOINCREMENT,
  id_usuario INTEGER NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE,
  descripcion TEXT,
  url_pdf TEXT,
  status TEXT DEFAULT 'activa',
  fecha_registro DATETIME,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

CREATE TABLE IF NOT EXISTS historico_actividades (
  id_historico INTEGER PRIMARY KEY AUTOINCREMENT,
  id_usuario INTEGER NOT NULL,
  id_empresa INTEGER NOT NULL,
  accion TEXT NOT NULL,
  detalles TEXT,
  ip_address TEXT,
  fecha_hora DATETIME,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
  FOREIGN KEY (id_empresa) REFERENCES empresas(id_empresa)
);

CREATE TABLE IF NOT EXISTS pagos (
  id_pago INTEGER PRIMARY KEY AUTOINCREMENT,
  id_empresa INTEGER NOT NULL,
  fecha_pago DATE NOT NULL,
  imagen_comprobante TEXT,
  descripcion TEXT,
  meses_cubiertos TEXT,
  valor_total REAL,
  status TEXT,
  fecha_registro DATETIME,
  FOREIGN KEY (id_empresa) REFERENCES empresas(id_empresa)
);

CREATE TABLE IF NOT EXISTS licencias (
  id_licencia INTEGER PRIMARY KEY AUTOINCREMENT,
  id_empresa INTEGER NOT NULL,
  codigo_licencia TEXT UNIQUE NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  status TEXT DEFAULT 'active',
  fecha_registro DATETIME,
  FOREIGN KEY (id_empresa) REFERENCES empresas(id_empresa)
);
`;

dbSqlite2Con.exec(schema, (err) => {
  if (err) console.error("❌ Error al crear tablas:", err.message);
  else console.log("✅ Todas las tablas creadas correctamente");
});
