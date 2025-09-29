# 🏗️ Arquitectura del Juego Educativo USB Medellín

## 📋 Resumen Ejecutivo

Este documento describe la arquitectura técnica del juego educativo desarrollado para la Universidad de San Buenaventura Medellín. El sistema está diseñado para ser escalable, mantenible y fácil de desplegar.

## 🎯 Objetivos de la Arquitectura

- **Escalabilidad**: Soporte para múltiples usuarios concurrentes
- **Mantenibilidad**: Código limpio y bien estructurado
- **Seguridad**: Autenticación JWT y validación de datos
- **Performance**: Respuesta rápida y eficiente
- **Flexibilidad**: Fácil integración con sistemas existentes

## 🏛️ Arquitectura General

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Base de       │
│   (React +      │◄──►│   (Node.js +    │◄──►│   Datos         │
│   Phaser.js)    │    │   Express)      │    │   (PostgreSQL)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Vercel        │    │   Railway/      │    │   PostgreSQL    │
│   (Hosting)     │    │   Heroku        │    │   (Cloud)       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🎨 Frontend (Cliente)

### Tecnologías Utilizadas

- **React 18**: Framework principal para la UI
- **Phaser.js 3**: Motor de juegos para puzzles interactivos
- **TailwindCSS**: Framework de CSS utilitario
- **Vite**: Bundler y servidor de desarrollo
- **React Router**: Navegación entre páginas
- **Axios**: Cliente HTTP para API calls
- **React Hot Toast**: Notificaciones en tiempo real

### Estructura de Componentes

```
src/
├── components/          # Componentes reutilizables
│   ├── Header.jsx      # Navegación principal
│   ├── Footer.jsx      # Pie de página
│   └── LoadingSpinner.jsx # Indicador de carga
├── contexts/           # Contextos de React
│   ├── AuthContext.jsx # Estado de autenticación
│   └── GameContext.jsx # Estado del juego
├── pages/              # Páginas principales
│   ├── Home.jsx        # Página de inicio
│   ├── Dashboard.jsx   # Panel principal
│   ├── GameLevel.jsx   # Nivel del juego
│   ├── Login.jsx       # Autenticación
│   ├── Register.jsx    # Registro
│   ├── Profile.jsx     # Perfil del usuario
│   └── Rewards.jsx     # Sistema de recompensas
└── main.jsx            # Punto de entrada
```

### Características del Frontend

- **Responsive Design**: Adaptable a diferentes dispositivos
- **Progressive Web App**: Funcionalidad offline básica
- **State Management**: Contextos de React para estado global
- **Game Integration**: Integración nativa con Phaser.js
- **Real-time Updates**: Notificaciones y actualizaciones en tiempo real

## ⚙️ Backend (Servidor)

### Tecnologías Utilizadas

- **Node.js**: Runtime de JavaScript
- **Express.js**: Framework web
- **PostgreSQL**: Base de datos relacional
- **JWT**: Autenticación basada en tokens
- **bcryptjs**: Hash de contraseñas
- **express-validator**: Validación de datos
- **helmet**: Seguridad HTTP
- **cors**: Cross-Origin Resource Sharing

### Estructura del Backend

```
server/
├── routes/              # Rutas de la API
│   ├── auth.js         # Autenticación y usuarios
│   ├── game.js         # Lógica del juego
│   ├── progress.js     # Progreso del usuario
│   └── rewards.js      # Sistema de recompensas
├── middleware/          # Middlewares personalizados
├── models/             # Modelos de datos
├── services/           # Lógica de negocio
├── utils/              # Utilidades y helpers
├── config/             # Configuraciones
└── index.js            # Punto de entrada
```

### Endpoints de la API

#### Autenticación (`/api/auth`)
- `POST /register` - Registro de usuarios
- `POST /login` - Inicio de sesión
- `GET /verify` - Verificación de token
- `GET /profile/:userId` - Perfil del usuario

#### Juego (`/api/game`)
- `GET /levels` - Lista de niveles
- `GET /levels/:levelId` - Nivel específico
- `GET /puzzles/:puzzleId` - Puzzle específico
- `POST /calculate-stars` - Cálculo de estrellas

#### Progreso (`/api/progress`)
- `GET /:userId` - Progreso del usuario
- `POST /:userId/update` - Actualizar progreso
- `GET /:userId/stats` - Estadísticas del usuario

#### Recompensas (`/api/rewards`)
- `GET /catalog` - Catálogo de recompensas
- `GET /user/:userId` - Recompensas del usuario
- `POST /claim-virtual` - Reclamar recompensa virtual
- `POST /request-physical` - Solicitar recompensa física

## 🗄️ Base de Datos

### Esquema Principal

```sql
-- Usuarios
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    student_id VARCHAR(100) NOT NULL,
    role VARCHAR(50) DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Progreso del usuario
CREATE TABLE user_progress (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    level_id VARCHAR(100) NOT NULL,
    puzzle_id VARCHAR(100) NOT NULL,
    stars INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    time_spent INTEGER DEFAULT 0,
    errors INTEGER DEFAULT 0,
    hints_used INTEGER DEFAULT 0,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Recompensas del usuario
CREATE TABLE user_rewards (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    reward_id VARCHAR(100) NOT NULL,
    reward_type VARCHAR(50) NOT NULL,
    claimed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'claimed'
);
```

### Características de la Base de Datos

- **Normalización**: Estructura optimizada para consultas eficientes
- **Índices**: Índices en campos de búsqueda frecuente
- **Constraints**: Validaciones a nivel de base de datos
- **Backups**: Estrategia de respaldo automático
- **Migrations**: Sistema de migraciones para cambios de esquema

