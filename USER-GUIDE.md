# TaskManager — Felhasználói Útmutató

> **Technológiák:** Angular 21 · ASP.NET 10 · MongoDB 8 · Docker · MCP Server  
> **Architektúra:** Microservice  
> **Verzió:** 1.0.0

---

## Tartalomjegyzék

1. [Rendszerkövetelmények](#1-rendszerkövetelmények)
2. [Gyors indítás](#2-gyors-indítás)
3. [Az alkalmazás használata](#3-az-alkalmazás-használata)
   - [Feladatlista nézet](#31-feladatlista-nézet)
   - [Feladat részletek](#32-feladat-részletek)
   - [Új feladat létrehozása](#33-új-feladat-létrehozása)
   - [Feladat szerkesztése](#34-feladat-szerkesztése)
   - [Feladat törlése](#35-feladat-törlése)
4. [API dokumentáció](#4-api-dokumentáció)
   - [Task Service](#41-task-service)
   - [User Service](#42-user-service)
   - [MCP Server](#43-mcp-server)
5. [CI/CD pipeline](#5-cicd-pipeline)
6. [Projekt struktúra](#6-projekt-struktúra)
7. [Hibaelhárítás](#7-hibaelhárítás)

---

## 1. Rendszerkövetelmények

| Eszköz | Minimális verzió |
|--------|-----------------|
| Docker | 24.x |
| Docker Compose | 2.x |
| Node.js *(csak lokális fejlesztéshez)* | 22.x |
| .NET SDK *(csak lokális fejlesztéshez)* | 10.0 |

---

## 2. Gyors indítás

### Docker Compose segítségével (ajánlott)

```bash
# 1. Klónozd a repót
git clone https://github.com/<felhasználónév>/taskmanager.git
cd taskmanager

# 2. Indítsd el az összes szolgáltatást
docker compose up --build

# 3. Nyisd meg a böngészőben
open http://localhost:4200
```

Miután az összes konténer elindult, az alábbi szolgáltatások érhetők el:

| Szolgáltatás | URL |
|-------------|-----|
| **Frontend** | http://localhost:4200 |
| **Task Service API** | http://localhost:5001 |
| **Task Service Swagger** | http://localhost:5001/swagger |
| **User Service API** | http://localhost:5002 |
| **User Service Swagger** | http://localhost:5002/swagger |
| **MCP Server** | http://localhost:5003 |
| **MCP Health** | http://localhost:5003/health |
| **MongoDB** | mongodb://localhost:27017 |

### Lokális fejlesztés (Docker nélkül)

```bash
# 1. Indítsd el a MongoDB-t
docker run -d -p 27017:27017 --name mongo mongo:8

# 2. Task Service
cd task-service/src
dotnet run
# → http://localhost:5001

# 3. User Service (új terminálban)
cd user-service/src
dotnet run
# → http://localhost:5002

# 4. MCP Server (új terminálban)
cd mcp-server/src
dotnet run
# → http://localhost:5003

# 5. Frontend (új terminálban)
cd frontend
npm install
npm start
# → http://localhost:4200
```

---

## 3. Az alkalmazás használata

### 3.1 Feladatlista nézet

Az alkalmazás megnyitásakor a feladatlista nézet jelenik meg (`/tasks`).

**Funkciók:**

- **Feladatkártyák** — minden feladat egy kártyán jelenik meg, rajta a cím, leírás, prioritás és státusz badge-dzsel, valamint a határidővel
- **Szűrés státusz szerint** — kattints a `Teendő`, `Folyamatban` vagy `Kész` gombra a lista szűréséhez; az `Összes` gomb visszaállítja a szűrőt
- **Szűrés prioritás szerint** — a `Magas`, `Közepes`, `Alacsony` gombok szintén kombinálhatók a státuszszűrővel
- **Lapozás** — az oldal alján jelenik meg, ha több oldalnyi feladat van; kattints az oldalszámokra vagy a nyíl gombokra
- **Feladat megnyitása** — kattints bármelyik kártyára a részletek megtekintéséhez
- **Új feladat** — a jobb felső sarokban lévő `+ Új feladat` gombbal

**Prioritás jelölések:**

| Badge | Jelentés |
|-------|----------|
| `↑ Magas` (piros) | Sürgős, azonnali figyelmet igényel |
| `— Közepes` (narancs) | Normál prioritású feladat |
| `↓ Alacsony` (szürke) | Ráér, alacsony sürgősségű |

**Státusz jelölések:**

| Badge | Jelentés |
|-------|----------|
| `Teendő` (szürke) | Még nem kezdték el |
| `Folyamatban` (kék) | Munka alatt |
| `Kész` (zöld) | Befejezett feladat |

---

### 3.2 Feladat részletek

Egy kártyára kattintva megnyílik a részletes nézet (`/tasks/:id`).

**Látható adatok:**
- Cím, leírás
- Prioritás és státusz badge
- Létrehozás és módosítás dátuma
- Határidő (piros színnel jelöli, ha lejárt)
- Hozzárendelt felhasználó azonosítója (ha van)

**Gyors státuszváltás:**  
A nézet alján lévő `Státusz módosítása` szekcióban kattints a kívánt státuszra — az azonnal mentésre kerül.

---

### 3.3 Új feladat létrehozása

Navigálj a `/tasks/new` oldalra, vagy kattints az `+ Új feladat` gombra.

**Kitöltendő mezők:**

| Mező | Kötelező | Leírás |
|------|----------|--------|
| Cím | ✅ | A feladat rövid neve |
| Leírás | ❌ | Részletes leírás |
| Prioritás | ✅ | Alacsony / Közepes / Magas (alapértelmezett: Közepes) |
| Határidő | ❌ | Dátum és időpont |

Kattints a `Létrehozás` gombra a mentéshez. Sikeres létrehozás után az alkalmazás visszanavigál a feladatlistára.

---

### 3.4 Feladat szerkesztése

A részletek nézetben kattints a `Szerkesztés` gombra — ez a `/tasks/:id/edit` oldalra navigál.

Minden mező módosítható, beleértve a státuszt is. Kattints a `Mentés` gombra a változtatások elmentéséhez.

---

### 3.5 Feladat törlése

A részletek nézetben kattints a `Törlés` gombra. Egy megerősítő párbeszédablak jelenik meg — kattints az `OK` gombra a végleges törléshez.

> ⚠️ A törlés visszavonhatatlan.

---

## 4. API dokumentáció

### 4.1 Task Service

**Base URL:** `http://localhost:5001/api/tasks`

| Metódus | Végpont | Leírás |
|---------|---------|--------|
| `GET` | `/api/tasks` | Összes feladat lekérése (szűrés + lapozás) |
| `GET` | `/api/tasks/{id}` | Egy feladat lekérése |
| `POST` | `/api/tasks` | Új feladat létrehozása |
| `PUT` | `/api/tasks/{id}` | Feladat módosítása |
| `DELETE` | `/api/tasks/{id}` | Feladat törlése |

**Query paraméterek (`GET /api/tasks`):**

| Paraméter | Típus | Leírás |
|-----------|-------|--------|
| `status` | string | `Todo` \| `InProgress` \| `Done` |
| `priority` | string | `Low` \| `Medium` \| `High` |
| `assignedUserId` | string | MongoDB ObjectId |
| `page` | int | Oldalszám (alapértelmezett: 1) |
| `pageSize` | int | Elemek oldalanként (alapértelmezett: 10) |

**Példa — új feladat létrehozása:**

```http
POST http://localhost:5001/api/tasks
Content-Type: application/json

{
  "title": "Tesztek írása",
  "description": "Unit és integrációs tesztek az API-hoz.",
  "priority": "High",
  "assignedUserId": null,
  "dueDate": "2025-06-01T12:00:00Z"
}
```

**Teljes request minta fájl:** `task-service/requests.http`

---

### 4.2 User Service

**Base URL:** `http://localhost:5002/api/users`

| Metódus | Végpont | Leírás |
|---------|---------|--------|
| `GET` | `/api/users` | Összes felhasználó |
| `GET` | `/api/users/{id}` | Egy felhasználó |
| `POST` | `/api/users` | Új felhasználó |
| `PUT` | `/api/users/{id}` | Felhasználó módosítása |
| `DELETE` | `/api/users/{id}` | Felhasználó törlése |

**Példa — felhasználó létrehozása:**

```http
POST http://localhost:5002/api/users
Content-Type: application/json

{
  "name": "Kovács Anna",
  "email": "anna@example.com"
}
```

---

### 4.3 MCP Server

Az MCP (Model Context Protocol) szerver lehetővé teszi, hogy AI asszisztensek (pl. Claude) közvetlenül kezeljék a feladatokat természetes nyelven.

**Végpont:** `http://localhost:5003/mcp`  
**Health check:** `http://localhost:5003/health`

**Elérhető eszközök (tools):**

| Tool neve | Leírás |
|-----------|--------|
| `ListTasks` | Feladatok listázása, opcionális szűréssel |
| `GetTask` | Egy feladat lekérése ID alapján |
| `CreateTask` | Új feladat létrehozása |
| `UpdateTaskStatus` | Feladat státuszának módosítása |
| `GetTaskSummary` | Összesítő a feladatok állapotáról |

**Csatlakozás Claude Desktophoz:**

Add hozzá a `claude_desktop_config.json` fájlhoz:

```json
{
  "mcpServers": {
    "taskmanager": {
      "url": "http://localhost:5003/mcp",
      "type": "sse"
    }
  }
}
```

Ezután Claudenak ilyen kéréseket adhatsz:
- *„Listázd a magas prioritású feladatokat!"*
- *„Hozz létre egy új feladatot: API dokumentáció, közepes prioritással!"*
- *„Adj összesítőt a projekt állapotáról!"*

---

## 5. CI/CD Pipeline

A `.github/workflows/ci.yml` fájl automatikusan fut `main` ágra való push esetén.

**Pipeline lépései:**

```
push → main
  └── Matrix build (4 párhuzamos job)
        ├── task-service   → ghcr.io/<owner>/taskmanager-task-service:latest
        ├── user-service   → ghcr.io/<owner>/taskmanager-user-service:latest
        ├── mcp-server     → ghcr.io/<owner>/taskmanager-mcp-server:latest
        └── frontend       → ghcr.io/<owner>/taskmanager-frontend:latest
```

**Minden job:**
1. Checkout — kód letöltése
2. GHCR login — `GITHUB_TOKEN` segítségével (nincs szükség külön secret-re)
3. Metadata — image tag generálás (`latest` + commit SHA)
4. Build & Push — Docker Buildx + layer cache GHA-ban

**Image-ek helye a registry-ben:**

```
ghcr.io/<github-felhasználónév>/taskmanager-task-service:latest
ghcr.io/<github-felhasználónév>/taskmanager-user-service:latest
ghcr.io/<github-felhasználónév>/taskmanager-mcp-server:latest
ghcr.io/<github-felhasználónév>/taskmanager-frontend:latest
```

---

## 6. Projekt struktúra

```
taskmanager/
├── .github/
│   └── workflows/
│       └── ci.yml                  ← GitHub Actions CI pipeline
│
├── frontend/                       ← Angular 21 alkalmazás
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── models/         ← TypeScript interfészek
│   │   │   │   └── services/       ← API + State service (Signals)
│   │   │   ├── features/
│   │   │   │   ├── task-list/      ← Feladatlista nézet
│   │   │   │   └── task-detail/    ← Részletek + form nézet
│   │   │   └── shared/
│   │   │       └── components/     ← Badge komponensek
│   │   ├── environments/           ← API URL konfiguráció
│   │   └── styles/                 ← Globális SCSS
│   ├── angular.json
│   ├── package.json
│   └── Dockerfile
│
├── task-service/                   ← ASP.NET 10 microservice
│   ├── src/
│   │   ├── Controllers/            ← TasksController
│   │   ├── Models/                 ← TaskItem, DTOs
│   │   ├── Repositories/           ← MongoDB adatelérés
│   │   ├── Services/               ← Üzleti logika
│   │   ├── Configuration/          ← MongoDbSettings
│   │   └── Program.cs
│   ├── requests.http               ← CRUD request minták
│   └── Dockerfile
│
├── user-service/                   ← ASP.NET 10 microservice
│   ├── src/
│   │   ├── Controllers/            ← UsersController
│   │   ├── Models/                 ← User, DTOs
│   │   ├── Repositories/           ← MongoDB adatelérés
│   │   ├── Services/               ← Üzleti logika
│   │   └── Program.cs
│   └── Dockerfile
│
├── mcp-server/                     ← ASP.NET 10 MCP server
│   ├── src/
│   │   ├── Tools/                  ← MCP eszközök (ListTasks, CreateTask, stb.)
│   │   ├── Services/               ← TaskServiceClient (HTTP)
│   │   └── Program.cs
│   └── Dockerfile
│
└── docker-compose.yml              ← Teljes stack lokális futtatáshoz
```

---

## 7. Hibaelhárítás

**A frontend nem éri el a backendet**

Ellenőrizd, hogy a konténerek futnak-e:
```bash
docker compose ps
```
Ha a `task-service` nem `healthy`, nézd meg a logokat:
```bash
docker compose logs task-service
```

**MongoDB kapcsolati hiba**

```bash
# Ellenőrizd, hogy a mongo konténer fut és healthy
docker compose ps mongo

# Kapcsolódj kézzel
docker exec -it taskmanager-mongo mongosh
```

**Port ütközés**

Ha valamelyik port (pl. 5001) már foglalt, módosítsd a `docker-compose.yml` fájlban:
```yaml
ports:
  - "5011:8080"   # bal oldal: host port (ezt változtatsd)
```

**Frontend build hiba (npm)**

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

**CI pipeline nem push-ol image-et**

Ellenőrizd, hogy a GitHub repo beállításaiban a `packages: write` engedély engedélyezve van-e a workflow számára:  
`Settings → Actions → General → Workflow permissions → Read and write permissions`
