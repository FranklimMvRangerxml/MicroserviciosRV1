# 🚀 Proyecto Microservicios Node.js

Este proyecto es una arquitectura basada en microservicios utilizando Node.js, con un gateway principal y múltiples servicios independientes.

---

## 🧰 Tecnologías utilizadas

* **Node.js**
* **Express**
* **Prisma ORM**
* **MySQL / SQLite**
* **Axios**
* **JWT (jsonwebtoken)**
* **bcryptjs**
* **Multer**
* **dotenv**
* **CORS**
* **Express Session**
* **Piscina / Poolifier** (para manejo de hilos y concurrencia)

---

## 📁 Estructura del proyecto

```
├── MserviceR1/
│   └── Micro1.js
├── MserviceR2/
│   └── Micro2.js
├── gateway/
│   └── index.js
├── main.js
├── package.json
└── .env
```

---

## ⚙️ Instalación

1. Clonar el repositorio:

```bash
git clone <url-del-repo>
cd <nombre-del-proyecto>
```

2. Instalar dependencias:

```bash
npm install
```

---

## ▶️ Ejecución del proyecto

### 🔹 Ejecutar microservicio 1

```bash
npm run dev:a
```

### 🔹 Ejecutar microservicio 2

```bash
npm run dev:b
```

### 🔹 Ejecutar gateway

```bash
npm run dev:gateway
```

### 🔹 Ejecutar todo el sistema

```bash
npm run dev:all
```

---

## 🔐 Variables de entorno

Crea un archivo `.env` en la raíz del proyecto con variables como:

```
PORT=3000
DATABASE_URL=
JWT_SECRET=
```

---

## 🧠 Características

* Arquitectura de microservicios
* Gateway centralizado
* Autenticación con JWT
* Manejo de archivos con Multer
* Conexión a base de datos con Prisma
* Soporte para múltiples motores de base de datos (MySQL / SQLite)
* Manejo de concurrencia con workers

---

## 📌 Notas

* Asegúrate de tener corriendo la base de datos antes de iniciar los servicios.
* Puedes ejecutar los servicios de forma independiente o todos juntos.

---

## 📄 Licencia

ISC

---
