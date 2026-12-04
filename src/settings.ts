/**
 * A scalar preference persisted by Nova independently of the plugin manifest.
 */
export type PluginSettingValue = string | number | boolean;

/**
 * A labeled choice for a select field; values must have a consistent scalar
 * type.
 */
export interface PluginSettingOption {
    /**
     * Human-readable option name.
     */
    label: string;

    /**
     * Scalar passed to plugin operations when this option is selected.
     */
    value: PluginSettingValue;
}

/**
 * A host-rendered preference mapped to a plugin operation parameter.
 */
export interface PluginSettingField {
    /**
     * Unique parameter key within this plugin; host service keys are reserved.
     */
    key: string;

    /**
     * Human-readable field label, including units when appropriate.
     */
    label: string;

    /**
     * Control rendered by Nova; file and directory fields store local paths.
     */
    type: "text" | "number" | "boolean" | "select" | "file" | "directory";

    /**
     * Initial value and Restore defaults value; must match the field type.
     */
    default: PluginSettingValue;

    /**
     * Optional explanatory text displayed beneath the field.
     */
    description?: string;

    /**
     * Whether a nonempty string is required; applies to text and path fields.
     */
    required?: boolean;

    /**
     * Inclusive minimum for number fields.
     */
    min?: number;

    /**
     * Inclusive maximum for number fields.
     */
    max?: number;

    /**
     * Require integral values for number fields when true.
     */
    integer?: boolean;

    /**
     * Positive input increment for number fields; not a divisibility
     * constraint.
     */
    step?: number;

    /**
     * Available values for select fields; required for that field type.
     */
    options?: PluginSettingOption[];
}

/**
 * Related preference fields presented under a section heading.
 */
export interface PluginSettingsGroup {
    /**
     * Stable group identifier within the tab.
     */
    id: string;

    /**
     * Human-readable section heading.
     */
    label: string;

    /**
     * Optional explanation of this group of settings.
     */
    description?: string;

    /**
     * Ordered fields; keys must be unique across all settings tabs in a plugin.
     */
    fields: PluginSettingField[];
}

/**
 * A plugin-contributed Settings tab, visible without an active image.
 */
export interface PluginSettingsTab {
    /**
     * Stable identifier scoped to this plugin, independent of built-in tabs.
     */
    id: string;

    /**
     * Human-readable tab title.
     */
    label: string;

    /**
     * Ordered groups rendered by Nova with standard form controls.
     */
    groups: PluginSettingsGroup[];
}

/**
 * Declarative settings contribution; saved values override operation
 * parameters.
 */
export interface PluginSettings {
    /**
     * Ordered tabs. Saving applies to subsequent operations without a restart.
     */
    tabs: PluginSettingsTab[];
}
