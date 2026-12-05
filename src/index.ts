/**
 * Public Nova plugin API v1. Import contracts from @nova/plugin-sdk.
 */

export type {
    PluginParameters,
    ImagePluginManifest,
    ImagePlugin
} from "./plugin.js";
export type {
    PluginPythonRuntime,
    PluginPythonOptions,
    PluginPythonAPI,
    ImagePluginContext
} from "./context.js";
export type { ImagePluginResult } from "./image.js";
export type {
    JsonValue,
    MetadataAttachment,
    MetadataImageContext,
    MetadataAxisInterpretation
} from "./metadata.js";
export type {
    ImageAxis,
    ImageAxes,
    AxisOption,
    AxisSelection
} from "./axes.js";
export type { Scaling } from "./scaling.js";
export type { ColorScale } from "./color-scale.js";
export type { ImageCrop } from "./crop.js";
export type { PixelData } from "./pixel.js";
export type { SliceOrientation, SliceData, SliceSeries } from "./slice.js";
export type { PolygonPoint, RegionStatistics } from "./region.js";
export type { HistogramBins } from "./histogram.js";
export type { NumericalExportOptions } from "./numerical-export.js";
export type {
    RibbonButton,
    RibbonGroup,
    RibbonTab,
    PluginRibbon,
    RibbonActionContext,
    RibbonActionImage,
    RibbonActionResult,
    PluginFileDialogOptions,
    PluginFileDialogs,
    PluginProductStorage,
    PluginActionProgress,
    PluginActionOperation,
    PluginProcessingChain,
    PluginProcessingProduct
} from "./ribbon.js";
export type {
    PluginSettingValue,
    PluginSettingOption,
    PluginSettingField,
    PluginSettingsGroup,
    PluginSettingsTab,
    PluginSettings
} from "./settings.js";

export type {
    PluginActionValues,
    PluginActionPreview,
    PluginActionDialog,
    PluginActionDialogs
} from "./action-dialog.js";
