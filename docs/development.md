# Development and testing

## Development

Run `npm ci`, `npm run build`, and `npm test`. `npm pack` builds a package containing
compiled declarations, the empty runtime module, and the Python contract stub.
Test the archive in an external plugin to catch missing files and accidental
imports into the Nova checkout. No publish operation is part of these scripts.

`python/provider.pyi` documents the structural Python provider boundary; it is not
a runtime Python dependency. Providers are loaded by Nova's scientific toolkit.
A provider returns a selected reader with `sample_kind` set to `complex` or
`detected`; source selection is one-based, while reads use zero-based slices.
Readers must close their files and support bounded window reads. Metadata, axes,
calibration and native crop operations are optional provider capabilities; see the
host's plugin manual for the complete scientific adapter contract. The dynamic
scientific module's runtime API is not yet independently version-negotiated.

Host validation remains in Nova in this first extraction. Types improve authoring
but do not establish trust or validate runtime plugin output.

## Continuous integration

[SDK CI](../.github/workflows/ci.yml) runs on pushes, pull requests, and manual
requests. It builds and checks the public contracts on Node 22 and 24, validates
the Python provider stub's syntax, and packs the SDK. The Node 24 job uploads the
installable archive as the `nova-plugin-sdk` artifact, retained for 14 days.
The workflow does not publish packages or require either sibling repository.

## Source organization

`src/index.ts` is the public export entry point. Contracts are grouped into
`plugin.ts`, `context.ts`, `image.ts`, and focused modules for metadata, axes,
scaling, color scales, cropping, pixels, slices, regions, histograms, numerical
export, and ribbon contributions. Cross-module dependencies use type-only imports.
Consumers should continue importing from `@nova/plugin-sdk`; internal module paths
are not package exports. This split does not change the public API or introduce
runtime dependencies.

## Documentation style

Document every public type, interface, and member with multiline JSDoc, including
members of nested object types. Keep documentation lines within 80 characters,
including indentation and comment markers. Describe units, indexing conventions,
optional behavior, and capability meaning where relevant. Every function or
method must document each argument with `@param` and its result with `@returns`,
including callbacks and functions that return `void`.

`npm run lint:docs` checks these rules. It is also part of `npm test`, so the SDK
CI workflow checks documentation alongside the existing contract tests.

Until the first GitHub release, keep the SDK package at `0.1.0`. Repack and
replace the vendored archive when contracts change, and refresh consumer
lockfile integrity and installed declarations. From the adjacent Nova checkout,
`npm run sdk:refresh` updates Nova, the plugin example, and SAR Processing when
those sibling repositories are present. Commit each updated archive and
lockfile together. Start versioning released SDK changes at the first release.

## Coverage

Run `npm run test:coverage` for HTML, JSON, and LCOV reports under `coverage/`.
Open `coverage/index.html` for the report links and repository line percentage.
CI uploads a `repository-coverage` artifact and publishes the README badge from
successful `main` builds. Pull requests report coverage without publishing badges.
The first successful CI run creates the `coverage` branch. The badge is a repository-hosted SVG with a relative branch link, so it works
with private repositories and forks without a public badge service.

The SDK exposes type contracts rather than runtime implementations. Coverage
measures `scripts/check-docs.ts`, exercised by documentation tests; it does not
claim runtime coverage for TypeScript interfaces or the Python provider stub.
Compiler contract checks still run as part of the coverage command.
