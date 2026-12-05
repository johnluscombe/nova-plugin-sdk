<img src="public/icons/nova-sdk.png" alt="Nova Plugin SDK icon" width="96" height="96" />

# Nova plugin SDK

[![CI](https://github.com/johnluscombe/nova-plugin-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/johnluscombe/nova-plugin-sdk/actions/workflows/ci.yml)
[![Coverage](/../coverage/coverage.svg)](/../coverage/coverage-summary.json)

**Build Nova plugins against a shared contract, not the application's source.**

TypeScript contracts for image readers, scientific capabilities, ribbon actions,
and host services. Give your plugin a stable boundary while Nova handles windows,
workspaces, Python execution, progress dialogs, and product imports.

## One contract, independent implementations

```mermaid
flowchart LR
    SDK["@nova/plugin-sdk<br/>TypeScript declarations"]
    Nova["Nova host"]
    Plugin["Your plugin"]
    Python["Plugin Python reader<br/>or processing algorithm"]
    Toolkit["Nova scientific toolkit<br/>Generic analysis tools"]
    SDK -. "type checks" .-> Nova
    SDK -. "type checks" .-> Plugin
    Nova -->|"initialize(context)"| Plugin
    Plugin -->|"context.python"| Python
    Python -->|"optional provider adapter"| Toolkit
    Plugin -->|"images and action results"| Nova
```

The SDK contributes **no runtime implementation**. Plugins import types; Nova
injects runtime services. Format-specific readers and processing algorithms stay
in plugins, while Nova supplies shared UI and analysis infrastructure.

## What you can build

- **Image readers** with structured/raw metadata and optional axes, pixels,
  scaling, slices, regions, histograms, and numerical export.
- **Settings tabs** with grouped controls, validation, and persisted preferences.
- **Contextual ribbon tools** enabled for compatible active products.
- **Processing workflows** with progress, cancellation, cached output products,
  and a navigable processing chain.
- **Python-backed plugins** with host-managed interpreters and isolated dependencies.

## Start a plugin

Use the [external plugin example](https://github.com/johnluscombe/nova-plugin-example)
for an independent, working reader. Add the SDK archive as a development dependency:

```sh
npm install --save-dev /path/to/nova-plugin-sdk-0.1.0.tgz
```

```ts
import type { ImagePlugin, PluginPythonAPI } from "@nova/plugin-sdk";
```

Implement the `ImagePlugin` contract in your entry point and receive services
through `initialize(context)`. Do not import Nova's internal source modules.
See the [runtime contracts](docs/contracts.md) for active-image actions, Python
providers, working products, and processing chains.

## Build the SDK

Use Node.js 22.18 or newer:

```sh
npm ci
npm test
npm pack
```

The archive includes declarations, an empty runtime module, and
[`python/provider.pyi`](python/provider.pyi), a structural contract stub rather
than a runtime Python package. No sibling checkout is required.

## Compatibility and boundaries

This is a **prerelease SDK**, currently packaged as `0.1.0`. Manifest API version
1 identifies the host protocol; it does not promise compatibility across every
prerelease snapshot. Use matching Nova and plugin builds. The Python toolkit
protocol follows the matching Nova prerelease and is not independently versioned.

Types help authoring; Nova still validates plugin manifests and runtime results.
They are not a security boundary or a substitute for validating untrusted input.
Until the first release, refresh the vendored `0.1.0` archive and lockfile together.

## Learn more

- [Public exports and focused contract modules](src/index.ts)
- [Runtime services, readers, and processing actions](docs/contracts.md)
- [Development, documentation rules, CI, and coverage](docs/development.md)
- [Nova's plugin guide](https://github.com/johnluscombe/nova/blob/main/docs/image-plugins.md)

The coverage badge measures the documentation checker. TypeScript interfaces and
the Python stub are checked by contract/syntax tests, not runtime line coverage.

### Per-action configuration

Ribbon actions can use `context.dialogs.configure(dialog, preview)` to ask for
run-specific options. The dialog reuses the declarative Settings field schema,
but does not persist values. Its preview callback receives validated scalar
values and a boolean indicating whether the user requested a calculated image.
Return plain-text `summary` and optionally a bounded PNG `imageDataUrl`.
The promise returns confirmed values or `null` on cancellation. Long-running
preview callbacks should pass `context.operation.signal` to subprocess services.
Nova renders the generic form; product-specific fields and calculations remain
in the plugin. A missing `dialogs` service means an older Nova host is in use.
