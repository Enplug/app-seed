# Angular 21 dashboard migration

Scope: `app-seed/dashboard` only. No player, shared schema, root configuration, release process, or other application changes. The seed already contained Angular 21 source; this completes its dependencies, testing, and dashboard integration using the working YouTube dashboard and the earlier migrations as references.

## Conflicts and solutions

- **TypeScript 6 with Angular 21:** use TypeScript 5.9.3. Angular 21's [supported range](https://angular.dev/reference/versions) is >=5.9 and <6. Angular/CLI are updated within major 21. Node 24.22.1 and pnpm 11.17.0 are pinned for reproducible installs.
- **Karma/Jasmine and an obsolete starter test:** use Angular's [Vitest unit-test builder](https://angular.dev/guide/testing), jsdom, real components2 controls, and tests of the existing SDK contracts. No focused, skipped, todo, or conditional tests are allowed. Both application and test TypeScript configurations are checked.
- **Private component library:** consume published `@enplug/components2@1.0.9`, with explicit peers `fuse.js` and `natsort`. Declare the library's missing `date-fns` dependency through a version-scoped pnpm package extension so pnpm's isolated resolution also works in tests. No local library override, copied library build, or authentication token is included.
- **Empty ordering payload with new pagination:** components2's Save event does not provide the full changed asset list. Track the complete current view in the dashboard, stage drag/numeric/group-arrow moves, and construct `{ViewId, AppId, Assets: [{Id, Order}]}` from changed rows on Save. Fetch the complete view when the current server page is partial; preserve server orders, account/app identifiers, ascending/descending order, and page offsets. Do not submit an empty/no-op change. Keep pending order after a failed save for retry. Reset pending order for filters, sort/view changes, deletion, and duplication; merge metadata updates without dropping pending order. Preserve the existing legacy SDK save branch and confirmation text.
- **Selection and drag styling:** retain `eventCoalescing: true` so checkbox state and row highlighting agree after Material events. Scope body-attached CDK preview styles to this dashboard's asset list. Match column widths, checkbox geometry, and preview/displays/duplicate/delete positions while dragging and after dropping.
- **Search lifecycle:** subscribe to the service's asset stream; keep the root service alive when leaving the list, and clean it up when the service is destroyed. Apply one server load per page change. Empty search results remain in the library; an empty unfiltered initial library still navigates to Add.
- **Translations:** reuse only keys present in the nested English catalog. Make singular/plural references explicit so the missing-key check can find them. The existing SDK locale/catalog behavior and hardcoded editor strings remain unchanged.
- **Lint versus Angular injection:** use `inject()` for AssetService's runtime injection tokens; type-only imports must not erase constructor injection tokens. Keep Biome rather than introducing another lint framework.
- **Build and dependency policy:** produce the existing flat `dist` artifact and disable font inlining to avoid build-time font downloads. Replace unbounded `>=` security overrides with targeted updates. The 2026-12-29 follow-up adds pinned parent API migrations for the breaking tar/DOM updates; see `DEPENDENCY_AUDIT.md` for the changes and zero-finding full audit. Explicitly allow required native tooling builds; disable the unrelated Yarn build script.

## Preserved behavior

Hash routes, SDK header actions, existing list columns, name editing (including the existing `Name` compatibility field), tag filters, preview, display selection/deployment, duplicate/delete, and scheduling options are preserved. The editor still has its two existing inputs, initial values, save/cancel behavior, and additional-settings placeholder. Existing bulk edit/copy handlers remain placeholders; no functionality has been added to them. `../shared/asset-value.ts` is unchanged.

## Validation

- `pnpm install --frozen-lockfile` against the published private library.
- `pnpm run verify`: TypeScript, Biome lint (existing style warnings remain), missing translations, test policy, 33 Vitest tests with real components2 controls, and 15 Node dependency integration tests.
- Negative probes confirmed that missing English keys and focused test declarations fail verification; the probes were removed.
- Staging and production optimized builds, including copied dashboard/library translation catalogs and flat output.
- Headless Chrome with a local SDK double: native checkbox and keyboard selection, select-all, grouped moves, nonempty changed-row payload, numeric move across pages, drag column and icon geometry at 1440px and 1100px, editor values/scheduling, and return navigation.
- Dependency findings and their limitations are recorded separately in `DEPENDENCY_AUDIT.md`.

Chrome checks exercise the built dashboard and real library; the SDK double does not validate live authentication, host dialogs, or backend responses. Validate those integration details in the normal Enplug host before release.
