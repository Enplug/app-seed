# App Seed dashboard

The Angular 21 dashboard edits the existing `AssetValue` from `../shared` (`name`, optional `Name`, and `someSetting`). The player and shared package are separate packages.

## Setup

```sh
nvm install
nvm use
corepack enable
pnpm install --frozen-lockfile
pnpm run start:local
```

Use Node 24.22.1 from `.nvmrc` and pnpm 11.17.0 from `packageManager`. The security-updated tooling supports Node `^22.22.3 || ^24.15.0`; Node 20 is no longer supported. Installing requires npm access to the private `@enplug` scope. Refresh npm login locally if the private package returns 401/404; never commit credentials.

The existing development URL is `https://localhost.enplug.in:50000`. Configure that hostname locally and supply the existing, untracked `../cert/certificate.pem` and `../cert/key.pem`. Open the dashboard through its Enplug host so the dashboard SDK has its parent frame. `start:dev` and `start:staging` retain their environment configurations.

## Checks and builds

```sh
pnpm run verify
pnpm run build:staging
pnpm run build:prod
pnpm audit --prod
pnpm audit
```

`verify` runs application and test type checking, Biome lint, missing translation detection, the focused/disabled-test policy, Angular's Vitest suite using jsdom, and Node tests of the patched dependency integrations. `pnpm test` runs tests in watch mode. Existing Biome style warnings are reported without changing the dashboard's CSS behavior. `i18n:find` fails for referenced keys absent from `src/assets/i18n/en.json`; add actual English text before referencing a new key. Unused existing keys do not fail the check.

Builds produce `dist/index.html` and its adjacent bundles. Font inlining is disabled; existing font URLs remain available at runtime. Build warnings about the library's CommonJS `natsort` dependency remain visible.

Read [migration decisions and validation](docs/ANGULAR_21_MIGRATION.md) and the [dependency audit](docs/DEPENDENCY_AUDIT.md). Generated `node_modules`, `.angular/cache`, and `dist` stay ignored. There is no configured dashboard release command in this seed.

Dependency patches in `patches/` are installed automatically by pnpm. Keep them with `pnpm-workspace.yaml` and the lockfile; `pnpm run test:dependencies` checks their compatibility. See the audit document before updating their parent packages.
