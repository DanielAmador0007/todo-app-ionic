# Todo App Ionic

Aplicación de gestión de tareas desarrollada con Ionic Angular y Capacitor.

## Características

- 📅 Vista semanal de tareas
- ✅ Crear, editar y completar tareas
- 🎨 Categorías personalizables con colores
- 📸 Adjuntar imágenes a las tareas
- 🔔 Notificaciones locales programadas
- ⏰ Tareas con hora específica
- 🎯 Botón "Hoy" para acceso rápido
- 📱 Compatible con Android e iOS

## Requisitos Previos

- Node.js 18 o superior
- npm o yarn
- Ionic CLI: `npm install -g @ionic/cli`
- Para Android: Android Studio
- Para iOS: macOS con Xcode

## Configuración

1. Clonar el repositorio:
```bash
git clone <url-del-repositorio>
cd todo-app
```

2. Instalar dependencias:
```bash
npm install
```

3. Configurar Firebase:
   - Copia `src/environments/environment.example.ts` como `environment.ts`
   - Copia `src/environments/environment.prod.example.ts` como `environment.prod.ts`
   - Reemplaza las credenciales con tu proyecto de Firebase
   - Habilita Remote Config en Firebase Console

4. Ejecutar en navegador:
```bash
ionic serve
```

## Compilar para Android

```bash
# Compilar la aplicación
ionic build --prod

# Sincronizar con Android
npx cap sync android

# Abrir en Android Studio
npx cap open android

# O generar APK directamente
cd android
.\gradlew.bat assembleDebug
```

El APK estará en: `android/app/build/outputs/apk/debug/app-debug.apk`

## Compilar para iOS

```bash
# Compilar la aplicación
ionic build --prod

# Sincronizar con iOS
npx cap sync ios

# Abrir en Xcode (requiere macOS)
npx cap open ios
```

## Tecnologías Utilizadas

- **Framework**: Ionic Angular 8 (Standalone Components)
- **Capacitor**: 8.0.0
- **Angular**: 19
- **TypeScript**: 5.7
- **Firebase**: Remote Config
- **Plugins**: 
  - Local Notifications
  - Camera
  - Haptics
  - Status Bar

## Estructura del Proyecto

```
src/
├── app/
│   ├── home/              # Página principal con vista semanal
│   ├── pages/
│   │   ├── create-task/   # Crear/editar tareas
│   │   ├── view-task/     # Ver detalle de tarea
│   │   ├── manage-categories/ # Gestionar categorías
│   │   └── onboarding/    # Pantalla de bienvenida
│   ├── services/
│   │   ├── task.service.ts           # Gestión de tareas
│   │   ├── category.service.ts       # Gestión de categorías
│   │   ├── firebase-config.service.ts # Firebase Remote Config
│   │   └── memory.service.ts         # Monitoreo de localStorage
│   └── models/            # Interfaces TypeScript
└── environments/          # Configuración de entorno
```

## Características Principales

### Gestión de Tareas
- CRUD completo de tareas
- Asignar categorías y colores
- Adjuntar hasta 5 imágenes por tarea
- Marcar como completadas
- Filtrar por fecha

### Notificaciones
- Programar recordatorios para tareas
- Permisos automáticos en Android 13+
- Notificaciones exactas con alarmas
- IDs compatibles con Java int (< 2,147,483,647)

### Categorías
- 10 categorías predefinidas con iconos
- Colores personalizables
- Crear categorías personalizadas
- Eliminar y editar categorías

### Firebase Remote Config
- Control de características vía Firebase
- Parámetros configurables:
  - `categories_enabled`: Habilitar/deshabilitar categorías
  - Fetch interval: 60 segundos

## Buenas Prácticas Implementadas

- ✅ OnDestroy con takeUntil para evitar memory leaks
- ✅ Validación de inputs con try-catch
- ✅ Monitoreo de localStorage (límite 4.5MB)
- ✅ Change Detection optimizada (OnPush)
- ✅ TypeScript strict mode
- ✅ Manejo de errores con alertas al usuario
- ✅ Logging detallado con emojis para debugging

## Limitaciones Conocidas

- localStorage limitado a ~5MB
- Cuenta Firebase gratuita: límite de Remote Config
- IDs de notificación se reciclan cada ~31 años
- iOS requiere Mac para compilación

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.
