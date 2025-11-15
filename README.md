# 🏋️ Fitness Tracker Pro

**Plataforma completa de gestión de entrenamientos para entrenadores personales y clientes**

Una aplicación web moderna y profesional que permite a los entrenadores gestionar clientes, crear rutinas personalizadas, y hacer seguimiento del progreso de sus clientes en tiempo real.

---

## ✨ Características Principales

### Para Entrenadores 👨‍🏫

- **Dashboard completo** con métricas en tiempo real
- **Gestión de clientes** con perfiles detallados
- **Biblioteca de 22 ejercicios** precargados con videos
- **Creador de rutinas** personalizado por día
- **Sistema de invitaciones** por email
- **Seguimiento de progreso** de cada cliente
- **Visualización de estadísticas** con gráficas interactivas

### Para Clientes 💪

- **Dashboard personal** con métricas de progreso
- **Rutinas asignadas** por el entrenador
- **Registro de entrenamientos** con series, repeticiones y peso
- **Gráficas de progreso** (peso, volumen, distribución muscular)
- **Comparación de fotos** de progreso
- **Sistema de comentarios** con el entrenador
- **Historial completo** de entrenamientos

---

## 🚀 Inicio Rápido

### Requisitos Previos

- **Node.js** 18+ (Descarga desde https://nodejs.org/)
- **pnpm** (Se instala con `npm install -g pnpm`)
- **Base de datos** MySQL/TiDB o SQLite

### Instalación en 5 pasos

```bash
# 1. Clonar o descargar el proyecto
cd fitness-tracker-pro

# 2. Instalar dependencias
pnpm install

# 3. Configurar variables de entorno
# Crea un archivo .env (ver ejemplo abajo)

# 4. Crear base de datos
pnpm db:push

# 5. Cargar ejercicios iniciales
pnpm exec tsx server/seed.ts

# 6. Iniciar la aplicación
pnpm dev
```

Abre http://localhost:3000 en tu navegador. ✅

---

## ⚙️ Configuración

### Archivo `.env`

Crea un archivo `.env` en la raíz del proyecto:

```env
# Base de datos (elige una opción)
DATABASE_URL=file:./db.sqlite                                    # SQLite (local)
# DATABASE_URL=mysql://user:pass@host:port/database             # MySQL/TiDB

# Autenticación
JWT_SECRET=tu-secreto-super-seguro-cambialo-en-produccion
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im

# Información de la aplicación
VITE_APP_TITLE=Fitness Tracker Pro
VITE_APP_LOGO=/logo.png
VITE_APP_ID=fitness-tracker-pro

# Administrador
OWNER_OPEN_ID=admin
OWNER_NAME=Administrador

# APIs (opcional)
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=
```

---

## 📚 Documentación

- **[GUIA_INSTALACION_COMPLETA.md](GUIA_INSTALACION_COMPLETA.md)** - Guía detallada paso a paso (para principiantes)
- **[COMANDOS_RAPIDOS.md](COMANDOS_RAPIDOS.md)** - Referencia rápida de comandos
- **[DOCUMENTACION.md](DOCUMENTACION.md)** - Documentación técnica completa
- **[GUIA_COMPLETA.md](GUIA_COMPLETA.md)** - Guía de uso de la aplicación

---

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React 19** - Framework de UI
- **TypeScript** - Tipado estático
- **Tailwind CSS 4** - Estilos
- **shadcn/ui** - Componentes UI
- **tRPC** - Cliente API type-safe
- **Chart.js** - Gráficas interactivas
- **Wouter** - Enrutamiento

### Backend
- **Express 4** - Servidor HTTP
- **tRPC 11** - API type-safe
- **Drizzle ORM** - ORM para base de datos
- **MySQL/TiDB** - Base de datos
- **JWT** - Autenticación
- **S3** - Almacenamiento de imágenes

---

## 📊 Estructura del Proyecto

```
fitness-tracker-pro/
├── client/                 # Frontend (React + TypeScript)
│   ├── public/            # Archivos estáticos
│   └── src/
│       ├── pages/         # Páginas de la aplicación
│       ├── components/    # Componentes reutilizables
│       ├── hooks/         # Hooks personalizados
│       ├── lib/           # Utilidades
│       └── contexts/      # Contextos de React
│
├── server/                # Backend (Express + tRPC)
│   ├── _core/            # Configuración del servidor
│   ├── routers.ts        # Rutas de la API
│   ├── db.ts             # Funciones de base de datos
│   ├── seed.ts           # Datos iniciales
│   └── storage.ts        # Integración con S3
│
├── drizzle/              # Base de datos
│   ├── schema.ts         # Esquema de tablas
│   └── migrations/       # Migraciones
│
├── shared/               # Código compartido
│   └── const.ts          # Constantes
│
└── package.json          # Dependencias
```

---

## 🗄️ Base de Datos

### Tablas Principales

1. **users** - Usuarios del sistema
2. **client_profiles** - Perfiles de clientes
3. **trainer_profiles** - Perfiles de entrenadores
4. **exercises** - Biblioteca de ejercicios (22 precargados)
5. **routines** - Rutinas creadas por entrenadores
6. **routine_days** - Días de cada rutina
7. **routine_day_exercises** - Ejercicios por día
8. **routine_assignments** - Asignación de rutinas a clientes
9. **workouts** - Entrenamientos realizados
10. **workout_exercises** - Ejercicios de cada entrenamiento
11. **workout_sets** - Series de cada ejercicio
12. **comments** - Comentarios entre cliente y entrenador
13. **progress_photos** - Fotos de progreso
14. **body_measurements** - Medidas corporales
15. **personal_records** - Records personales

---

## 🎨 Características Técnicas

### Seguridad
- ✅ Autenticación con JWT
- ✅ Roles de usuario (cliente, entrenador, admin)
- ✅ Validación de datos con Zod
- ✅ Protección de rutas

### Rendimiento
- ✅ Optimistic updates en UI
- ✅ Carga lazy de componentes
- ✅ Caché de consultas con tRPC
- ✅ Imágenes optimizadas en S3

### Experiencia de Usuario
- ✅ Diseño responsive (móvil y desktop)
- ✅ Gráficas interactivas en tiempo real
- ✅ Estados de carga y errores
- ✅ Notificaciones toast
- ✅ Tema claro/oscuro

---

## 📱 Capturas de Pantalla

### Dashboard del Entrenador
![Dashboard Entrenador](docs/screenshots/trainer-dashboard.png)

### Biblioteca de Ejercicios
![Ejercicios](docs/screenshots/exercises-library.png)

### Creador de Rutinas
![Crear Rutina](docs/screenshots/create-routine.png)

### Dashboard del Cliente
![Dashboard Cliente](docs/screenshots/client-dashboard.png)

---

## 🚀 Comandos Disponibles

```bash
# Desarrollo
pnpm dev              # Iniciar servidor de desarrollo
pnpm build            # Compilar para producción
pnpm preview          # Vista previa de producción

# Base de datos
pnpm db:push          # Aplicar cambios de esquema
pnpm db:studio        # Abrir interfaz visual de DB
pnpm db:migrate       # Ejecutar migraciones

# Calidad de código
pnpm type-check       # Verificar tipos TypeScript
pnpm lint             # Ejecutar linter
pnpm format           # Formatear código

# Utilidades
pnpm exec tsx server/seed.ts    # Cargar datos iniciales
```

---

## 🤝 Contribuir

Este proyecto fue creado con **Manus AI** y está listo para ser personalizado según tus necesidades.

### Cómo personalizar:

1. **Cambiar el logo:** Reemplaza `client/public/logo.png`
2. **Cambiar colores:** Edita `client/src/index.css`
3. **Agregar ejercicios:** Usa la interfaz o edita `server/seed.ts`
4. **Modificar rutinas:** Personaliza en `server/routers.ts`

---

## 📄 Licencia

Este proyecto es de uso personal. Puedes modificarlo y adaptarlo a tus necesidades.

---

## 🆘 Soporte

Si tienes problemas:

1. Revisa la **[Guía de Instalación Completa](GUIA_INSTALACION_COMPLETA.md)**
2. Consulta la sección de **Solución de Problemas**
3. Verifica que todas las dependencias estén instaladas
4. Asegúrate de que el archivo `.env` esté configurado correctamente

---

## 🎉 ¡Listo para usar!

Tu aplicación de fitness está completamente funcional y lista para gestionar entrenamientos profesionales.

**Características incluidas:**
- ✅ 22 ejercicios precargados con videos
- ✅ Sistema completo de rutinas
- ✅ Seguimiento de progreso con gráficas
- ✅ Gestión de clientes
- ✅ Sistema de invitaciones
- ✅ Almacenamiento de imágenes
- ✅ Diseño profesional y responsive

**¡Empieza ahora!**

```bash
pnpm dev
```

Abre http://localhost:3000 y comienza a entrenar. 💪

---

**Desarrollado con ❤️ usando Manus AI**
