import type { PluginActionDialogs } from "./action-dialog.js";
/**
 * A declared plugin action; its identifier is passed to the plugin action
 * handler.
 */
export interface RibbonButton {
    /**
     * Action identifier passed to executeRibbonAction when activated.
     */
    id: string;

    /**
     * Visible action caption displayed in the ribbon.
     */
    label: string;

    /**
     * Optional Quasar/Material icon name.
     */
    icon?: string;

    /**
     * Disable this action when there is no active workspace.
     */
    requiresWorkspace?: boolean;

    /**
     * Enable only when the active product has recorded processing history.
     */
    requiresProcessingChain?: boolean;

    /**
     * Enable only for an active image opened by one of these decoder IDs.
     */
    sourcePlugins?: string[];

    /**
     * Restrict this action to the active reader's declared product kinds.
     */
    sourceProductTypes?: string[];

    /**
     * Show a cancellable progress dialog while this action is running.
     */
    progress?: boolean;
}

/**
 * Ready source product selected in the active image window.
 */
export interface RibbonActionImage {
    /**
     * Reader-declared product kind, validated by the host.
     */
    productType?: string;

    /**
     * Absolute source product path, independent of its display preview.
     */
    path: string;

    /**
     * Identifier of the decoder that opened the source.
     */
    pluginId: string;

    /**
     * One-based selected channel, image, or band; omitted for selection one.
     */
    band?: number;
}

/**
 * A labeled collection of plugin action buttons within a ribbon tab.
 */
export interface RibbonGroup {
    /**
     * Stable group identifier within its containing tab.
     */
    id: string;

    /**
     * Visible caption for this group of actions.
     */
    label: string;

    /**
     * Ordered action buttons displayed within this group.
     */
    buttons: RibbonButton[];
}

/**
 * A plugin-provided ribbon tab containing ordered action groups.
 */
export interface RibbonTab {
    /**
     * Stable tab identifier within this plugin contribution.
     */
    id: string;

    /**
     * Visible caption for the contributed ribbon tab.
     */
    label: string;

    /**
     * Ordered action groups displayed within this tab.
     */
    groups: RibbonGroup[];

    /**
     * Show only when an active image matches a source-restricted action in
     * this tab. Unrestricted actions do not keep a contextual tab visible.
     * Availability ignores temporary busy and workspace states.
     */
    contextual?: boolean;
}

/**
 * Optional manifest contribution describing plugin-specific ribbon tabs.
 */
export interface PluginRibbon {
    /**
     * Ordered tabs contributed by the plugin.
     */
    tabs: RibbonTab[];
}

/**
 * Host context supplied when invoking a plugin ribbon action.
 */
export interface RibbonActionContext {
    /**
     * Per-run forms and previews, without modifying saved preferences.
     */
    dialogs?: PluginActionDialogs;

    /**
     * Active workspace path, or null when no workspace file is open.
     */
    workspacePath: string | null;

    /**
     * Ready source from the active image window, or null when unavailable.
     */
    activeImage?: RibbonActionImage | null;

    /**
     * Validated processing history belonging to the active source, if any.
     */
    processingChain?: PluginProcessingChain;

    /**
     * Optional desktop file dialogs available during this action only.
     */
    files?: PluginFileDialogs;

    /**
     * Optional host storage for generated working products opened before Save.
     */
    products?: PluginProductStorage;

    /**
     * Cancellation and progress services for this invocation only.
     */
    operation?: PluginActionOperation;
}

/**
 * Overall progress of a plugin action.
 */
export interface PluginActionProgress {
    /**
     * Overall completion percentage from zero to one hundred.
     */
    percent: number;

    /**
     * Description of the work currently being performed.
     */
    message: string;
}

/**
 * Main-process services for one cancellable plugin operation.
 */
export interface PluginActionOperation {
    /**
     * Aborted when the user cancels; pass through to long-running services.
     */
    signal: AbortSignal;

    /**
     * Publish overall progress and a description to the operation dialog.
     *
     * @param progress - Completed-work estimate and current activity.
     * @returns No return value.
     */
    report(progress: PluginActionProgress): void;
}

/**
 * Host-managed working files retained for generated windows and workspaces.
 */
export interface PluginProductStorage {
    /**
     * Allocate a unique destination without displaying a save dialog.
     *
     * @param filename - Plain filename including its output format suffix.
     * @returns Absolute path in a new directory owned by this action.
     */
    allocate(filename: string): Promise<string>;
}

/**
 * File selection preferences supplied by a plugin to the desktop host.
 */
export interface PluginFileDialogOptions {
    /**
     * Purpose displayed in the native dialog title.
     */
    title: string;

    /**
     * Suggested filename or starting directory.
     */
    defaultPath?: string;

    /**
     * Allowed lowercase suffixes without leading dots.
     */
    extensions: string[];
}

/**
 * Native file selection services injected into a ribbon action.
 */
export interface PluginFileDialogs {
    /**
     * Ask the user to select one existing source file.
     *
     * @param options - Dialog title, suffix filter, and optional initial path.
     * @returns Selected absolute path, or null when the user cancels.
     */
    open(options: PluginFileDialogOptions): Promise<string | null>;

    /**
     * Ask the user to select an output destination.
     *
     * @param options - Dialog title, suffix filter, and suggested filename.
     * @returns Selected absolute path, or null when the user cancels.
     */
    save(options: PluginFileDialogOptions): Promise<string | null>;
}

/**
 * Optional user-facing feedback returned after a plugin action completes.
 */
export interface RibbonActionResult {
    /**
     * Optional intermediate products presented in an independent navigator.
     */
    processingChain?: PluginProcessingChain;
    /**
     * The action was cancelled without opening generated products.
     */
    cancelled?: boolean;
    /**
     * Optional completion message displayed to the user.
     */
    message?: string;

    /**
     * Completed product paths to open using the host's normal import flow.
     */
    outputFiles?: string[];
}

/**
 * A plugin-owned sequence of processing products.
 */
export interface PluginProcessingChain {
    /**
     * Caption identifying the processing run and its source.
     */
    title: string;

    /**
     * Ordered intermediate and final products available to open.
     */
    products: PluginProcessingProduct[];
}

/**
 * A selectable product in the processing navigator.
 */
export interface PluginProcessingProduct {
    /**
     * Stable stage identifier within this chain.
     */
    id: string;

    /**
     * Human-readable stage caption.
     */
    title: string;

    /**
     * Absolute product path opened through the normal image import workflow.
     */
    path: string;

    /**
     * Bounded PNG thumbnail encoded as a data URL.
     */
    previewDataUrl: string;
}
