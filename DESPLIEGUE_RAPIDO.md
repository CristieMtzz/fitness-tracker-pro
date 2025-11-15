# ⚡ DESPLIEGUE RÁPIDO - FITNESS TRACKER PRO

## RESUMEN EN 5 PASOS

### PASO 1: Preparar el proyecto (Primera vez)
```bash
# En tu carpeta del proyecto
npm install
```

### PASO 2: Compilar para producción
```bash
# En Windows, ejecuta:
DEPLOY.bat

# O manualmente:
npm run build
```

### PASO 3: Subir a Hostinger
1. Abre cPanel: https://hpanel.hostinger.com
2. File Manager → public_html/gold-members/
3. Sube TODOS los archivos de `dist/public/`

### PASO 4: Actualizar en GitHub
```bash
git add .
git commit -m "Update: [describe cambios]"
git push
```

### PASO 5: Verificar
- Ve a https://thehiddencode.com.mx/gold-members/
- ¡Listo! Railway se actualizará automáticamente

---

## USUARIOS DE PRUEBA

| Email | Contraseña | Rol |
|-------|-----------|-----|
| cristiemtzz@gmail.com | password123 | Cliente |
| angiemtzz2208@gmail.com | password123 | Entrenador |
| ecossolucionessustentables@gmail.com | password123 | Admin |
| hanschristianricano@gmail.com | password123 | Admin |
| neriiichi07@gmail.com | password123 | Cliente |
| zapatanavit@gmail.com | password123 | Cliente |

---

## ARCHIVOS IMPORTANTES

| Archivo | Propósito |
|---------|-----------|
| GUIA_DESPLIEGUE_COMPLETA.md | Guía detallada paso a paso |
| DEPLOY.bat | Script automatizado (Windows) |
| vite.config.ts | Configuración para /gold-members/ |
| client/src/main.tsx | Configuración de API URL |
| .env.local | Variables para desarrollo |
| .env.production | Variables para producción |

---

## TROUBLESHOOTING RÁPIDO

| Problema | Solución |
|----------|----------|
| "Cannot GET /gold-members/" | Verifica que subiste los archivos a Hostinger |
| "API no responde" | Verifica que Railway está corriendo |
| "Emails no se envían" | Verifica RESEND_API_KEY en Railway |
| "Base de datos no conecta" | Verifica DATABASE_URL en Railway |

---

## CONTACTO

Para ayuda detallada, lee: **GUIA_DESPLIEGUE_COMPLETA.md**

---

**Última actualización:** 2025-01-07
