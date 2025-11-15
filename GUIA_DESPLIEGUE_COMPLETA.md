# 🚀 GUÍA COMPLETA DE DESPLIEGUE - FITNESS TRACKER PRO

## RESUMEN DE ARQUITECTURA

```
┌─────────────────────────────────────────────────────────────────┐
│                    thehiddencode.com.mx                         │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  /gold-members/  (Hostinger - Front-End Estático)       │  │
│  │  - HTML, CSS, JavaScript compilado                      │  │
│  │  - Interfaz de usuario                                  │  │
│  │  - Apunta a API en Railway                              │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Railway (Back-End Node.js)                             │  │
│  │  - API REST (tRPC)                                      │  │
│  │  - Autenticación                                        │  │
│  │  - Base de datos MySQL (Railway)                        │  │
│  │  - Resend (Emails)                                      │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## PASO 1: PREPARAR EL PROYECTO LOCALMENTE

### 1.1 Descargar el proyecto
```bash
# Descarga el checkpoint desde Manus
# Extrae la carpeta fitness-tracker-pro en tu computadora
cd fitness-tracker-pro
```

### 1.2 Instalar dependencias
```bash
npm install
# O si usas pnpm:
pnpm install
```

### 1.3 Crear archivo .env.local para desarrollo
```bash
# Crea un archivo llamado .env.local en la raíz del proyecto
# Copia esto:

DATABASE_URL=mysql://usuario:contraseña@centerbeam.proxy.rlwy.net:47133/railway
JWT_SECRET=tu_jwt_secret_aqui_genera_uno_aleatorio
RESEND_API_KEY=re_Gtv5Lchv_M4YzfZ6mBkVKL3gCJHpEhx2p

# Para desarrollo local
VITE_API_URL=http://localhost:3000

# OAuth (Manus - no necesario para local)
VITE_APP_ID=tu_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://manus.im/oauth
OWNER_OPEN_ID=tu_owner_id
OWNER_NAME=Tu Nombre
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=tu_api_key
VITE_FRONTEND_FORGE_API_KEY=tu_frontend_key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
VITE_ANALYTICS_ENDPOINT=https://api.manus.im
VITE_ANALYTICS_WEBSITE_ID=tu_website_id
VITE_APP_LOGO=https://thehiddencode.com.mx/logo.png
VITE_APP_TITLE=Fitness Tracker Pro
```

### 1.4 Crear archivo .env.production para producción
```bash
# Crea un archivo llamado .env.production en la raíz del proyecto
# Copia esto:

DATABASE_URL=mysql://usuario:contraseña@centerbeam.proxy.rlwy.net:47133/railway
JWT_SECRET=tu_jwt_secret_aqui_genera_uno_aleatorio
RESEND_API_KEY=re_Gtv5Lchv_M4YzfZ6mBkVKL3gCJHpEhx2p

# Para producción (Railway)
VITE_API_URL=https://tu-app-railway.up.railway.app

# OAuth (Manus - no necesario para local)
VITE_APP_ID=tu_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://manus.im/oauth
OWNER_OPEN_ID=tu_owner_id
OWNER_NAME=Tu Nombre
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=tu_api_key
VITE_FRONTEND_FORGE_API_KEY=tu_frontend_key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
VITE_ANALYTICS_ENDPOINT=https://api.manus.im
VITE_ANALYTICS_WEBSITE_ID=tu_website_id
VITE_APP_LOGO=https://thehiddencode.com.mx/logo.png
VITE_APP_TITLE=Fitness Tracker Pro
```

---

## PASO 2: CONFIGURAR Y DESPLEGAR EN RAILWAY (BACK-END)

### 2.1 Crear repositorio en GitHub
```bash
# En tu carpeta del proyecto, inicializa git
git init
git add .
git commit -m "Initial commit - Fitness Tracker Pro"

# Crea un repositorio en GitHub (https://github.com/new)
# Nombre: fitness-tracker-pro
# Descripción: Fitness Tracker Pro - The Hidden Code

