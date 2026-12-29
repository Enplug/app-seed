# Dashboard dependency audit — 2026-12-29

The dashboard's frozen pnpm lockfile now reports **0 vulnerabilities in the full audit and 0 in the production audit**. The pre-fix tree reported 36 advisories (24 high, 12 moderate), all through development dependencies. All 25 Dependabot alerts supplied across the three screenshots map to removed vulnerable versions in `dashboard/pnpm-lock.yaml`.

Commands: `pnpm install --frozen-lockfile`, `pnpm audit --json`, and `pnpm audit --prod --json`. This is a local registry audit plus a mapping of the three supplied screenshots, not confirmation that GitHub has rescanned an unmerged branch. Dependabot can close these alerts when the updated manifest and lockfile reach its scanned branch. No alert ignores or audit suppressions were added.

## Supplied Dependabot alerts resolved

| Alert | Vulnerability | Advisory | Resolution |
| --- | --- | --- | --- |
| #1670 | domutils: excessive CPU use in removeSubsets() on deeply nested or wide documents | [GHSA-42h4-gpjh-8xhf](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) | domutils 4.1.2 |
| #1607 | tar: newline injection in PAX headers enables entry-attribute forgery | [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m) | tar 8.2.3 |
| #1581 | tar: symlink containment bypass via entry paths ending in '/.' | [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73) | tar 8.2.3 |
| #1613 | tar: nested symlink plus '..' containment bypass | [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4) | tar 8.2.3 |
| #1608 | tar: lexical '..' escape check permits symlinks outside extraction directory | [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5) | tar 8.2.3 |
| #1601 | tar: backslash separator differential permits symlink extraction escape | [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg) | tar 8.2.3 |
| #1580 | tar: chained symlinks bypass containment (regression since 7.5.5) | [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339) | tar 8.2.3 |
| #1579 | tar: in-archive symlink chain lets target escape extraction directory | [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6) | tar 8.2.3 |
| #1574 | tar: nested symlink target escapes extraction root | [GHSA-6wwr-g865-f46r](https://github.com/advisories/GHSA-6wwr-g865-f46r) | tar 8.2.3 |
| #1583 | tar: newline-splitting PAX parser drops records and injects forged fields | [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x) | tar 8.2.3 |
| #1605 | tar: PAX size causes inconsistent GNU/PAX metadata framing | [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27) | tar 8.2.3 |
| #1602 | tar: global PAX headers inject linkpath and bypass strict validation | [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv) | tar 8.2.3 |
| #1612 | tar: small archives exhaust memory or CPU through path reservations | [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp) | tar 8.2.3 |
| #1629 | tar: deep symlink linkpaths cause quadratic getDirs heap exhaustion | [GHSA-5qxq-cgm8-6j7r](https://github.com/advisories/GHSA-5qxq-cgm8-6j7r) | tar 8.2.3 |
| #1627 | tar: uncapped linkpaths cause quadratic async path-reservation memory use | [GHSA-343g-5v7x-x325](https://github.com/advisories/GHSA-343g-5v7x-x325) | tar 8.2.3 |
| #1609 | tar: incomplete NUL-byte truncation causes name differences and async crashes | [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh) | tar 8.2.3 |
| #1572 | tar: UnpackSync extraction never completes after a failing entry | [GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm) | tar 8.2.3 |
| #1573 | tar: extraction deadlocks when linkpath is a hierarchical relative of its path | [GHSA-98v3-7xjr-fg83](https://github.com/advisories/GHSA-98v3-7xjr-fg83) | tar 8.2.3 |
| #1666 | minimatch: denial of service through globparts amplification | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | minimatch 11.0.28 |
| #1587 | tar: ReadEntry pending PAX size reapplication permits metadata-body smuggling | [GHSA-p96f-8xj2-g85p](https://github.com/advisories/GHSA-p96f-8xj2-g85p) | tar 8.2.3 |
| #1570 | glob: ignore patterns lack the braceExpandMax limit used for patterns | [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c) | glob 15.0.16 / 15.0.17 |
| #1596 | minimatch: escape() matches more or less than the literal input | [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | minimatch 11.0.28 |
| #1642 | domutils: deeply nested documents make find() and findAll() take quadratic time | [GHSA-qx47-vpjg-465w](https://github.com/advisories/GHSA-qx47-vpjg-465w) | domutils 4.1.2 |
| #1667 | domutils: comparing positions of deeply nested nodes takes quadratic time | [GHSA-pvqx-4ghw-x6gp](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp) | domutils 4.1.2 |
| #1632 | css-what: raw CSS structural delimiters permit selector scope escape / CSS injection | [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4) | css-what 8.1.0 |

