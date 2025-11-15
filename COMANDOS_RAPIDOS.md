# ⚡ Comandos Rápidos - Fitness Tracker Pro

Esta es una guía ultra-rápida con solo los comandos esenciales que necesitas.

---

## 🚀 Inicio Rápido (Primera vez)

### 1. Instalar Node.js
Ve a https://nodejs.org/ y descarga la versión LTS

### 2. Instalar pnpm
```bash
npm install -g pnpm
```

### 3. Instalar dependencias del proyecto
```bash
cd fitness-tracker-pro
pnpm install
```

### 4. Configurar base de datos
Crea un archivo `.env` con:
```env
DATABASE_URL=file:./db.sqlite
JWT_SECRET=tu-secreto-super-seguro
VITE_APP_TITLE=Fitness Tracker Pro
```

### 5. Crear tablas de base de datos
```bash
pnpm db:push
```

### 6. Cargar ejercicios iniciales
```bash
pnpm exec tsx server/seed.ts
```

### 7. Iniciar la aplicación
```bash
pnpm dev
```

### 8. Abrir en navegador
http://localhost:3000

---

## 📝 Comandos Diarios

### Iniciar la aplicación:
```bash
pnpm dev
```

### Detener la aplicación:
Presiona `Ctrl + C` en la terminal

---

## 🔧 Comandos de Mantenimiento

### Ver la base de datos:
```bash
pnpm db:studio
```

### Actualizar base de datos después de cambios:
```bash
pnpm db:push
```

### Limpiar y reinstalar dependencias:
```bash
rm -rf node_modules
pnpm install
```

### Verificar errores de TypeScript:
```bash
pnpm type-check
```

---

## 🆘 Solución Rápida de Problemas

### Si la aplicación no inicia:
```bash
rm -rf node_modules
pnpm install
pnpm dev
```

### Si hay errores de base de datos:
```bash
pnpm db:push
pnpm exec tsx server/seed.ts
```

### Si el puerto 3000 está ocupado:
Cambia el puerto en `vite.config.ts` o cierra el otro programa

---

## 📂 Estructura de Archivos Importante

```
fitness-tracker-pro/
├── .env                    ← Configuración (CREAR ESTE ARCHIVO)
├── package.json            ← Dependencias
├── client/                 ← Frontend (React)
│   └── src/
│       ├── pages/          ← Páginas de la app
│       └── components/     ← Componentes reutilizables
├── server/                 ← Backend (tRPC)
│   ├── routers.ts          ← Rutas de API
│   ├── db.ts               ← Funciones de base de datos
│   └── seed.ts             ← Datos iniciales
└── drizzle/
    └── schema.ts           ← Esquema de base de datos
```

---

## 🎯 Acceso Rápido

- **Aplicación:** http://localhost:3000
- **Base de datos:** `pnpm db:studio`
- **Logs del servidor:** En la terminal donde ejecutaste `pnpm dev`

---

¡Eso es todo! Con estos comandos puedes ejecutar y mantener tu aplicación. 🚀
