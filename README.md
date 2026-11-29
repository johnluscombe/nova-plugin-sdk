# Nova plugin SDK

Public TypeScript contracts for Nova plugin API version 1. This package is private
and unpublished during extraction. Its version is 0.1.0; API version 1 describes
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

## Continuous integration

[SDK CI](.github/workflows/ci.yml) runs on pushes, pull requests, and manual
requests. It builds and checks the public contracts on Node 22 and 24, validates
the Python provider stub's syntax, and packs the SDK. The Node 24 job uploads the
installable archive as the `nova-plugin-sdk` artifact, retained for 14 days.
The workflow does not publish packages or require either sibling repository.
