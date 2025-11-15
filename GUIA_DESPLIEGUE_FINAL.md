# 🎯 GUÍA COMPLETA DE DESPLIEGUE - FITNESS TRACKER PRO

**Fitness Tracker Pro** es una aplicación completa de seguimiento de entrenamientos con autenticación, panel de entrenador, panel de cliente, asignación de rutinas, registro de progreso y notificaciones por email.

---

## 📋 REQUISITOS PREVIOS

### En tu computadora (Windows):
- **Node.js 18+** (descarga desde https://nodejs.org/)
- **pnpm** (gestor de paquetes): `npm install -g pnpm`
- **Git** (opcional, para versionado)

### Servicios externos configurados:
- **Railway**: Base de datos MySQL (ya configurada)
  - URL: `centerbeam.proxy.rlwy.net:47133`
  - Usuario: `root`
  - Contraseña: (la que ya tienes)
  - Base de datos: `fitness_tracker_pro`

- **Resend**: API para envío de emails
  - API Key: `re_aaBqz4pS_Lt1MV1itBSvDg9hK2G2qSbHX`
  - Dominio: `thehiddencode.com.mx`

- **Hostinger**: Hosting para el front-end estático
  - Plan: Business Web Hosting
  - Acceso cPanel: (tu usuario de Hostinger)

---

## 🚀 FASE 1: CONFIGURACIÓN LOCAL (Windows)

### Paso 1: Descargar el proyecto

1. Descarga el proyecto desde Manus (checkpoint: 43c3bfee)
2. Extrae la carpeta `fitness-tracker-pro` en una ubicación segura (ej: `C:\Proyectos\`)
3. Abre PowerShell o CMD en esa carpeta

### Paso 2: Instalar dependencias

```bash
cd fitness-tracker-pro
pnpm install
```

### Paso 3: Configurar variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto con:

```env
# Base de datos MySQL (Railway)
DATABASE_URL="mysql://root:TU_CONTRASEÑA@centerbeam.proxy.rlwy.net:47133/fitness_tracker_pro"

# Autenticación
JWT_SECRET="tu_secreto_jwt_super_seguro_aqui_123456789"

# Resend (emails)
RESEND_API_KEY="re_aaBqz4pS_Lt1MV1itBSvDg9hK2G2qSbHX"

# Frontend
VITE_APP_TITLE="Fitness Tracker Pro"
VITE_APP_LOGO="https://thehiddencode.com.mx/logo.png"

# URLs
FRONTEND_URL="http://localhost:3000"
BACKEND_URL="http://localhost:3000"
```

### Paso 4: Preparar la base de datos

```bash
# Ejecutar migraciones
pnpm db:push

# Seed de usuarios de prueba (opcional)
node seed-all-users.mjs
```

### Paso 5: Iniciar servidor de desarrollo

```bash
pnpm run dev
```

El servidor estará disponible en: **http://localhost:3000**

---

## 👥 USUARIOS DE PRUEBA

**Contraseña para todos:** `password123`

| Email | Rol | Función |
|-------|-----|---------|
| ecossolucionessustentables@gmail.com | Admin | Administrador del sistema |
| hanschristianricano@gmail.com | Admin | Administrador del sistema |
| angiemtzz2208@gmail.com | Trainer | Entrenador (crea rutinas, invita clientes) |
| cristiemtzz@gmail.com | Client | Cliente (sigue entrenamientos) |
| neriiichi07@gmail.com | Client | Cliente (sigue entrenamientos) |
| zapatanavit@gmail.com | Client | Cliente (sigue entrenamientos) |

---

## 🌐 FASE 2: DESPLIEGUE EN PRODUCCIÓN

### Opción A: Despliegue en Hostinger + Railway (RECOMENDADO)

#### 2.1 Desplegar Back-End en Railway

1. **Crear repositorio en GitHub:**
   - Ve a https://github.com/new
   - Nombre: `fitness-tracker-pro`
   - Privado (recomendado)
   - Crear repositorio

2. **Conectar proyecto local con GitHub:**
   ```bash
   cd fitness-tracker-pro
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/fitness-tracker-pro.git
   git push -u origin main
   ```

3. **Desplegar en Railway:**
   - Ve a https://railway.app
   - Inicia sesión con GitHub
   - Click en "New Project" → "Deploy from GitHub repo"
   - Selecciona `fitness-tracker-pro`
   - Railway detectará automáticamente que es Node.js
   - Configura variables de entorno en Railway:
     - `DATABASE_URL`: Tu URL de MySQL
     - `JWT_SECRET`: Tu secreto JWT
     - `RESEND_API_KEY`: Tu API Key de Resend
   - Click en "Deploy"
   - Espera a que termine (5-10 minutos)
   - Copia la URL pública de Railway (ej: `https://fitness-tracker-pro-xyz.up.railway.app`)

#### 2.2 Compilar y desplegar Front-End en Hostinger

1. **Compilar el proyecto localmente:**
   ```bash
   pnpm run build
   ```
   Esto crea la carpeta `dist/` con archivos estáticos

2. **Actualizar URL de API en el código:**
   - Abre `client/src/main.tsx`
   - Busca `VITE_API_URL`
   - Cambia a tu URL de Railway: `https://fitness-tracker-pro-xyz.up.railway.app`
   - Vuelve a compilar: `pnpm run build`

3. **Subir a Hostinger:**
   - Accede a cPanel de Hostinger
   - Abre "File Manager"
   - Navega a `/public_html/gold-members/`
   - Sube todos los archivos de `dist/public/` aquí
   - Verifica que funcione en: https://thehiddencode.com.mx/gold-members/

---

## 📧 CONFIGURAR RESEND PARA TU DOMINIO

1. Ve a https://resend.com/dashboard
2. Inicia sesión con tu cuenta
3. Ve a "Domains"
4. Agrega tu dominio: `thehiddencode.com.mx`
5. Sigue las instrucciones para verificar DNS
6. Una vez verificado, los emails se enviarán desde: `noreply@thehiddencode.com.mx`

---

## 🔧 SCRIPTS ÚTILES

```bash
# Desarrollo
pnpm run dev          # Inicia servidor de desarrollo

# Producción
pnpm run build        # Compila para producción
pnpm run preview      # Previsualiza build de producción

# Base de datos
pnpm db:push          # Ejecuta migraciones
pnpm db:studio        # Abre Drizzle Studio (interfaz gráfica)

# Linting y formato
pnpm lint             # Verifica errores de linting
pnpm format           # Formatea código automáticamente
```

---

## 🐛 TROUBLESHOOTING

### Error: "Cannot connect to database"
- Verifica que Railway esté en línea
- Comprueba que `DATABASE_URL` sea correcta
- Asegúrate de que tu IP esté en whitelist de Railway

### Error: "RESEND_API_KEY is not set"
- Verifica que `.env.local` tenga la API Key correcta
- Reinicia el servidor: `pnpm run dev`

### Error: "Port 3000 is already in use"
- Cambia el puerto: `PORT=3001 pnpm run dev`
- O mata el proceso: `npx kill-port 3000`

### Emails no se envían
- Verifica que Resend esté configurado con tu dominio
- Comprueba que el dominio esté verificado en Resend
- Revisa los logs de Resend en el dashboard

---

## 📱 FUNCIONALIDADES PRINCIPALES

### Panel del Entrenador
- ✅ Ver todos los clientes
- ✅ Crear rutinas de entrenamiento
- ✅ Asignar rutinas a clientes
- ✅ Ver progreso de clientes
- ✅ Invitar clientes por email

### Panel del Cliente
- ✅ Ver rutina asignada
- ✅ Registrar entrenamientos
- ✅ Registrar series, repeticiones y peso
- ✅ Ver gráficas de progreso
- ✅ Registrar medidas corporales

### Sistema de Autenticación
- ✅ Login con email/password
- ✅ Registro de nuevos usuarios
- ✅ Recuperación de contraseña por email
- ✅ Invitaciones a clientes

---

## 🔐 SEGURIDAD

1. **Cambia JWT_SECRET:**
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Usa el resultado como `JWT_SECRET`

2. **Usa HTTPS en producción:**
   - Hostinger proporciona SSL gratuito
   - Railway usa HTTPS automáticamente

3. **Protege tu `.env.local`:**
   - Nunca lo subas a GitHub
   - Usa `.env.example` como referencia

---

## 📞 SOPORTE

Si encuentras problemas:
1. Revisa los logs del servidor: `pnpm run dev`
2. Abre la consola del navegador (F12)
3. Verifica que Railway esté en línea
4. Reinicia el servidor

---

## 🎉 ¡LISTO!

Tu aplicación Fitness Tracker Pro está completamente funcional y lista para producción. 

**Acceso:**
- **Desarrollo:** http://localhost:3000
- **Producción:** https://thehiddencode.com.mx/gold-members/

**Próximos pasos:**
1. Invita a tus entrenadores y clientes
2. Crea rutinas de entrenamiento
3. Comienza a registrar entrenamientos
4. Monitorea el progreso en tiempo real

¡Que disfrutes! 💪
