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
}

/**
 * Optional user-facing feedback returned after a plugin action completes.
 */
export interface RibbonActionResult {
    /**
     * Optional completion message displayed to the user.
     */
    message?: string;
}