## 🔐 Seguridad

### Autenticación y Autorización

- **JWT Tokens**: Tokens de acceso seguros con expiración
- **Password Hashing**: Contraseñas hasheadas con bcrypt
- **Rate Limiting**: Protección contra ataques de fuerza bruta
- **CORS**: Configuración segura de Cross-Origin
- **Input Validation**: Validación estricta de datos de entrada

### Protección de Datos

- **HTTPS**: Comunicación encriptada
- **SQL Injection**: Prevención mediante parámetros preparados
- **XSS Protection**: Headers de seguridad HTTP
- **Data Sanitization**: Limpieza de datos de entrada

## 📊 Sistema de Estrellas

### Algoritmo de Cálculo

```javascript
let stars = 5; // Máximo de estrellas

// Penalización por tiempo (más de 5 minutos = -1 estrella)
if (timeSpent > 300) stars -= 1;

// Penalización por errores (cada 2 errores = -1 estrella)
stars -= Math.floor(errorCount / 2);

// Penalización por pistas (cada pista = -0.5 estrellas)
stars -= hintsUsed * 0.5;

// Asegurar que no baje de 0 estrellas
stars = Math.max(0, Math.round(stars));
```

### Factores de Evaluación

1. **Tiempo**: Completar el puzzle rápidamente
2. **Precisión**: Minimizar errores
3. **Independencia**: Usar pocas pistas
4. **Eficiencia**: Completar en el menor número de intentos

## 🎮 Sistema de Puzzles

### Tipos de Puzzles

1. **Drag & Drop**: Arrastrar elementos a zonas correctas
2. **Quiz**: Preguntas de opción múltiple
3. **Matching**: Conectar elementos relacionados
4. **Sequencing**: Ordenar elementos en secuencia correcta

### Integración con Phaser.js

- **Scene Management**: Manejo de diferentes estados del juego
- **Physics Engine**: Física para interacciones realistas
- **Input Handling**: Gestión de eventos de usuario
- **Asset Loading**: Carga eficiente de recursos
- **State Persistence**: Guardado del estado del juego

## 🏆 Sistema de Recompensas

### Recompensas Virtuales

- **Insignias**: Logros por completar objetivos
- **Títulos**: Nombres especiales para el perfil
- **Puntos**: Sistema de puntuación acumulativa
- **Desbloqueos**: Contenido adicional desbloqueable

### Recompensas Físicas

- **Merchandise**: Productos oficiales de la universidad
- **Certificados**: Diplomas de logros académicos
- **Eventos**: Acceso a eventos especiales
- **Descuentos**: Reducciones en servicios universitarios

## 🚀 Despliegue y Escalabilidad

### Estrategia de Despliegue

- **Frontend**: Vercel (CDN global, builds automáticos)
- **Backend**: Railway/Heroku (escalado automático)
- **Base de Datos**: PostgreSQL en la nube
- **CDN**: Distribución global de assets estáticos

### Escalabilidad

- **Load Balancing**: Distribución de carga entre instancias
- **Caching**: Redis para datos frecuentemente accedidos
- **Database Sharding**: Particionamiento de base de datos
- **Microservices**: Arquitectura modular para escalado independiente

## 📈 Monitoreo y Analytics

### Métricas de Rendimiento

- **Response Time**: Tiempo de respuesta de la API
- **Throughput**: Número de requests por segundo
- **Error Rate**: Porcentaje de errores
- **User Engagement**: Tiempo de sesión y retención

### Herramientas de Monitoreo

- **Application Performance Monitoring**: New Relic o DataDog
- **Error Tracking**: Sentry para monitoreo de errores
- **User Analytics**: Google Analytics para comportamiento del usuario
- **Server Monitoring**: Uptime y métricas del servidor

## 🔄 Mantenimiento y Actualizaciones

### Estrategia de Releases

- **Feature Flags**: Activación gradual de nuevas funcionalidades
- **Blue-Green Deployment**: Despliegue sin tiempo de inactividad
- **Rollback Strategy**: Plan de reversión en caso de problemas
- **Database Migrations**: Actualizaciones seguras del esquema

### Testing

- **Unit Tests**: Pruebas de componentes individuales
- **Integration Tests**: Pruebas de integración entre módulos
- **E2E Tests**: Pruebas de flujos completos del usuario
- **Performance Tests**: Pruebas de carga y rendimiento

## 📚 Documentación y Recursos

### Para Desarrolladores

- **API Documentation**: Swagger/OpenAPI specs
- **Code Standards**: Guías de estilo y mejores prácticas
- **Architecture Decisions**: Registro de decisiones técnicas
- **Troubleshooting**: Guías de resolución de problemas

### Para Usuarios

- **User Manual**: Guía completa del usuario
- **FAQ**: Preguntas frecuentes
- **Video Tutorials**: Tutoriales en video
- **Support System**: Sistema de tickets de soporte

## 🔮 Roadmap y Futuras Mejoras

### Corto Plazo (1-3 meses)

- [ ] Integración con sistemas universitarios existentes
- [ ] Sistema de notificaciones push
- [ ] Modo offline mejorado
- [ ] Analytics avanzados

### Mediano Plazo (3-6 meses)

- [ ] Aplicación móvil nativa
- [ ] Sistema de competencias entre usuarios
- [ ] IA para personalización de contenido
- [ ] Integración con LMS

### Largo Plazo (6+ meses)

- [ ] Plataforma multi-universidad
- [ ] Sistema de certificaciones blockchain
- [ ] Realidad virtual/aumentada
- [ ] Machine Learning para adaptación de contenido

---

*Este documento se actualiza regularmente para reflejar los cambios en la arquitectura del sistema.*