# Conecta tu repositorio local con GitHub
git remote add origin https://github.com/cristiemtzz/fitness-tracker-pro.git
git branch -M main
git push -u origin main
```

### 2.2 Conectar Railway con GitHub
1. Ve a https://railway.app
2. Inicia sesión con tu cuenta
3. Click en "New Project"
4. Selecciona "Deploy from GitHub"
5. Autoriza a Railway acceder a tu GitHub
6. Selecciona el repositorio `fitness-tracker-pro`
7. Railway detectará que es un proyecto Node.js

### 2.3 Configurar variables de entorno en Railway
En el panel de Railway, ve a "Variables":
```
DATABASE_URL=mysql://usuario:contraseña@centerbeam.proxy.rlwy.net:47133/railway
JWT_SECRET=genera_una_cadena_aleatoria_larga_aqui
RESEND_API_KEY=re_Gtv5Lchv_M4YzfZ6mBkVKL3gCJHpEhx2p
NODE_ENV=production
```

### 2.4 Obtener la URL de Railway
- Railway te asignará una URL como: `https://fitness-tracker-pro-prod.up.railway.app`
- Copia esta URL, la necesitarás después

### 2.5 Verificar que Railway está corriendo
- Ve a la URL de Railway en tu navegador
- Deberías ver la página de inicio o un error 404 (es normal, el front-end está en Hostinger)

---

## PASO 3: COMPILAR FRONT-END PARA HOSTINGER

### 3.1 Compilar el proyecto
```bash
# En la carpeta del proyecto
npm run build
# O si usas pnpm:
pnpm run build
```

Esto crea una carpeta `dist/public/` con todos los archivos estáticos.

### 3.2 Actualizar la URL de API en el build
Antes de compilar, asegúrate de que `.env.production` tiene:
```
VITE_API_URL=https://fitness-tracker-pro-prod.up.railway.app
```

Luego vuelve a compilar:
```bash
npm run build
```

---

## PASO 4: SUBIR FRONT-END A HOSTINGER

### 4.1 Acceder a cPanel de Hostinger
1. Ve a https://hpanel.hostinger.com
2. Inicia sesión con tus credenciales
3. Selecciona tu dominio `thehiddencode.com.mx`
4. Click en "File Manager"

### 4.2 Crear carpeta gold-members
1. En File Manager, navega a la carpeta `public_html`
2. Click derecho → "Create Folder"
3. Nombre: `gold-members`

### 4.3 Subir archivos del front-end
1. Abre la carpeta `gold-members` que acabas de crear
2. Click en "Upload"
3. Selecciona TODOS los archivos de la carpeta `dist/public/` de tu proyecto
4. Sube los archivos

**Importante:** Sube el CONTENIDO de `dist/public/`, no la carpeta en sí.

### 4.4 Verificar que funciona
1. Ve a https://thehiddencode.com.mx/gold-members/
2. Deberías ver la página de inicio de Fitness Tracker Pro
3. Si ves errores, revisa la consola del navegador (F12)

---

## PASO 5: CONFIGURAR RESEND PARA EMAILS

### 5.1 Verificar tu dominio en Resend
1. Ve a https://resend.com/domains
2. Agrega tu dominio `thehiddencode.com.mx`
3. Sigue las instrucciones para verificar el dominio (agregar registros DNS)

### 5.2 Crear dirección de email
1. En Resend, crea una dirección de email como: `noreply@thehiddencode.com.mx`
2. Usa esta dirección en tu código si es necesario

---

## PASO 6: ACTUALIZAR VARIABLES DE ENTORNO EN PRODUCCIÓN

### 6.1 En Railway
Actualiza estas variables:
```
VITE_API_URL=https://fitness-tracker-pro-prod.up.railway.app
```

### 6.2 En tu .env.production local
```
VITE_API_URL=https://fitness-tracker-pro-prod.up.railway.app
```

---

## PASO 7: PRUEBAS FINALES

