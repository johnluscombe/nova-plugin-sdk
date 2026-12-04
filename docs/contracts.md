# Runtime contracts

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

See the [public declarations](../src/index.ts) for the full type surface.

## Settings contributions

Declare `ImagePluginManifest.settings` using `PluginSettings`, with ordered tabs,
groups, and scalar fields. Nova supplies number, toggle, select, text, file, and
folder controls. It handles validation, persistence, Save, Cancel, and restoring
active-tab defaults. No plugin-specific renderer components are required.

Field defaults replace matching manifest parameters; saved preferences override
those defaults. Operation handlers receive the resolved read-only parameters on
each call. Changes apply to future calls without rerunning `initialize()` or
changing an in-flight operation's parameter snapshot. Runtime-service keys such
as `python` are reserved and cannot become editable Settings fields.

See the [manifest example and persistence rules](https://github.com/johnluscombe/nova/blob/main/docs/image-plugins.md#plugin-settings-tabs).