The second and third screenshots' 15 additional alerts were already covered by the existing dependency fixes. A fresh full audit still reports zero findings. Inspection of the installed dependency graph confirms tar 8.2.3, minimatch 11.0.28, glob 15.0.16/15.0.17, domutils 4.1.2, and css-what 8.1.0 on these paths; there are no additional dependency changes for these follow-ups.

## Compatibility decisions

Blind major-version overrides would break functionality here. The changes are limited to dashboard dependency configuration, two pinned pnpm patches, and verification/documentation. Application source, asset schema, Angular major version, player, shared package, local certificates, and production dependency versions are unchanged.

- **tar 8.2.3:** used by patched `pacote@21.5.1`. [tar 8 replaces Node streams with promises and web streams](https://github.com/isaacs/node-tar/releases/tag/v8.0.0), so `patches/pacote@21.5.1.patch` migrates extraction to the `input` option and converts archive creation back to a Node readable at pacote's public stream boundary. Existing filtering, permissions, integrity/cache handling and metadata result fields are retained. `node-gyp` is updated to 13.2.0 through its `@npmcli/run-script` parent; that release already supports tar 8, so it needs no local patch.
- **domutils 4.1.2:** the [removeSubsets advisory specifies 4.1.0 and warns against forcing domutils 4 into Cheerio 1.2](https://github.com/advisories/GHSA-42h4-gpjh-8xhf). Angular's critical-CSS tool uses Beasties 0.5.7, whose supported parser stack uses htmlparser2 12, domhandler 6 and domutils 4. The translation key manager's only Cheerio call site is its comment-marker extractor; a pinned patch replaces those two simple container queries with htmlparser2 traversal and dom-serializer, retaining XML mode, entity handling, comment markers and `read`/`prefix` behavior. A scoped dependency removal eliminates Cheerio's obsolete DOM stack; no vulnerable package is merely hidden or renamed.
- **Other audit findings:** the supported parser stack also clears css-what and parse5 findings. Glob 13 callers move to 15.0.17, and minimatch 10 callers to 11.0.28, with archive-ignore, translation and TUF target-path compatibility checks. Exact mature pins for minimatch, path-scurry and its matcher preserve the existing 24-hour minimum-release-age rule. Previous compatible semver/parse5 fixes remain.
- **Node requirement:** tar 8 requires Node >=22 and node-gyp 13 has a more specific supported range. `engines.node` is now `^22.22.3 || ^24.15.0`; `.nvmrc` remains 24.22.1. Node 20 is no longer advertised as compatible. No global Node installation or system certificate trust settings were changed.

The patches deliberately target exact parent versions. When updating those parents, review or remove the patches, run verification and builds, and repeat both audits. Do not carry forward the version overrides without their associated API migrations.

## Validation

- Frozen install with the published private library and both tracked pnpm patches.
- `pnpm run verify`: the existing 33 Angular/Vitest tests plus 15 Node dependency compatibility tests, TypeScript, Biome lint, translation checking and the test policy. Existing CSS/lint and CommonJS build warnings remain visible.
- Compatibility tests cover directory packing, local and HTTP registry archive extraction, cached extraction, executable bin permissions, ignore patterns, malformed-archive rejection, native-header installation, Angular CLI generation, TUF path matching, eight original-versus-replacement comment fixtures, missing-key failures and translation extraction.
- Optimized production and staging builds; the candidate production artifact's nine files are byte-for-byte identical to the pre-fix artifact. Both translation catalogs remain present.
- Full and production audits report zero findings. This describes the tested lockfile at the date above, not a promise about future advisories.

## Full list of local advisories resolved

The 25 supplied alerts are included in these 36 distinct advisory IDs. A single dependency upgrade can resolve multiple alerts.

| Package | Severity | Vulnerability | Advisory |
| --- | --- | --- | --- |
| minimatch | moderate | minimatch has potential denial of service via globparts amplification | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) |
| glob | moderate | Glob: AbortSignal cancellation bypass allows post-timeout filesystem traversal | [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) |
| glob | moderate | Glob : `ignore` patterns lack the braceExpandMax limit applied to `pattern` | [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c) |
| minimatch | moderate | minimatch: minimatch.escape() output matches more or less than the literal input | [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) |
| tar | high | node-tar UnpackSync never completes sync-stream extraction after any failing entry (PEND/UNPEND imbalance) | [GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm) |
| tar | high | node-tar: Symlink containment bypass via nested symlink + '..' (lexical linkpath check) | [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4) |
| tar | high | node-tar: Symlink linkpath containment bypass via entry paths ending in '/.' | [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73) |
| tar | high | node-tar: SymbolicLink extraction escapes the extraction directory on non-Windows hosts via a backslash separator differential | [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg) |
| tar | high | node-tar: Symlink linkpath escape check is lexical: '..' after an in-archive symlink creates symlinks outside the extraction directory | [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5) |
| tar | high | node-tar: Nested symlink target can escape node-tar extraction root | [GHSA-6wwr-g865-f46r](https://github.com/advisories/GHSA-6wwr-g865-f46r) |
| tar | high | node-tar: Symlink target escapes the extraction directory through an in-archive symlink chain | [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6) |
| tar | high | node-tar: Symlink containment bypass via chained symlinks lets tar.x() create links that resolve outside the extraction directory (regression since 7.5.5) | [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339) |
| tar | high | node-tar async extraction deadlocks permanently when an entry's linkpath is a hierarchical relative of its own path | [GHSA-98v3-7xjr-fg83](https://github.com/advisories/GHSA-98v3-7xjr-fg83) |
| tar | high | node-tar: Incomplete NUL-byte truncation in ustar, GNU, and PAX names causes name differentials and async crashes | [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh) |
| tar | high | node-tar parses PAX extended headers by newline-splitting instead of length-delimiting, causing record dropping and forged-field injection | [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x) |
| tar | high | node-tar: Archive framing differential from PAX size still being applied to GNU/PAX meta entries via ReadEntry and related size/precedence inconsistencies | [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27) |
| tar | moderate | node-tar: ReadEntry pending PAX size reapplication permits metadata-body file smuggling  | [GHSA-p96f-8xj2-g85p](https://github.com/advisories/GHSA-p96f-8xj2-g85p) |
| tar | high | node-tar: Newline injection in PAX extended-header records enables entry-attribute forgery (path overwrite → npm postinstall RCE on Windows) | [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m) |
| tar | high | node-tar: Global PAX extended header injects attacker-controlled linkpath into tar.Parser entries, bypassing strict-mode validation | [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv) |
| tar | high | node-tar: A small archive exhausts memory or CPU through path-reservation bookkeeping | [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp) |
| tar | high | node-tar crashes the process with an uncaught exception on a 4-byte zstd magic header when the Node runtime lacks native zstd | [GHSA-72fp-85cc-g945](https://github.com/advisories/GHSA-72fp-85cc-g945) |
| tar | high | node-tar PathReservations.getDirs() quadratic memory amplification via unbounded symlink linkpath depth — uncatchable OOM process kill | [GHSA-xm6h-2993-3ch9](https://github.com/advisories/GHSA-xm6h-2993-3ch9) |
| tar | high | node-tar: Decompression within the ratio limit is buffered in memory without backpressure, and zero-size entries queue without bound | [GHSA-9hmx-4f52-v64x](https://github.com/advisories/GHSA-9hmx-4f52-v64x) |
| tar | high | node-tar async extract: deep symlink linkpath reaches quadratic getDirs, causing uncatchable heap-exhaustion DoS | [GHSA-5qxq-cgm8-6j7r](https://github.com/advisories/GHSA-5qxq-cgm8-6j7r) |
| tar | high | node-tar: Uncapped linkpath drives quadratic getDirs in async path reservation causing uncatchable OOM DoS | [GHSA-343g-5v7x-x325](https://github.com/advisories/GHSA-343g-5v7x-x325) |
| css-what | moderate | css-what accepts and re-emits raw CSS structural delimiters in selectors (scope-escape / CSS injection in consumers) | [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4) |
| css-what | moderate | css-what: Deeply nested selectors overflow the parser call stack | [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) |
| css-what | moderate | css-what: Serializing deeply nested selector ASTs exhausts the call stack | [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff) |
| tar | high | node-tar: Denial of service via unbounded memory allocation bypassing maxDecompressionRatio | [GHSA-9239-v992-p74f](https://github.com/advisories/GHSA-9239-v992-p74f) |
| parse5 | high | parse5: denial of service through incorrect low-surrogate pairing | [GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84) |
| domutils | high | domutils: Many nodes from deeply nested or wide documents cause excessive CPU use in removeSubsets() | [GHSA-42h4-gpjh-8xhf](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) |
| domutils | moderate | domutils: Deeply nested documents make find() and findAll() take quadratic time | [GHSA-qx47-vpjg-465w](https://github.com/advisories/GHSA-qx47-vpjg-465w) |
| domutils | moderate | domutils: Deeply nested documents overflow the call stack during text extraction | [GHSA-f3vc-4w2g-4762](https://github.com/advisories/GHSA-f3vc-4w2g-4762) |
| domutils | moderate | domutils: Deeply nested documents overflow the call stack in findOne(), existsOne() and getElementById() | [GHSA-5pwf-qwq7-cwxj](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj) |
| domutils | moderate | domutils: Comparing the positions of deeply nested nodes takes quadratic time | [GHSA-pvqx-4ghw-x6gp](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp) |
| domutils | high | domutils: Nested feed items multiply media objects in getFeed() | [GHSA-67qx-9g9r-35qr](https://github.com/advisories/GHSA-67qx-9g9r-35qr) |