### 7.1 Probar login
1. Ve a https://thehiddencode.com.mx/gold-members/
2. Click en "DESCIFRA TU CÓDIGO" o "INICIAR SESIÓN"
3. Usa las credenciales:
   - Email: cristiemtzz@gmail.com
   - Contraseña: password123
4. Deberías entrar al dashboard

### 7.2 Probar registro
1. Ve a https://thehiddencode.com.mx/gold-members/register
2. Crea una nueva cuenta
3. Verifica que se cree correctamente

### 7.3 Probar recuperación de contraseña
1. Ve a https://thehiddencode.com.mx/gold-members/forgot-password
2. Ingresa tu email
3. Deberías recibir un email con el enlace de recuperación

---

## PASO 8: AUTOMATIZAR FUTUROS DESPLIEGUES

### 8.1 Script para compilar y subir (Windows)
Crea un archivo `deploy.bat` en la raíz del proyecto:

```batch
@echo off
echo Compilando proyecto...
npm run build

echo.
echo Archivos compilados en dist/public/
echo Sube el contenido de dist/public/ a Hostinger en /public_html/gold-members/
echo.
echo Luego, en GitHub:
echo   git add .
echo   git commit -m "Update: [describe cambios]"
echo   git push
echo.
echo Railway se actualizará automáticamente!
pause
```

Luego ejecuta:
```bash
deploy.bat
```

### 8.2 Actualizar automáticamente en GitHub
```bash
# Después de hacer cambios
git add .
git commit -m "Update: descripción de cambios"
git push

# Railway se actualizará automáticamente en 1-2 minutos
```

---

## CHECKLIST DE VERIFICACIÓN

- [ ] Proyecto descargado y dependencias instaladas
- [ ] Archivo .env.local creado para desarrollo
- [ ] Archivo .env.production creado para producción
- [ ] Repositorio creado en GitHub
- [ ] Railway conectado con GitHub
- [ ] Variables de entorno configuradas en Railway
- [ ] URL de Railway obtenida (ej: https://fitness-tracker-pro-prod.up.railway.app)
- [ ] Proyecto compilado con `npm run build`
- [ ] Carpeta gold-members creada en Hostinger
- [ ] Archivos de dist/public/ subidos a Hostinger
- [ ] https://thehiddencode.com.mx/gold-members/ funciona
- [ ] Login funciona con credenciales
- [ ] Registro funciona
- [ ] Recuperación de contraseña funciona

---

## TROUBLESHOOTING

### Error: "Cannot GET /gold-members/"
- Verifica que los archivos estén en la carpeta correcta en Hostinger
- Asegúrate de subir el CONTENIDO de dist/public/, no la carpeta en sí

### Error: "API no responde"
- Verifica que Railway está corriendo (ve a https://railway.app)
- Verifica que VITE_API_URL en .env.production es correcto
- Vuelve a compilar: `npm run build`
- Sube los archivos nuevamente a Hostinger

### Error: "Emails no se envían"
- Verifica que RESEND_API_KEY es correcto
- Verifica que tu dominio está verificado en Resend
- Revisa los logs en Resend (https://resend.com/emails)

### Error: "Base de datos no conecta"
- Verifica que DATABASE_URL es correcto
- Verifica que tienes acceso a Railway MySQL
- Prueba la conexión desde tu computadora local

---

## CONTACTO Y SOPORTE

Si tienes problemas:
1. Revisa los logs en Railway (https://railway.app)
2. Revisa la consola del navegador (F12)
3. Revisa los logs en Hostinger (cPanel → Error Logs)
4. Revisa los logs en Resend (https://resend.com/emails)

---

## NOTAS IMPORTANTES

1. **Nunca compartas tu .env.production** - Contiene claves secretas
2. **Respalda tu base de datos** - Usa Railway para esto
3. **Monitorea Railway** - Verifica que el servidor está corriendo
4. **Actualiza regularmente** - Mantén el código en GitHub actualizado
5. **Prueba en local primero** - Antes de subir a producción

---

**Última actualización:** 2025-01-07
**Versión:** 1.0
