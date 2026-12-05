import type { PluginSettingsTab, PluginSettingValue } from "./settings.js";

/**
 * Scalar options belonging to one invocation, never persisted as preferences.
 */
export type PluginActionValues = Record<string, PluginSettingValue>;

/**
 * Plugin-owned content shown beside an action's editable options.
 */
export interface PluginActionPreview {
    /**
     * Plain text coverage, compatibility, and approximation explanation.
     */
    summary: string;

    /**
     * Optional bounded PNG preview, encoded as a data URL.
     */
    imageDataUrl?: string;
}

/**
 * Declarative form displayed before a plugin starts its processing run.
 */
export interface PluginActionDialog {
    /**
     * Dialog title and accessible name.
     */
    title: string;

    /**
     * Label of the final confirmation button.
     */
    submitLabel: string;

    /**
     * Standard field groups initialized from the resolved saved defaults.
     */
    tab: PluginSettingsTab;
}

/**
 * Host dialog service scoped to the current cancellable ribbon action.
 */
export interface PluginActionDialogs {
    /**
     * Edit run options and optionally calculate plugin-owned previews.
     *
     * @param dialog - Form schema with this invocation's initial values.
     * @param preview - Calculate a plan or an explicit image preview.
     * @returns Confirmed values, or null when dismissed without processing.
     */
    configure(
        dialog: PluginActionDialog,
        /**
         * Calculate content for the current draft.
         *
         * @param values - Validated scalar field values.
         * @param render - Include an image when explicitly requested.
         * @returns Coverage information and an optional image.
         */
        preview: (
            values: PluginActionValues,
            render: boolean
        ) => Promise<PluginActionPreview>
    ): Promise<PluginActionValues | null>;
}
