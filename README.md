# Task Board

Task board es una aplicación web para organizar proyectos y gestionar tareas de forma visual. La idea es tener en un mismo sitio los proyectos, las tareas pendientes y el trabajo que se está llevando a cabo, sin depender de listas dispersas o de herramientas demasiado complejas.

Cada usuario puede crear sus propios proyectos y organizar el trabajo en tableros con distintas columnas. También puede compartir tareas concretas con otros usuarios para que colaboren en ellas, sin necesidad de darles acceso a todo el proyecto.

## ¿Qué permite hacer?

- **Gestión de proyectos:** crear, consultar y eliminar proyectos propios.
- **Tableros de tareas:** cada proyecto cuenta con un tablero organizado en cuatro columnas: Ideas, To do, Doing y Done.
- **Gestión de tarjetas:** crear tareas con título y descripción, y añadir objetivos para dividir el trabajo en pasos más pequeños.
- **Seguimiento de objetivos:** marcar los objetivos como completados a medida que se avanza.
- **Colaboración por tarjeta:** añadir colaboradores mediante su dirección de correo electrónico.
- **Panel personal:** consultar los proyectos propios y, por separado, las tarjetas en las que se participa como colaborador.

La colaboración está pensada para que cada persona tenga únicamente los permisos que necesita. El propietario de una tarjeta puede modificarla, moverla entre columnas y gestionar sus colaboradores. Los colaboradores pueden consultar la tarjeta y marcar sus objetivos, pero no modificar sus datos principales ni cambiarla de columna.

De esta forma, alguien puede participar en una tarea sin tener acceso al resto del proyecto.

## Modelo de datos

La aplicación utiliza una base de datos relacional. Las entidades principales y sus relaciones son las siguientes:

```mermaid
erDiagram
    User ||--o{ Project : "crea"
    User ||--o{ Card : "es propietario"
    User ||--o{ CardCollaborator : "participa"
    Project ||--o{ Column : "contiene"
    Column ||--o{ Card : "organiza"
    Card ||--o{ Objective : "incluye"
    Card ||--o{ CardCollaborator : "tiene"

    User {
        Int id PK
        String name
        String email UK
        String password
    }

    Project {
        Int id PK
        String name
        String description
        Int ownerId FK
    }

    Column {
        Int id PK
        String name
        Int projectId FK
    }

    Card {
        Int id PK
        String title
        String description
        Int ownerId FK
        Int columnId FK
    }

    Objective {
        Int id PK
        String description
        Boolean isCompleted
        Int cardId FK
        Int completedById FK
    }

    CardCollaborator {
        Int cardId PK, FK
        Int userId PK, FK
        DateTime addedAt
    }
```

### Cómo se relacionan las entidades

- **User – Project:** un usuario puede crear varios proyectos. Cada proyecto tiene un propietario.
- **Project – Column:** cada proyecto contiene sus propias columnas. Al crear un proyecto se generan las columnas iniciales del tablero.
- **Column – Card:** las tarjetas pertenecen a una columna y, a través de ella, a un proyecto.
- **User – Card:** cada tarjeta tiene un usuario propietario, responsable de gestionarla.
- **Card – Objective:** una tarjeta puede tener varios objetivos.
- **Card – CardCollaborator – User:** esta tabla intermedia permite relacionar usuarios con tarjetas y gestionar la colaboración. Su clave primaria compuesta evita que un mismo usuario se añada dos veces a la misma tarjeta.

El campo `completedById` de los objetivos permite registrar qué usuario marcó un objetivo como completado.

## Tecnologías utilizadas

| Tecnología         | Uso en el proyecto                                                             |
| ------------------ | ------------------------------------------------------------------------------ |
| **HTML5**          | Estructura de las páginas.                                                     |
| **CSS3**           | Estilos y personalización de la interfaz.                                      |
| **JavaScript**     | Interacciones del navegador y comunicación con el servidor mediante `fetch`.   |
| **Bootstrap**      | Componentes y diseño responsive.                                               |
| **Node.js**        | Entorno de ejecución del servidor.                                             |
| **Express**        | Creación de rutas y API REST.                                                  |
| **PostgreSQL**     | Base de datos relacional.                                                      |
| **Prisma ORM**     | Definición del modelo de datos y consultas a la base de datos.                 |
| **Zod**            | Validación de datos recibidos por la aplicación.                               |
| **Docker Compose** | Ejecución y coordinación de los servicios de la aplicación y la base de datos. |

## Estructura general

La aplicación sigue una arquitectura cliente-servidor:

1. El navegador muestra la interfaz y gestiona las interacciones del usuario.
2. JavaScript realiza peticiones HTTP al servidor.
3. Express recibe las peticiones, comprueba la sesión y aplica las reglas de acceso.
4. Prisma se encarga de comunicarse con PostgreSQL.
5. El servidor devuelve una respuesta, normalmente en formato JSON, que el navegador utiliza para actualizar la interfaz.

Las comprobaciones de permisos se realizan también en el backend. No basta con ocultar botones en la interfaz: el servidor debe comprobar que el usuario tiene autorización para realizar cada operación.

## Ejecución del proyecto

El proyecto utiliza Docker Compose para levantar los servicios necesarios sin tener que instalar PostgreSQL directamente en el equipo.

### Requisitos

- Docker
- Docker Compose
- Git

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd TaskBoard
```

### 2. Configurar las variables de entorno

Crea un archivo `.env` en la raíz del proyecto con las variables necesarias:

```env
POSTGRES_USER=tu_usuario
POSTGRES_PASSWORD=tu_contraseña
POSTGRES_DB=taskboard
SESSION_SECRET=una_clave_larga_y_aleatoria
```

No subas este archivo al repositorio, ya que contiene información privada.

### 3. Iniciar los servicios

```bash
docker compose up --build
```

Docker Compose construirá la imagen de la aplicación e iniciará los contenedores. La aplicación y PostgreSQL se ejecutarán como servicios separados.

### 4. Aplicar las migraciones

Si es la primera vez que se configura la base de datos:

```bash
docker compose exec app npx prisma migrate dev
```

Este comando aplica las migraciones de Prisma y crea las tablas necesarias en PostgreSQL.

### 5. Abrir la aplicación

Una vez iniciados los servicios, accede desde el navegador a:

```text
http://localhost:3000
```
