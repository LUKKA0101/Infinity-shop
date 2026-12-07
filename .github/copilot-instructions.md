# Copilot Instructions

## Project state

This is an early-stage NestJS e-commerce REST API. The README is authoritative about the feature status: many entities and DTOs exist, but authentication, business services, endpoints, and automated tests are still partially implemented. Inspect the target module before changing it and do not assume that an entity or module is fully wired into `AppModule`.

## Commands

Use npm scripts from the repository root.

- Install dependencies: `npm install` (or `npm ci` for a clean lockfile install).
- Start with PostgreSQL and the API in watch mode: `npm run start:dev`.
- Build: `npm run build`.
- Start a production build: `npm run start:prod`.
- Format source and test TypeScript: `npm run format`.
- Lint and autofix: `npm run lint`.
- Run unit tests: `npm run test`.
- Run unit tests in watch mode: `npm run test:watch`.
- Run coverage: `npm run test:cov`.
- Run one unit test: `npm run test -- --runInBand src/modules/<module>/<module>.spec.ts`
- Run unit tests matching a name: `npm run test -- --runInBand -t "<test name>"`
- Start PostgreSQL with Docker Compose: `npm run docker:up`; stop it with `npm run docker:down`.

Jest's `rootDir` is `src`, so unit spec paths should normally be written relative to `src` (for example, `npm run test -- --runInBand modules/user/user.service.spec.ts`). There is currently no `test/` directory or `test/jest-e2e.json`; the `test:e2e` script is therefore not usable until those e2e assets are added.

## Environment and database

- `src/main.ts` loads `.env` with `dotenv/config`, enables `ValidationPipe` globally, and sets the API prefix to `/api`.
- PostgreSQL settings come from `PostgresConfig` and expect `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_DATABASE`. `JWT_SECRET` is required for JWT utilities.
- Docker Compose exposes PostgreSQL on host port `5433` and container port `5432`; provide `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` in `.env`.
- TypeORM uses `synchronize: true` and discovers `*.entity.ts`/`*.entity.js` files. Treat this repository setup as development-only.

## Architecture

- `AppModule` is the composition root. It registers global configuration and TypeORM, then imports the currently wired feature modules.
- Feature modules live under `src/modules/<feature>/` and usually contain a controller, service, module, entity, and `dto/` folder.
- Modules currently wired in `AppModule`: auth, address, user, category, product, and cart. Cart-item, coupon, order, order-item, and payment have source files/entities/DTOs but are not all connected to the application module.
- TypeORM entities are the persistence model. Shared domain enums are in `src/shared/enums/`; cross-feature JWT and DTO helpers are in `src/shared/utils/`.
- Services inject repositories with `@InjectRepository(...)` and contain database/business logic. Controllers should delegate repository operations to services.
- Authentication is based on bearer JWTs. `AuthGuard` verifies `process.env.JWT_SECRET`, maps `userId` and `role` onto `Request.user`, and the Express augmentation is in `src/types/express.d.ts`.

## Repository conventions

- Use NestJS decorators for controllers, modules, providers, route parameters, and bodies. Controller routes are defined with Nest route decorators and are prefixed globally with `/api`.
- DTO naming and shape:
  - `Create<Name>Dto` for writes.
  - `Update<Name>Dto` for partial updates, commonly extending `Create<Name>Dto` with `PartialType`.
  - `<Name>ResponseDto` for serialized API output.
- Validate inbound data with `class-validator` decorators. The global pipe uses `transform: true`, `whitelist: true`, and `forbidNonWhitelisted: true`.
- Use `@Type(() => Number|Date)` for values that need class-transformer coercion, and `@Expose`/`@Exclude` on response DTO fields used with `excludeExtraneousValues`.
- Serialize response objects through `plainToInstance(..., { excludeExtraneousValues: true })` or the shared `toResponse` helper rather than returning password-bearing entities directly.
- TypeORM primary keys are UUID v4 values. New entities use `@PrimaryGeneratedColumn("uuid")`, `@CreateDateColumn`, `@UpdateDateColumn`, and `@DeleteDateColumn` when soft deletes are intended.
- Decimal database columns are typically `decimal` with precision/scale and use number/string transformers where needed (see `Product.price`).
- Category slugs are generated with `slugify(name, { lower: true, strict: true })`.
- Repository lookups that do not find a resource raise Nest exceptions such as `NotFoundException` or `ConflictException`; do not silently return a fallback object.
- Passwords are hashed through `PasswordService`; JWT generation and verification must use `JWT_SECRET`, and password fields on entities should remain `select: false`.
- Imports and exports are enforced by `eslint-plugin-simple-import-sort`, and source formatting uses double quotes, semicolons, 2-space indentation, and trailing commas.
