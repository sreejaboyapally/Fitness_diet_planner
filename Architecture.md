# Architecture Diagram

```mermaid
graph TD
    subgraph Client [Frontend (React + Vite)]
        UI[User Interface]
        AuthComp[Auth Component]
        DietComp[Diet Planner Component]
    end

    subgraph Server [Backend (Node.js + Express)]
        API[REST API]
        AuthService[Auth Service]
        DietService[Diet Service]
        Middleware[JWT Middleware]
    end

    subgraph Database [MongoDB]
        Users[User Collection]
        Diets[Diet Plans Collection]
    end

    UI -->|HTTP Requests| API
    API --> Middleware
    Middleware --> AuthService
    Middleware --> DietService
    AuthService -->|Read/Write| Users
    DietService -->|Read/Write| Diets
```
