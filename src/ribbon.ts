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
     * Disable this action when there is no active scenario.
     */
    requiresScenario?: boolean;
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
     * Active scenario path, or null when no scenario file is open.
     */
    scenarioPath: string | null;

    /**
     * Optional desktop file dialogs available during this action only.
     */
    files?: PluginFileDialogs;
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
     * Optional completion message displayed to the user.
     */
    message?: string;

    /**
     * Completed product paths to open using the host's normal import flow.
     */
    outputFiles?: string[];
}
