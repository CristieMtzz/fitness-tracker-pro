# 🏋️ Fitness Tracker Pro - Guía de Instalación Completa

**Para personas sin conocimientos de programación**

Esta guía te llevará paso a paso para ejecutar tu aplicación de fitness en tu computadora. Solo necesitas seguir las instrucciones y copiar/pegar los comandos.

---

## 📋 Tabla de Contenidos

1. [Requisitos Previos](#requisitos-previos)
2. [Instalación de Herramientas](#instalación-de-herramientas)
3. [Configuración del Proyecto](#configuración-del-proyecto)
4. [Ejecutar la Aplicación](#ejecutar-la-aplicación)
5. [Solución de Problemas](#solución-de-problemas)

---

## 1. Requisitos Previos

Antes de comenzar, necesitas tener acceso a:

- Una computadora con **Windows**, **Mac** o **Linux**
- Conexión a **Internet**
- Los **archivos del proyecto** que ya tienes organizados
- Aproximadamente **30 minutos** de tiempo

---

## 2. Instalación de Herramientas

Necesitamos instalar 3 programas en tu computadora. No te preocupes, es muy sencillo.

### 2.1. Instalar Node.js

**Node.js** es el motor que ejecuta aplicaciones JavaScript.

#### En Windows:

1. Ve a: https://nodejs.org/
2. Descarga la versión **LTS** (recomendada)
3. Ejecuta el instalador descargado
4. Haz clic en "Next" hasta completar la instalación
5. **Reinicia tu computadora**

#### En Mac:

1. Ve a: https://nodejs.org/
2. Descarga la versión **LTS** (recomendada)
3. Abre el archivo `.pkg` descargado
4. Sigue las instrucciones del instalador
5. **Reinicia tu computadora**

#### En Linux (Ubuntu/Debian):

Abre la **Terminal** y ejecuta estos comandos (copia y pega uno por uno):

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs
```

#### Verificar instalación:

Abre la **Terminal** (Windows: busca "cmd" o "PowerShell", Mac/Linux: busca "Terminal") y escribe:

```bash
node --version
```

Deberías ver algo como `v20.x.x` o similar. ✅

---

### 2.2. Instalar pnpm

**pnpm** es un gestor de paquetes más rápido que npm.

En la **Terminal**, ejecuta:

```bash
npm install -g pnpm
```

Espera a que termine (puede tomar 1-2 minutos).

Verifica la instalación:

```bash
pnpm --version
```

Deberías ver un número de versión. ✅

---

### 2.3. Instalar Git (Opcional pero recomendado)

**Git** te ayudará a gestionar versiones de tu código.

#### En Windows:

1. Ve a: https://git-scm.com/download/win
2. Descarga el instalador
3. Ejecuta el instalador con las opciones por defecto

#### En Mac:

```bash
brew install git
```

(Si no tienes Homebrew, instálalo desde: https://brew.sh/)

#### En Linux:

```bash
sudo apt-get install git
```

---

## 3. Configuración del Proyecto

Ahora vamos a configurar tu proyecto con los archivos que ya tienes.

### 3.1. Organizar tus archivos

1. **Crea una carpeta** en tu computadora llamada `fitness-tracker-pro`
2. **Copia todos tus archivos y carpetas** dentro de esta carpeta

La estructura debería verse así:

```
fitness-tracker-pro/
├── client/
│   ├── public/
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── hooks/
│       ├── lib/
│       └── ...
├── server/
│   ├── _core/
│   ├── db.ts
│   ├── routers.ts
│   ├── seed.ts
│   └── ...
├── drizzle/
│   ├── schema.ts
│   └── ...
├── package.json
├── tsconfig.json
├── vite.config.ts
└── ...
```

### 3.2. Abrir la Terminal en la carpeta del proyecto

#### En Windows:

1. Abre la carpeta `fitness-tracker-pro` en el Explorador de Archivos
2. Haz clic en la barra de dirección (donde dice la ruta)
3. Escribe `cmd` y presiona Enter
4. Se abrirá la Terminal en esa carpeta

#### En Mac:

1. Abre la carpeta `fitness-tracker-pro` en Finder
2. Haz clic derecho en la carpeta
3. Selecciona "Servicios" → "Nueva terminal en carpeta"

#### En Linux:

1. Abre la carpeta `fitness-tracker-pro` en tu gestor de archivos
2. Haz clic derecho → "Abrir en terminal"

---

### 3.3. Instalar dependencias

En la Terminal que acabas de abrir, ejecuta:

```bash
pnpm install
```

**Esto tomará entre 2-5 minutos.** Verás muchas líneas de texto pasando. Es normal. ☕

Espera hasta que veas algo como:

```
Progress: resolved XXX, reused XXX, downloaded XXX, added XXX, done
```

---

### 3.4. Configurar variables de entorno

Necesitas crear un archivo `.env` con la configuración de la base de datos.

#### Opción A: Usar base de datos local (SQLite)

Crea un archivo llamado `.env` en la raíz del proyecto con este contenido:

```env
# Base de datos local
DATABASE_URL=file:./db.sqlite

# Secretos de autenticación (puedes dejar estos valores)
JWT_SECRET=tu-secreto-super-seguro-cambialo-en-produccion
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im

# Información de la app
VITE_APP_TITLE=Fitness Tracker Pro
VITE_APP_LOGO=/logo.png
VITE_APP_ID=fitness-tracker-pro

# Owner (tu información)
OWNER_OPEN_ID=admin
OWNER_NAME=Administrador

# APIs de Manus (opcional)
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=
```

#### Opción B: Usar base de datos MySQL/TiDB (Avanzado)

Si ya tienes una base de datos MySQL o TiDB configurada:

```env
DATABASE_URL=mysql://usuario:contraseña@host:puerto/nombre_base_datos

# El resto de variables igual que en Opción A
JWT_SECRET=tu-secreto-super-seguro-cambialo-en-produccion
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im
VITE_APP_TITLE=Fitness Tracker Pro
VITE_APP_LOGO=/logo.png
VITE_APP_ID=fitness-tracker-pro
OWNER_OPEN_ID=admin
OWNER_NAME=Administrador
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=
```

---

### 3.5. Crear la base de datos

Ejecuta este comando para crear las tablas en la base de datos:

```bash
pnpm db:push
```

Verás mensajes sobre la creación de tablas. Espera hasta que termine.

---

### 3.6. Cargar datos iniciales (22 ejercicios)

Ejecuta este comando para cargar los 22 ejercicios predefinidos:

```bash
pnpm exec tsx server/seed.ts
```

Deberías ver:

```
Seeding exercises...
✓ Seeded 22 exercises
Seeding complete!
```

---

## 4. Ejecutar la Aplicación

¡Ya casi terminamos! Ahora vamos a ejecutar la aplicación.

### 4.1. Iniciar el servidor de desarrollo

En la Terminal, ejecuta:

```bash
pnpm dev
```

Verás algo como:

```
Server running on http://localhost:3000/
```

**¡Perfecto! Tu aplicación está corriendo.** 🎉

---

### 4.2. Abrir la aplicación en tu navegador

1. Abre tu navegador web (Chrome, Firefox, Safari, Edge, etc.)
2. Ve a la dirección: **http://localhost:3000**
3. Deberías ver la pantalla de inicio de **Fitness Tracker Pro**

---

### 4.3. Crear tu primer usuario

1. Haz clic en **"Iniciar Sesión"** o **"Registrarse"**
2. Completa el formulario con tus datos
3. ¡Listo! Ya puedes usar la aplicación

---

## 5. Solución de Problemas

### ❌ Error: "node: command not found"

**Solución:** Node.js no está instalado correctamente. Repite el paso 2.1 y reinicia tu computadora.

---

### ❌ Error: "pnpm: command not found"

**Solución:** pnpm no está instalado. Ejecuta:

```bash
npm install -g pnpm
```

---

### ❌ Error: "Cannot find module..."

**Solución:** Las dependencias no se instalaron correctamente. Ejecuta:

```bash
rm -rf node_modules
pnpm install
```

---

### ❌ Error: "Port 3000 is already in use"

**Solución:** Otro programa está usando el puerto 3000. Puedes:

1. Cerrar el otro programa
2. O cambiar el puerto en `vite.config.ts` (línea del puerto)

---

### ❌ Error: "Database connection failed"

**Solución:** Verifica tu archivo `.env`:

- Si usas SQLite, asegúrate de que `DATABASE_URL=file:./db.sqlite`
- Si usas MySQL, verifica que la URL de conexión sea correcta

---

### ❌ La página se ve en blanco

**Solución:**

1. Abre la consola del navegador (F12)
2. Busca errores en rojo
3. Ejecuta `pnpm dev` nuevamente en la Terminal

---

## 6. Comandos Útiles

Aquí hay algunos comandos que te serán útiles:

### Iniciar la aplicación:

```bash
pnpm dev
```

### Detener la aplicación:

Presiona **Ctrl + C** en la Terminal

### Ver la base de datos:

```bash
pnpm db:studio
```

Esto abrirá una interfaz visual para ver tus datos.

### Limpiar y reinstalar:

```bash
rm -rf node_modules
pnpm install
```

### Actualizar la base de datos después de cambios:

```bash
pnpm db:push
```

---

## 7. Próximos Pasos

Una vez que tu aplicación esté funcionando:

1. **Explora las funcionalidades:**
   - Dashboard de entrenador
   - Biblioteca de ejercicios (22 ejercicios precargados)
   - Creación de rutinas
   - Sistema de invitaciones

2. **Personaliza tu aplicación:**
   - Cambia el logo en `client/public/logo.png`
   - Modifica los colores en `client/src/index.css`
   - Ajusta el título en el archivo `.env`

3. **Agrega más ejercicios:**
   - Ve a la Biblioteca de Ejercicios
   - Haz clic en "Nuevo Ejercicio"
   - Completa el formulario

---

## 8. Recursos Adicionales

- **Documentación del proyecto:** Lee `DOCUMENTACION.md`
- **Guía completa:** Lee `GUIA_COMPLETA.md`
- **Inicio rápido:** Lee `INICIO_RAPIDO.md`

---

## 🎉 ¡Felicidades!

Has configurado exitosamente **Fitness Tracker Pro** en tu computadora. Ahora tienes una aplicación completa y funcional para gestionar entrenamientos y clientes.

Si tienes algún problema, revisa la sección de **Solución de Problemas** o consulta la documentación adicional.

**¡Disfruta tu aplicación!** 💪
