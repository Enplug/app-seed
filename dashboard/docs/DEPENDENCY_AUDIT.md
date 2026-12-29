# Dashboard dependency audit — 2026-12-28

Commands: `pnpm audit --prod --json` and `pnpm audit --json` against the dashboard lockfile. This is the registry advisory result, not a GitHub Dependabot alert export; alerts on other manifests or stale lockfiles require separate review.

The production dependency audit reports **0 vulnerabilities**. The full audit reports **36 advisories: 24 high, 12 moderate, 0 critical**, all through development tooling. This is not a vulnerability-free development dependency tree.

Angular/CLI remain on supported major 21. Compatible overrides update semver 7 to >=7.8.6 and parse5 8 to >=8.1.1. The old blanket `>=` overrides could select incompatible majors and have been replaced. The remaining fixes require dependency major upgrades outside their parents' declared ranges; they were not forced merely to hide the report.

| Package | Advisory count | Required patched version | Development dependency paths |
| --- | ---: | --- | --- |
| minimatch | 2 | >= 11.0.8 | Angular CLI → pacote → @npmcli/package-json → glob; translation keys manager → glob |
| glob | 2 | >= 14.0.6 | Angular CLI → pacote → @npmcli/package-json; translation keys manager |
| tar | 22 | >= 8.0.2 | Angular CLI → pacote (also @npmcli/run-script → node-gyp) |
| css-what | 3 | >= 8.1.0 | Angular build → beasties → css-select; translation keys manager → cheerio → cheerio-select → css-select |
| parse5 | 1 | >= 8.1.1 | Translation keys manager → cheerio (7.x; jsdom’s 8.x path is patched) |
| domutils | 6 | >= 4.0.3 | Angular build → beasties → css-select; translation keys manager → cheerio / cheerio-select → css-select |

Update the parent tooling when compatible fixes are available. Keep production and full audits separate; do not add a blanket audit suppression or claim these development paths are unreachable merely because they are not shipped in browser bundles.

Advisory references from this audit:

- **minimatch:** [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)
- **glob:** [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c)
- **tar:** [GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm), [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4), [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73), [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg), [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5), [GHSA-6wwr-g865-f46r](https://github.com/advisories/GHSA-6wwr-g865-f46r), [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6), [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339), [GHSA-98v3-7xjr-fg83](https://github.com/advisories/GHSA-98v3-7xjr-fg83), [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh), [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x), [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27), [GHSA-p96f-8xj2-g85p](https://github.com/advisories/GHSA-p96f-8xj2-g85p), [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m), [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv), [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp), [GHSA-72fp-85cc-g945](https://github.com/advisories/GHSA-72fp-85cc-g945), [GHSA-xm6h-2993-3ch9](https://github.com/advisories/GHSA-xm6h-2993-3ch9), [GHSA-9hmx-4f52-v64x](https://github.com/advisories/GHSA-9hmx-4f52-v64x), [GHSA-5qxq-cgm8-6j7r](https://github.com/advisories/GHSA-5qxq-cgm8-6j7r), [GHSA-343g-5v7x-x325](https://github.com/advisories/GHSA-343g-5v7x-x325), [GHSA-9239-v992-p74f](https://github.com/advisories/GHSA-9239-v992-p74f)
- **css-what:** [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4), [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942), [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff)
- **parse5:** [GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84)
- **domutils:** [GHSA-42h4-gpjh-8xhf](https://github.com/advisories/GHSA-42h4-gpjh-8xhf), [GHSA-qx47-vpjg-465w](https://github.com/advisories/GHSA-qx47-vpjg-465w), [GHSA-f3vc-4w2g-4762](https://github.com/advisories/GHSA-f3vc-4w2g-4762), [GHSA-5pwf-qwq7-cwxj](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj), [GHSA-pvqx-4ghw-x6gp](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp), [GHSA-67qx-9g9r-35qr](https://github.com/advisories/GHSA-67qx-9g9r-35qr)
