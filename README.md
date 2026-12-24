# Grow English Web

A full-stack English learning demo for Vietnamese learners. Start with a word on
the home page, reveal its Vietnamese translation, then explore a short lesson on
asking for permission. The sample content runs locally without a paid API key.

**Next.js 15 · React 19 · TypeScript · NestJS 11 · PostgreSQL · Prisma · Redis**

[Mobile prototype](https://github.com/duc99nd/grow-english-mobile) ·
[Architecture case study](https://github.com/duc99nd/english-learning-case-study) ·
[Sample content](packages/database/prisma/seed.ts)

![Grow English home page with an English vocabulary card and a Vietnamese translation toggle](docs/home.png)

## Run locally

Use **Node.js 22**, **Bun 1.4** and **Docker Compose v2**. The local setup uses
ports 3000, 4000, 55432 and 56379. Run the commands from the repository root.

```sh
git clone https://github.com/duc99nd/grow-english-web.git
cd grow-english-web
bun install --frozen-lockfile --ignore-scripts
node scripts/setup.mjs
docker compose up -d --wait
bun run db:generate
bun run db:push
bun run db:seed
```

[The setup script](scripts/setup.mjs) generates a database password and separate
JWT and CSRF secrets. It creates three ignored environment files and stops if
any of them already exist. Run it once per checkout. Keep the root `.env` file
with the Docker volume so the database password stays in sync.

Start the API and web app in separate terminals.

```sh
# Terminal 1
bun run --cwd apps/api dev
```

```sh
# Terminal 2
bun run --cwd apps/web dev
```

Open [English](http://localhost:3000/) or [Tiếng Việt](http://localhost:3000/vi).
Use `localhost` for the web app so its locale redirects and cookies use the
same hostname. The [API explorer](http://127.0.0.1:4000/api/docs) lists the
NestJS endpoints.

To stop the demo, interrupt both servers and run `docker compose down`. The
database volume persists. On subsequent runs, start Docker Compose and the two
servers again.

## Follow a request through the stack

Open [the grammar endpoint](http://localhost:3000/api/grammar) and look for
`demo-requests`. Its lesson is called **Can I borrow this?** The same result
is available [directly from NestJS](http://127.0.0.1:4000/api/grammar).

1. The [grammar hook](apps/web/src/hooks/use-grammar.ts) requests topics from
   the [Next.js route handler](apps/web/src/app/api/grammar/route.ts).
2. The [NestJS controller](apps/api/src/grammar/grammar.controller.ts) passes
   search, level and goal filters to the [grammar service](apps/api/src/grammar/grammar.service.ts).
3. Prisma queries [PostgreSQL](packages/database/prisma/schema.prisma) for
   matching topics and published lessons. The service returns the lesson list
   and summary counts.

| Area | What to explore |
| --- | --- |
| [Web application](apps/web/src) | Locale routing, learning screens and client state |
| [Shared UI](packages/ui/src) | Reusable components and styling |
| [Vocabulary](apps/api/src/vocabulary) | Word lists, learning paths and practice data |
| [Quiz rooms](apps/api/src/quiz-arena) | Socket.IO events, matchmaking and scoring |
| [Infrastructure](compose.yaml) | Local PostgreSQL and Redis for persistence, caching and queues |

## Demo boundaries

- The seed creates four vocabulary entries, one grammar lesson and one practice
  question. It can run repeatedly against the local `grow_demo` database. It
  creates no accounts or default passwords.
- The public edition uses original sample material. Full course libraries,
  recordings, production data and deployment configuration are excluded.
  Some screens show illustrative content or empty states. The listening demo
  uses speech synthesis when the browser supports it.
- The standalone placement-test administration routes return HTTP 403.
  OAuth, managed storage, AI, email and push notifications require separate
  configuration. Dictionary and translation features may contact external
  services. Use sample text when exploring them.
- This is a local development project. Review access controls, service
  credentials and deployment settings before hosting it for real users.

## Verify a change

After generating the Prisma client, run the checks from the repository root.

```sh
bun run --cwd apps/api type-check
bun run --cwd apps/web type-check
bun run --cwd apps/api test
bun run --cwd apps/web test
bun run --cwd apps/api build
bun run --cwd apps/web build
```

The Vitest suites cover API controllers, quiz rooms, learning activity, client
requests and state persistence. The health and compression tests use a mock
health service. Use the grammar request above to verify a live database read.

## Author

[Trinh Van Duc](https://github.com/duc99nd) · [Portfolio](https://duc99nd.github.io)

## License

[MIT](LICENSE). The Grow English name and logo are not covered by this license.
