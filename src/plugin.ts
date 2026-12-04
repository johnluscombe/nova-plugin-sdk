import type { PluginSettings } from "./settings.js";
import type {
    PluginRibbon,
    RibbonActionContext,
    RibbonActionResult
} from "./ribbon.js";
import type {
    MetadataAxisInterpretation,
    MetadataImageContext
} from "./metadata.js";
import type { ImagePluginContext } from "./context.js";
import type { NumericalExportOptions } from "./numerical-export.js";
import type { Scaling } from "./scaling.js";
import type { ColorScale } from "./color-scale.js";
import type { ImageCrop } from "./crop.js";
import type { PolygonPoint, RegionStatistics } from "./region.js";
import type { PixelData } from "./pixel.js";
import type { SliceData, SliceOrientation } from "./slice.js";
import type { ImagePluginResult } from "./image.js";

/**
 * Public Nova plugin API v1. Host implementations and application state are
 * excluded.
 */

/**
 * Resolved manifest defaults and user preferences passed to plugin operations;
 * values must be
 * JSON scalars.
 */
export type PluginParameters = Readonly<
    Record<string, string | number | boolean | null>
>;

/**
 * Plugin discovery contract loaded from plugin.json. Paths and extensions
 * identify the decoder entry point and supported files.
 */
export interface ImagePluginManifest {
    /**
     * Manifest protocol version supported by the host.
     */
    apiVersion: 1;

    /**
     * Stable plugin identifier used in saved workspaces.
     */
    id: string;

    /**
     * Human-readable plugin name displayed by the host.
     */
    name: string;

    /**
     * Module entry point relative to the plugin directory.
     */
    main: string;

    /**
     * Supported lowercase filename suffixes without a leading dot.
     */
    extensions: string[];

    /**
     * Literal, case-insensitive native filename prefixes (for example IMG-).
     */
    filenamePrefixes?: string[];

    /**
     * Exact, case-insensitive native basenames, such as product.xml.
     */
    filenames?: string[];

    /**
     * Family-specific processing tab label supplied by this decoder.
     */
    imageTab?: string;

    /**
     * Optional tabs, groups, and actions contributed to the ribbon.
     */
    ribbon?: PluginRibbon;

    /**
     * Plugin-specific settings, such as the Python interpreter path.
     */
    parameters?: PluginParameters;

    /**
     * Host-rendered settings tabs; values override declared operation
     * parameters.
     */
    settings?: PluginSettings;
}

/**
 * Report operation progress without returning an application result.
 *
 * @param percent - Completion percentage in the inclusive range 0 to 100.
 * @returns No return value is used by the host.
 */
type ProgressCallback = (percent: number) => void;

/**
 * Decoder implementation contract loaded by the main-process host. Optional
 * operations advertise source-data capabilities.
 */
export interface ImagePlugin {
    /**
     * Return embedded source metadata without reading image sample arrays.
     *
     * @param filePath - Local source file path supplied by the host.
     * @param parameters - Read-only settings resolved by the host.
     * @returns Promise resolving to source metadata text and its
     * representation.
     */
    readMetadata?(
        filePath: string,
        parameters: PluginParameters
    ): Promise<{
        /**
         * Document representation used to format the raw metadata view.
         */
        format: "xml" | "json" | "text";

        /**
         * Complete extracted metadata text in the declared representation.
         */
        content: string;
    }>;

    /**
     * Interpret optional sidecar coordinates without adding format knowledge to
     * the renderer.
     *
     * @param value - Untrusted parsed sidecar data to interpret.
     * @param image - Source dimensions and metadata used to validate the
     * proposed axes.
     * @returns Proposed axes and application policy, or undefined for
     * unrecognized metadata; either may be returned in a promise.
     */
    interpretMetadataAxes?(
        value: unknown,
        image: MetadataImageContext
    ):
        | MetadataAxisInterpretation
        | undefined
        | Promise<MetadataAxisInterpretation | undefined>;

    /**
     * Receive host services without changing existing decoder argument
     * signatures.
     *
     * @param context - Host services and installed-plugin identity for this
     * instance.
     * @returns Nothing, or a promise resolving when initialization completes.
     */
    initialize?(context: ImagePluginContext): void | Promise<void>;

    /**
     * Export full-resolution numerical values to a host-assigned NPZ or CSV
     * file.
     *
     * @param filePath - Local source file path supplied by the host.
     * @param outputPath - New host-assigned NPZ or CSV destination; never
     * overwrite the source.
     * @param options - Selected quantity, source region, compression, and
     * progress settings.
     * @param parameters - Read-only settings resolved by the host.
     * @returns Promise resolving after the numerical output is written.
     */
    exportNumerical?(
        filePath: string,
        outputPath: string,
        options: Omit<NumericalExportOptions, "pluginId"> & {
            /**
             * Sampled whole-image power reference for consistent relative-power
             * export.
             */
            peakPower?: number;

            /**
             * Main-process-only cancellation signal; never serialized into
             * worker JSON.
             */
            signal?: AbortSignal | undefined;

            /**
             * Main-process-only progress callback, from 0 to 100.
             */
            onProgress?: ProgressCallback | undefined;
        },
        parameters: PluginParameters
    ): Promise<void>;

