<img src="public/icons/nova-sdk.png" alt="Nova Plugin SDK icon" width="96" height="96" />

# Nova plugin SDK

[![CI](https://github.com/johnluscombe/nova-plugin-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/johnluscombe/nova-plugin-sdk/actions/workflows/ci.yml)
[![Coverage](/../coverage/coverage.svg)](/../coverage/coverage-summary.json)

Public TypeScript contracts for Nova plugin API version 1. This package is private
and unpublished during extraction. Its prerelease version remains 0.1.0; API version 1 describes
the manifest protocol, not semantic compatibility across every SDK release.

```ts
import type { ImagePlugin, PluginPythonAPI } from "@nova/plugin-sdk";
```

All exports are types. Install this package as a development dependency in Nova
and plugins. Compiled plugins have no runtime dependency on this package. Runtime
services come from `initialize(context)`; never import Nova's source files.
`context.python` resolves shared Python or plugin-private requirements.
`context.scientific.module` identifies a host-owned scientific factory when
available. The algorithms and worker implementation remain owned by the host.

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

## Processing actions

The SDK provides optional `RibbonActionContext.files` native file dialogs. Each
`open()` or `save()` call accepts `PluginFileDialogOptions` and resolves to an
absolute selected path or `null` on cancellation. Handlers should check service
availability when supporting older Nova hosts. The host manages native UI;
plugins own algorithm implementation, settings, and safe output publication.

Return completed absolute paths in `RibbonActionResult.outputFiles` to open
products through Nova's normal import flow. Mark such ribbon actions with
`requiresWorkspace: true`. Existing action handlers returning only `message`
remain valid; API version 1 is unchanged.

The SDK provides `RibbonActionContext.activeImage` with the opened source path,
decoder ID, and optional one-based selected band/channel. Declare
`RibbonButton.sourcePlugins` to enable an action only for the listed active
decoders. Nova disables incompatible controls and validates source identity
and selection against opened products before invoking the action. Graphs,
loading windows, and failed windows do not supply an active source.

The SDK provides optional `context.products.allocate(filename)` for workflows
that open generated products before the user saves a copy. It returns a unique
absolute destination in Nova's working-product cache without native dialogs.
Return the completed path in `outputFiles` to retain and open it. The host
removes failed and unused allocations; successful products persist across
sessions so saved workspaces can reopen them. Closing a window does not delete
the cached source. Plugins should not use native Save dialogs for this flow.

Long actions can declare `progress: true` on their ribbon button. The host
shows a progress dialog and supplies `context.operation.signal` and
`context.operation.report({ percent, message })`. Pass the signal to Python
services to stop preparation and execution on cancellation. Python `run()`
accepts `onStderr(chunk)` for plugin-owned streaming progress protocols. The
host waits for workers to exit before discarding incomplete products.

Actions may return a `processingChain` with a title and ordered products
(`id`, `title`, absolute `path`, and PNG `previewDataUrl`). Nova pins the chain
in an independent sidebar; selecting a slide opens or focuses that product.
Only `outputFiles` open automatically. Keep diagnostic files next to the
allocated native product so they share its lifetime. Thumbnails are bounded to
512 KB each and chains to 20 products. Stage generation remains plugin-owned.

A plugin can declare a `requiresProcessingChain: true` action to reopen history
from its own ribbon. The host enables it for products with recorded history and
supplies the validated chain as `context.processingChain`. Return that chain in
the action result to display the generic navigator without reprocessing data.

## Continuous integration

[SDK CI](.github/workflows/ci.yml) runs on pushes, pull requests, and manual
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

## Product readers and processing actions

An image reader may return a stable `productType` identifier. Ribbon actions can
restrict `sourcePlugins` and `sourceProductTypes`; Nova checks the actual opened
source in both the UI and the host. The action receives that type through
`activeImage.productType`. This allows one reader plugin to own related formats
without exposing format-specific logic in Nova components.

`context.scientific.backendDirectory` locates the host's generic Python scientific
toolkit. External readers can launch their own provider with this path through
`context.python`, keeping format-specific code and requirements in the plugin.
The toolkit worker protocol currently follows the matching Nova prerelease; it
is not a separately versioned Python SDK.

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
