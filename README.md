# Library Management System

A NestJS + Prisma + PostgreSQL REST API for a library's book catalog. The `api/` folder holds the data layer (Book, Genre, User, Review) plus CRUD endpoints.

## Setup

1. Install Node.js LTS and confirm with `node -v`.
2. Create a free hosted PostgreSQL database on [Neon](https://neon.tech) or [Supabase](https://supabase.com) and copy its connection string.
3. Install and configure the project:

```bash
cd api
npm install                 # also runs `prisma generate`
cp .env.example .env        # then fill in DATABASE_URL, JWT_SECRET, SEED_LIBRARIAN_PASSWORD
npx prisma migrate dev --name init   # creates the tables on your hosted DB
npx prisma db seed          # 5 genres, 16 books, 2 users, 1 review
npm run start:dev           # http://localhost:3000
```

Browse the data with `npx prisma studio`.

> Supabase tip: use the direct connection string (port 5432) for migrations; the pooled string (port 6543) can break `migrate dev`.

## Endpoints

| Resource | Routes | Access |
| --- | --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login` | Public (login limited to 5/min per IP) |
| Books | `GET /books`, `GET /books/:id` | Public |
| Books | `POST /books`, `PATCH/DELETE /books/:id` | LIBRARIAN |
| Genres | `GET /genres`, `GET /genres/:id` | Public |
| Genres | `POST /genres`, `PATCH/DELETE /genres/:id` | LIBRARIAN |
| Users | `GET /users/profile` | Any logged-in user |
| Users | `GET /users`, `GET/PATCH/DELETE /users/:id` | LIBRARIAN |

`GET /books` accepts `genreId`, `search` (title or author, case-insensitive), `page` (default 1) and `limit` (default 10, max 100) and returns `{ data, meta: { total, page, limit, totalPages } }`.

Send the token from login as `Authorization: Bearer <token>`. A ready-made Postman collection is in `docs/postman_collection.json`.

Bodies are validated globally: unknown fields return `400`, missing records return `404`.

## Schema Decisions

**Why Book references Genre instead of embedding it.** A `Book` stores only a `genreId` foreign key with a `@relation` to the `Genre` table; the genre's data is not copied into each book row.

- **One source of truth.** A genre's name lives in exactly one row. Renaming "Self-Help" to "Personal Development" is a single update, not a rewrite of every book that carries a copy.
- **No drift or typos.** Embedded strings invite "Sci-Fi", "SciFi" and "Science Fiction" for the same genre. A foreign key makes it impossible for a book to point at a genre that doesn't exist, and `Genre.name` is `@unique`.
- **Genre is an entity in its own right.** It has its own attributes (`description`) and its own queries ("all books in Technology"), which are a simple indexed lookup on `Book.genreId`.
- **Cheap to extend.** Adding fields to a genre later doesn't touch the book table.
- **Trade-off.** Reading a book with its genre needs a join (`include: { genre: true }`). For a catalog this size that cost is negligible, and Prisma makes it one line.

Other decisions:

- **`Role` enum (`PATRON`, `LIBRARIAN`)** on `User`, defaulting to `PATRON`. An enum is enforced by the database, so a typo like "librarain" can't be stored, and it gives later authorization code a closed set to check against.
- **`Book.genreId` is required**, so every book belongs to a genre. `isbn` is optional but `@unique`, because older books may lack one and the seed uses it to stay idempotent.
- **`Review` (stretch)** links a `Book` and a `User` with a `rating` and optional `comment`. `@@unique([bookId, userId])` limits each user to one review per book, and `onDelete: Cascade` removes reviews when their book or user is deleted. Deleting a genre that still has books is blocked by default, which protects the catalog.
- **Seed is idempotent**: it uses `upsert` keyed on unique fields, so running it twice doesn't create duplicates.

### Prisma vs. a document database (stretch)

What felt different: in a document database like MongoDB my first instinct would be to nest the genre (or even the reviews) inside each book document so one read returns everything. In Prisma I model each concept as its own table and describe the link in the schema, then pull related data in only when needed with `include`. The schema file also acts as a single, typed contract: the database and the generated TypeScript client both follow it, so a mistake like a wrong field name or a missing `genreId` is caught at compile time or by the database, rather than silently stored as a malformed document.

## Tests

```bash
cd api
npm test          # unit tests, no database needed
```