    /**
     * Encode a display raster at source resolution in the requested output
     * format.
     *
     * @param filePath - Local source file path supplied by the host.
     * @param outputPath - New destination whose extension selects the raster
     * encoding.
     * @param parameters - Read-only settings resolved by the host.
     * @param scaling - Requested scalar representation; omit to use the source
     * default.
     * @param colorScale - Optional clipping limits and palette in source
     * quantity units.
     * @returns Promise resolving after the display raster is written.
     */
    exportImage?(
        filePath: string,
        outputPath: string,
        parameters: PluginParameters,
        scaling?: Scaling,
        colorScale?: ColorScale
    ): Promise<void>;

    /**
     * Write a crop of original source pixels inside the assigned directory.
     *
     * @param filePath - Local source file path supplied by the host.
     * @param directory - Host-assigned directory in which to write the new
     * source product.
     * @param selection - Validated source-pixel rectangle, including original
     * image dimensions.
     * @param parameters - Read-only settings resolved by the host.
     * @returns Promise resolving to the crop path directly inside directory;
     * never overwrite the source.
     */
    crop?(
        filePath: string,
        directory: string,
        selection: ImageCrop,
        parameters: PluginParameters
    ): Promise<string>;

    /**
     * Compute statistics inside a validated source-pixel polygon.
     *
     * @param filePath - Local source file path supplied by the host.
     * @param polygon - Validated closed region expressed in source pixel-edge
     * coordinates.
     * @param parameters - Read-only settings resolved by the host.
     * @param scaling - Requested scalar representation; omit to use the source
     * default.
     * @param peakPower - Sampled whole-image power reference for relative-power
     * scaling.
     * @returns Region percentiles and sampling details, directly or in a
     * promise.
     */
    readRegion?(
        filePath: string,
        polygon: PolygonPoint[],
        parameters: PluginParameters,
        scaling?: Scaling,
        peakPower?: number
    ): RegionStatistics | Promise<RegionStatistics>;

    /**
     * Return one zero-based source pixel in the selected scaling and
     * relative-power reference.
     *
     * @param filePath - Local source file path supplied by the host.
     * @param row - Zero-based source row, independent of preview dimensions.
     * @param column - Zero-based source column, independent of preview
     * dimensions.
     * @param parameters - Read-only settings resolved by the host.
     * @param scaling - Requested scalar representation; omit to use the source
     * default.
     * @param peakPower - Sampled whole-image power reference for relative-power
     * scaling.
     * @returns Sample value, quantity label, and optional coordinates or color,
     * directly or in a promise.
     */
    readPixel?(
        filePath: string,
        row: number,
        column: number,
        parameters: PluginParameters,
        scaling?: Scaling,
        peakPower?: number
    ): PixelData | Promise<PixelData>;

    /**
     * Read a source row or column using manifest parameters and optional
     * scaling.
     *
     * @param filePath - Local source file path supplied by the host.
     * @param orientation - Horizontal for a source row, or vertical for a
     * source column.
     * @param index - Zero-based source row or column selected by orientation.
     * @param parameters - Read-only settings resolved by the host.
     * @param scaling - Requested scalar representation; omit to use the source
     * default.
     * @returns Ordered source-index samples and labels, directly or in a
     * promise; do not convert positions to physical coordinates here.
     */
    readSlice?(
        filePath: string,
        orientation: SliceOrientation,
        index: number,
        parameters: PluginParameters,
        scaling?: Scaling
    ): SliceData | Promise<SliceData>;

    /**
     * List local companion rasters owned by an annotation or manifest.
     * During multi-file and ZIP import, Nova retains these files but opens
     * only the owning product. Return an empty list for other inputs.
     *
     * @param filePath - Selected source or extracted archive file.
     * @param parameters - Read-only settings resolved by the host.
     * @returns Absolute companion paths, directly or in a promise. Nova only
     * suppresses paths present in the same import batch.
     */
    referencedFiles?(
        filePath: string,
        parameters: PluginParameters
    ): string[] | Promise<string[]>;

    /**
     * Optionally probe whether this decoder accepts the selected file before
     * attempting a read.
     *
     * @param filePath - Local source file path supplied by the host.
     * @param parameters - Read-only settings resolved by the host.
     * @returns Whether this decoder accepts the source, directly or in a
     * promise.
     */
    canOpen?(
        filePath: string,
        parameters: PluginParameters
    ): boolean | Promise<boolean>;

    /**
     * Return source dimensions, preview, and available scientific metadata for
     * this file and scaling.
     *
     * @param filePath - Local source file path supplied by the host.
     * @param parameters - Read-only settings resolved by the host.
     * @param scaling - Requested scalar representation; omit to use the source
     * default.
     * @param colorScale - Optional source-unit clipping limits and ordered
     * display colors.
     * @param onProgress - Optional callback reporting source-loading progress
     * from 0 to 100.
     * @returns Source dimensions, preview, metadata, and capabilities, directly
     * or in a promise.
     */
    open?(
        filePath: string,
        parameters: PluginParameters,
        scaling?: Scaling,
        colorScale?: ColorScale,
        onProgress?: ProgressCallback
    ): ImagePluginResult | Promise<ImagePluginResult>;

    /**
     * Execute a declared plugin action with workspace context and manifest
     * parameters.
     *
     * @param actionId - Identifier of the action declared in the plugin ribbon
     * manifest.
     * @param context - Active workspace context supplied by the host.
     * @param parameters - Read-only settings resolved by the host.
     * @returns Optional user feedback, directly or in a promise; void when
     * absent.
     */
    executeRibbonAction?(
        actionId: string,
        context: RibbonActionContext,
        parameters: PluginParameters
    ): RibbonActionResult | void | Promise<RibbonActionResult | void>;
}
