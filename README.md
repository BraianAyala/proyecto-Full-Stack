# Notes App – Full Stack

Aplicacion full stack para la gestion de notas.

El proyecto esta compuesto por:

- **Frontend** desarrollado con React + Vite + TypeScript
- **Backend** desarrollado con NestJS + TypeORM
- Comunicacion mediante una API REST

---

## Requisitos del sistema

Para ejecutar la aplicacion es necesario contar con las siguientes herramientas instaladas:

### Runtime / Motores

- **Node.js** v18.x  
  (recomendado: Node.js 18 LTS)
- **npm** v9.x o superior

> El proyecto fue desarrollado y probado con Node 18 y npm 9.

---

## Tecnologias utilizadas

### Frontend

- React 18
- Vite **v7.3.1**
- TypeScript
- Fetch API
- Proxy de desarrollo configurado en Vite (`/api` → backend)

### Backend

- NestJS
- TypeORM
- API REST
- Base de datos (configurada via TypeORM)

---

## Estructura del proyecto

```txt
Ayala-717eab/
├── backend/        # Backend NestJS
├── frontend/       # Frontend React + Vite
├── run.sh          # Script para levantar frontend y backend
└── README.md
```
## Instalación

- Clonar el repositorio:
- git clone <URL_DEL_REPOSITORIO>
- cd Ayala-717eab

## Instalar dependencias del proyecto

- npm install

## Ejecución en entorno de desarrollo

- chmod +x run.sh
- ./run.sh

## Una vez iniciado

- Frontend disponible en: http://localhost:5173
- Backend disponible en: http://localhost:3000


## Funcionalidades principales:
 -Crear notas
 -Listar notas
 -Eliminar notas
 -Persistencia de datos
 -Comunicación frontend ↔ backend mediante API REST

 ## notas:
  - El frontend utiliza un proxy configurado en Vite para redirigir las peticiones /api al backend.
  - El proyecto está pensado para ejecutarse en entorno de desarrollo local.
```
# Notes App – Full Stack

Full stack application for notes management.

The project is composed of:

- **Frontend** developed with React + Vite + TypeScript  
- **Backend** developed with NestJS + TypeORM  
- Communication through a REST API

---

## System Requirements

To run the application, the following tools must be installed:

### Runtime / Engines

- **Node.js** v18.x  
  (recommended: Node.js 18 LTS)
- **npm** v9.x or higher

> The project was developed and tested using Node 18 and npm 9.

---

## Technologies Used

### Frontend

- React 18
- Vite **v7.3.1**
- TypeScript
- Fetch API
- Development proxy configured in Vite (`/api` → backend)

### Backend

- NestJS
- TypeORM
- REST API
- Database (configured via TypeORM)

---

## Project Structure

```txt
Ayala-717eab/
├── backend/        # NestJS Backend
├── frontend/       # React + Vite Frontend
├── run.sh          # Script to start frontend and backend
└── README.md
```
## Installation

- Clone the repository:
- git clone <REPOSITORY_URL>
- cd Ayala-717eab

## Install Project Dependencies

- npm install

## Development Environment Execution

- chmod +x run.sh
- ./run.sh

## Una vez iniciado

- Frontend available at: http://localhost:5173
- Backend available at: http://localhost:3000


## Main Features:
 -Create notes
 -List notes
 -Delete notes
 -Data persistence
 -Frontend ↔ Backend communication via REST API

 ## Notes:
  - The frontend uses a proxy configured in Vite to redirect /api requests to the backend.
  - The project is intended to run in a local development environment.