# Sneaker Drop — Real-Time Limited-Edition Sneaker Reservation System

## Tech Stack

- **Backend:** node.js, express, typescript, jwt, zod, winston, morgan, bycryptjs
- **Frontend:** Next.js, TypeScript, Shadcn, TailwindCSS, Zustand, @tanstack/react-query, react-hook-form, socket.io-client, axios
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Cache / Queue:** Redis + BullMQ
- **WebSocket:** Socket.io
- **Logging:** Winston + Morgan

## Prerequisites

- Node.js >= 22
- pnpm >= 10
- PostgreSQL 15
- Redis
- Docker & Docker Compose (for containerized setup)

## Running with Docker

This is the easiest way to get started. No need to install PostgreSQL or Redis locally.

```bash
# Clone the repository
git clone https://github.com/mhShohan/sneaker-drops
cd sneaker-drops

# Build and start all services
docker compose up -d

# Check logs
docker compose logs -f
```

Once running, open **http://localhost:3000** in your browser.

To stop:

```bash
docker compose down
```

To stop and remove all data:

```bash
docker compose down -v
```

## Running without Docker

### 1. Install dependencies

```bash
# Server
cd server
pnpm install

# Client
cd client
pnpm install
```

### 2. Set up environment variables

Create a `.env` file in the `server/` directory:

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://<user>:<password>@localhost:5432/<dbname>
REDIS_URL=redis://localhost:6379
JWT_ACCESS_SECRET=your-secret-key
JWT_EXPIRES_IN=2h
CORS_ORIGIN=http://localhost:3000
RESERVATION_TTL_MS=60000
```

### 3. Set up the database

```bash
cd server

# Run migrations
pnpm migrate:dev

# Seed the database
pnpm db:seed
```

### 4. Start the server

```bash
cd server
pnpm dev
```

The API will be available at **http://localhost:4000**.

### 5. Start the client

```bash
cd client
pnpm dev
```

The frontend will be available at **http://localhost:3000**.

## Seed Data

The seed script creates:

- **1 admin user:** `admin@example.com` / `pass1234`
- **3 regular users:** `user1@example.com`, `user2@example.com`, `user3@example.com` / `pass1234`
- **6 sneaker drops** with varying stock and statuses
