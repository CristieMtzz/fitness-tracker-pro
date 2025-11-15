@echo off
REM ============================================
REM SCRIPT DE DESPLIEGUE - FITNESS TRACKER PRO
REM ============================================
REM Este script automatiza el proceso de compilación
REM y despliegue a Hostinger + Railway

color 0A
cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║   FITNESS TRACKER PRO - SCRIPT DE DESPLIEGUE              ║
echo ║   https://thehiddencode.com.mx/gold-members/              ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Verificar que estamos en la carpeta correcta
if not exist "package.json" (
    echo ERROR: No se encontró package.json
    echo Asegúrate de ejecutar este script desde la raíz del proyecto
    pause
    exit /b 1
)

REM Paso 1: Instalar dependencias
echo [1/4] Instalando dependencias...
call npm install
if errorlevel 1 (
    echo ERROR: Fallo al instalar dependencias
    pause
    exit /b 1
)
echo ✓ Dependencias instaladas correctamente
echo.

REM Paso 2: Compilar proyecto
echo [2/4] Compilando proyecto...
call npm run build
if errorlevel 1 (
    echo ERROR: Fallo al compilar el proyecto
    pause
    exit /b 1
)
echo ✓ Proyecto compilado correctamente
echo.

REM Paso 3: Mostrar instrucciones de subida
echo [3/4] Preparando archivos para Hostinger...
echo.
echo ✓ Archivos compilados en: dist\public\
echo.
echo PRÓXIMOS PASOS:
echo ═════════════════════════════════════════════════════════════
echo.
echo 1. SUBIR A HOSTINGER:
echo    - Abre cPanel: https://hpanel.hostinger.com
echo    - Ve a File Manager
echo    - Navega a: public_html/gold-members/
echo    - Sube TODOS los archivos de dist\public\
echo.
echo 2. ACTUALIZAR EN GITHUB:
echo    - git add .
echo    - git commit -m "Update: [describe cambios]"
echo    - git push
echo    - Railway se actualizará automáticamente
echo.
echo 3. VERIFICAR EN NAVEGADOR:
echo    - https://thehiddencode.com.mx/gold-members/
echo.
echo ═════════════════════════════════════════════════════════════
echo.

REM Paso 4: Ofrecer abrir carpeta
echo [4/4] ¿Deseas abrir la carpeta dist\public\ en el explorador?
echo.
set /p openFolder="Escribe 's' para sí, cualquier otra tecla para no: "
if /i "%openFolder%"=="s" (
    start explorer "dist\public"
)

echo.
echo ✓ ¡Despliegue preparado correctamente!
echo.
pause
