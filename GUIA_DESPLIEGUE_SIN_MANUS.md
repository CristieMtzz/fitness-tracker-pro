# 🚀 GUÍA DE DESPLIEGUE - FITNESS TRACKER PRO

## Objetivo
Desplegar **Fitness Tracker Pro** en tu dominio **thehiddencode.com.mx/gold-members/** sin depender de Manus.

---

## 📋 Requisitos Previos

1. **Cuenta GitHub** (cristiemtzz@gmail.com) ✅
2. **Cuenta Railway.app** (conectada con GitHub) 
3. **Acceso cPanel** en Hostinger
4. **Variables de entorno** configuradas
5. **Base de datos MySQL** en Railway

---

## 🔧 PASO 1: Configurar Variables de Entorno

### En tu computadora local, crea `.env.local`:

```bash
# Database
DATABASE_URL="mysql://username:password@centerbeam.proxy.rlwy.net:47133/railway"

# JWT
JWT_SECRET="tu_secret_jwt_aqui"

# Resend (Email)
RESEND_API_KEY="re_Gtv5Lchv_M4YzfZ6mBkVKL3gCJHpEhx2p"

# OAuth (si lo necesitas)
VITE_APP_ID="tu_app_id"
OAUTH_SERVER_URL="https://api.manus.im"
VITE_OAUTH_PORTAL_URL="https://manus.im/login"

# App Config
VITE_APP_TITLE="Fitness Tracker Pro"
VITE_APP_LOGO="/logo.png"

# Frontend
VITE_FRONTEND_API_URL="https://api.gold-members.thehiddencode.com.mx"
```

---

## 🏗️ PASO 2: Construir el Proyecto Localmente

```bash
# En tu computadora
cd fitness-tracker-pro

# Instalar dependencias
pnpm install

# Compilar front-end
pnpm run build

# El resultado estará en: dist/public/
```

---

## 📤 PASO 3: Subir Front-End a Hostinger

1. **Accede a cPanel** en Hostinger
2. **File Manager** → Navega a `/public_html/`
3. **Crea carpeta** `gold-members`
4. **Sube archivos** de `dist/public/` a `/public_html/gold-members/`

### Estructura esperada:
```
/public_html/
  └── gold-members/
      ├── index.html
      ├── assets/
      ├── css/
      └── js/
```

---

## 🚀 PASO 4: Desplegar Back-End en Railway

### 4.1 Crear Repositorio en GitHub

```bash
# En tu computadora
cd fitness-tracker-pro

git init
git add .
git commit -m "Initial commit - Fitness Tracker Pro"
git branch -M main
git remote add origin https://github.com/cristiemtzz/fitness-tracker-pro.git
git push -u origin main
```

### 4.2 Conectar Railway con GitHub

1. **Accede a [railway.app](https://railway.app)**
2. **New Project** → **Deploy from GitHub**
3. **Conecta tu cuenta GitHub**
4. **Selecciona** `fitness-tracker-pro`
5. **Railway detectará** que es un proyecto Node.js

### 4.3 Configurar Variables en Railway

En el dashboard de Railway, ve a **Variables**:

```
DATABASE_URL=mysql://username:password@centerbeam.proxy.rlwy.net:47133/railway
JWT_SECRET=tu_secret_jwt_aqui
RESEND_API_KEY=re_Gtv5Lchv_M4YzfZ6mBkVKL3gCJHpEhx2p
VITE_APP_TITLE=Fitness Tracker Pro
NODE_ENV=production
```

### 4.4 Obtener URL de Railway

Después del despliegue, Railway te dará una URL como:
```
https://fitness-tracker-pro-production.up.railway.app
```

---

## 🔗 PASO 5: Conectar Front-End con Back-End

### En `client/src/main.tsx`, verifica que esté configurado:

```typescript
const API_URL = 
  process.env.NODE_ENV === 'production'
    ? 'https://fitness-tracker-pro-production.up.railway.app'
    : 'http://localhost:3000';
```

### Reconstruir y subir:

```bash
pnpm run build
# Sube nuevamente a Hostinger
```

---

## 🌐 PASO 6: Configurar Dominio

### En Hostinger cPanel:

1. **Addon Domains** → Agregar `thehiddencode.com.mx`
2. **Apuntar a** `/public_html/`
3. **SSL Certificate** → Generar certificado gratuito

### Verificar en navegador:
```
https://thehiddencode.com.mx/gold-members/
```

---

## 🧪 PASO 7: Pruebas

### Prueba Local:
```bash
pnpm run dev
# Accede a http://localhost:3000
```

### Prueba en Producción:
```
https://thehiddencode.com.mx/gold-members/
```

### Credenciales de Prueba:
- **Admin:** ecossolucionessustentables@gmail.com / password123
- **Trainer:** angiemtzz2208@gmail.com / password123
- **Cliente:** cristiemtzz@gmail.com / password123

---

## 📊 PASO 8: Verificar Funcionalidades

- ✅ Login/Register funciona
- ✅ Recuperación de contraseña envía emails
- ✅ Dashboard muestra gráficos
- ✅ Entrenamientos se guardan
- ✅ Invitaciones por email funcionan
- ✅ Rutinas se asignan correctamente

---

## 🔄 Actualizaciones Futuras

### Para actualizar el código:

```bash
# En tu computadora
git add .
git commit -m "Descripción de cambios"
git push origin main

# Railway automáticamente redesplegará
```

---

## 🆘 Troubleshooting

### Error: "Cannot connect to database"
- Verifica que `DATABASE_URL` sea correcto
- Asegúrate que Railway tiene acceso a tu MySQL

### Error: "API not found"
- Verifica que Railway está corriendo
- Comprueba que `VITE_FRONTEND_API_URL` apunta a Railway

### Error: "Emails no se envían"
- Verifica `RESEND_API_KEY` es correcto
- Comprueba que el email está verificado en Resend

---

## 📞 Soporte

Para problemas específicos:
1. Revisa logs en Railway: **Deployments** → **Logs**
2. Revisa console del navegador (F12)
3. Verifica conexión a base de datos

---

## ✅ Checklist Final

- [ ] Repositorio en GitHub creado
- [ ] Railway conectado y desplegando
- [ ] Variables de entorno configuradas
- [ ] Front-end subido a Hostinger
- [ ] Dominio apuntando correctamente
- [ ] SSL certificado activo
- [ ] Login funciona
- [ ] Gráficos se muestran
- [ ] Emails se envían
- [ ] Entrenamientos se guardan

---

**¡Tu aplicación está lista para producción!** 🎉
