/** Public Nova plugin API v1. Host implementations and application state are excluded. */

/**
 * Read-only manifest configuration passed to plugin operations; values must be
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
    /** Manifest protocol version supported by the host. */
    apiVersion: 1;

    /** Stable plugin identifier used in saved scenarios. */
    id: string;

    name: string;

    /** Module entry point relative to the plugin directory. */
    main: string;

    /** Supported lowercase filename suffixes without a leading dot. */
    extensions: string[];

    /** Literal, case-insensitive native filename prefixes (for example IMG-). */
    filenamePrefixes?: string[];

    /** Exact, case-insensitive native basenames, such as product.xml. */
    filenames?: string[];

    /** Family-specific processing tab label supplied by this decoder. */
    imageTab?: string;

    ribbon?: PluginRibbon;

    /** Plugin-specific settings, such as the Python interpreter path. */
    parameters?: PluginParameters;
}

/**
 * Decoder output shared across the plugin boundary. Optional fields describe
 * capabilities and data available for this particular image.
 */
export interface ImagePluginResult {
    /** Plugin-provided display coordinate choices, independent for each source axis. */
    axisOptions?: { row?: AxisOption[]; column?: AxisOption[] };

    /** Allow the viewer to calculate whole-image statistics from the display preview. */
    supportsPreviewStatistics?: boolean;

    /** Rasterize the display preview when saving to a raster output format. */
    rasterizePreviewOnSave?: boolean;

    /** Native scalar numerical export is available independently of display raster saving. */
    supportsNumericalExport?: boolean;

    /** Video sources use the built-in player rather than an image preview. */
    media?: { kind: "video"; mimeType: string };

    /** One-based source selection: a raster band, measurement, or data layer. */
    rasterBand?: number;

    rasterBandCount?: number;

    /** Reader-provided terminology for the source selection control. */
    sourceSelectorLabel?: string;

    /** Optional names for source measurements (for example a swath/polarization pair). */
    rasterBandNames?: string[];

    /** Decoder opt-out for source products whose native geometry cannot be cropped safely. */
    supportsCrop?: boolean;

    /** Whether clipping/color mapping can operate on actual source quantities rather than preview luminance. */
    supportsSourceColorScale?: boolean;

    /** Set false to opt a particular image out of optional decoder source-read methods. */
    supportsSourcePixels?: boolean;

    /** Set false when this image cannot provide source row/column samples. */
    supportsSourceSlices?: boolean;

    /** Set false when this image requires preview-based polygon statistics. */
    supportsSourceRegions?: boolean;

    /** Physical or pixel coordinate mappings for the source grid. */
    axes?: ImageAxes;

    /**
     * Sampled whole-image power reference used to keep relative-power reads
     * consistent.
     */
    peakPower?: number;

    /** Representations this image can actually supply. */
    scalingOptions?: Scaling[];

    /** Representation used for the current preview and statistics. */
    scaling?: Scaling;

    /**
     * Decoder-provided statistics; percentile entries are selected for display
     * by user settings.
     */
    statistics?: Record<string, string | number | boolean | null>;

    metadata?: Record<string, string | number | boolean | null>;

    /** Original source width in pixels, rather than preview width. */
    width?: number;

    /** Original source height in pixels, rather than preview height. */
    height?: number;

    /**
     * Encoded display preview; its dimensions may be smaller than the source
     * grid.
     */
    previewDataUrl?: string;
}

/**
 * Recursive JSON-compatible value, excluding undefined, functions, and class
 * instances.
 */
export type JsonValue =
    | null
    | boolean
    | number
    | string
    | JsonValue[]
    | { [key: string]: JsonValue };

/**
 * A JSON sidecar associated with an image. Read or parse failures are retained
 * alongside its identity for display.
 */
export interface MetadataAttachment {
    path: string;

    name: string;

    /**
     * Parsed JSON payload, kept unknown until a consumer validates its schema.
     */
    data?: unknown;

    /** Plugin-validated axes for this attachment and source grid. */
    axisInterpretation?: MetadataAxisInterpretation & {
        width: number;
        height: number;
    };

    axesError?: string;

    /** Read or parse failure; other attachments remain usable. */
    error?: string;
}

/** Source information available to metadata interpretation hooks. */
export interface MetadataImageContext {
    name: string;

    width?: number | undefined;

    height?: number | undefined;

    metadata?: Record<string, string | number | boolean | null>;
}

/** A plugin's proposed coordinate mapping and automatic-selection policy. */
export interface MetadataAxisInterpretation {
    axes: ImageAxes;

    schema: string;

    automatic: boolean;
}

/** Export original-resolution scalar source quantities, independently from display colors and contrast. */
export interface NumericalExportOptions {
    /** Decoder that opened the source product. */
    pluginId: string;

    /** Compress NPZ archives by default; false writes an uncompressed archive. Ignored for CSV. */
    compressed?: boolean | undefined;

    /** Current scalar quantity, matching Pixel Values rather than display contrast. */
    scaling?: Scaling | undefined;

    /** Current one-based band, polarization, measurement, or layer selection. */
    rasterBand?: number | undefined;

    /** When present, export the polygon bounding box with exterior values set to NaN. */
    polygon?: PolygonPoint[] | undefined;
}

/**
 * A declared plugin action; its identifier is passed to the plugin action
 * handler.
 */
export interface RibbonButton {
    id: string;

    label: string;

    /** Optional Quasar/Material icon name. */
    icon?: string;

    /** Disable this action when there is no active scenario. */
    requiresScenario?: boolean;
}

/** A labeled collection of plugin action buttons within a ribbon tab. */
export interface RibbonGroup {
    id: string;

    label: string;

    buttons: RibbonButton[];
}

/** A plugin-provided ribbon tab containing ordered action groups. */
export interface RibbonTab {
    id: string;

    label: string;

    groups: RibbonGroup[];
}

/** Optional manifest contribution describing plugin-specific ribbon tabs. */
export interface PluginRibbon {
    tabs: RibbonTab[];
}

/** Host context supplied when invoking a plugin ribbon action. */
export interface RibbonActionContext {
    /** Active scenario path, or null when no scenario file is open. */
    scenarioPath: string | null;
}

/** Optional user-facing feedback returned after a plugin action completes. */
export interface RibbonActionResult {
    message?: string;
}

/**
 * A source coordinate mapping: an affine grid, or exact per-index values for
 * nonuniform grids. Coordinates never change pixel placement.
 */
export interface ImageAxis {
    /** Exact coordinates in source-index order for a nonuniform axis. */
    values?: number[];

    /** Display name, such as Down range, Cross range, or Row. */
    label: string;

    /** Physical units supplied by a reader, or source pixel indices. */
    unit:
        | "m"
        | "pixel"
        | "degree"
        | "s"
        | "ms"
        | "µs"
        | "ns"
        | "Hz"
        | "kHz"
        | "MHz"
        | "GHz";

    /** Coordinate at the center of source pixel zero. */
    origin: number;

    /**
     * Signed coordinate increment per source pixel; must be finite and
     * nonzero. Ignored when exact values are supplied.
     */
    spacing: number;
}

/**
 * Independent row and column coordinate mappings for the original source grid,
 * unaffected by preview resizing.
 */
export interface ImageAxes {
    /** Mapping along increasing source row indices (vertical direction). */
    row: ImageAxis;

    /**
     * Mapping along increasing source column indices (horizontal direction).
     */
    column: ImageAxis;
}

/** A stable plugin-supplied choice for one source dimension. */
export interface AxisOption {
    id: string;

    axis: ImageAxis;
}

/** Per-window coordinate choices, persisted independently of source data. */
export interface AxisSelection {
    row?: string;

    column?: string;
}

/**
 * A vertex in the original image grid, expressed in pixel-edge coordinates.
 * Fractional positions and the outer width/height edges are allowed.
 */
export interface PolygonPoint {
    row: number;

    column: number;
}

/**
 * Percentiles and sampling information for a polygon, optionally accompanied
 * by whole-image reference statistics.
 */
export interface RegionStatistics {
    /** Optional finite-sample histogram computed alongside the percentiles. */
    histogram?: HistogramBins;

    /**
     * Percentile names mapped to values; null represents an undefined result.
     */
    statistics: Record<string, number | null>;

    /** Quantity and units shared by the returned percentile values. */
    valueLabel: string;

    /** Number of valid samples contributing to the selected region. */
    sampleCount: number;

    /** True when the computation uses a reduced sample grid. */
    sampled: boolean;

    /**
     * Whole-image reference percentiles computed alongside the region, when
     * available.
     */
    wholeImageStatistics?: Record<string, number | null>;
}

/** Equal-width histogram intervals: bins include the left edge; the final bin also includes the right edge. */
export interface HistogramBins {
    edges: number[];

    counts: number[];
}

/**
 * One scalar sample in the requested scaling, together with a human-readable
 * quantity/unit label.
 */
export interface PixelData {
    /** Finite sample value, or null when the selected quantity is undefined. */
    value: number | null;

    valueLabel: string;

    /** Reader-provided physical coordinates, including mappings that vary by source row. */
    coordinates?: {
        label: string;

        unit: ImageAxis["unit"];

        value: number;

        axisId?: string;

        dimension?: "row" | "column";
    }[];

    /** Display color for ordinary-image eyedroppers (alpha is 0–255). */
    rgba?: [number, number, number, number];

    hex?: string;
}

/** Horizontal selects one source row; vertical selects one source column. */
export type SliceOrientation = "horizontal" | "vertical";

/**
 * Ordered scalar samples for a line graph. Readers return pixel indices; the
 * renderer may convert positions to physical coordinates.
 */
export interface SliceData {
    /** Optional per-line mapping that takes precedence over the image-wide axis. */
    positionAxis?: ImageAxis;

    /** Named traces for linked-image graphs; omitted for ordinary single-source slices. */
    series?: SliceSeries[];

    /** Explain relative-coordinate conversion or differing value quantities. */
    comparisonNote?: string;

    /** Ordered positions and values; null values create gaps in the graph. */
    points: {
        position: number;

        value: number | null;
    }[];

    /** Horizontal-axis quantity and units after any coordinate conversion. */
    positionLabel: string;

    /** Vertical-axis quantity and units for the selected sample scaling. */
    valueLabel: string;
}

/** One labelled trace in a combined slice graph. */
export interface SliceSeries {
    name: string;

    data: SliceData;
}

/** Display mapping of scalar values to an ordered sequence of RGB color stops. */
export interface ColorScale {
    /** Lower clipping limit in the selected quantity's units; null uses automatic limits. */
    minimum: number | null;

    /** Upper clipping limit in the selected quantity's units; null uses automatic limits. */
    maximum: number | null;

    /** Evenly spaced colors from low to high, each encoded as #RRGGBB. */
    colors: string[];
}

/**
 * Source-pixel rectangle with inclusive left/top and exclusive right/bottom
 * edges.
 */
export interface ImageCrop {
    left: number;

    top: number;

    width: number;

    height: number;

    sourceWidth: number;

    sourceHeight: number;
}

/** Supported scalar representations; availability is supplied by each reader. */
export type Scaling =
    | "amplitude"
    | "real"
    | "imaginary"
    | "phase"
    | "power"
    | "log-power"
    | "relative-power"
    | "rcs"
    | "rcs-db"
    | "sigma-zero"
    | "sigma-zero-db"
    | "beta-zero"
    | "beta-zero-db"
    | "gamma-zero"
    | "gamma-zero-db";

/** A resolved interpreter and a clean environment suitable for shell-free execution. */
export interface PluginPythonRuntime {
    /** Absolute interpreter path, or the explicit/development Python command. */
    executable: string;

    /** Child-process environment isolated from user Python packages and path injection. */
    env: Record<string, string | undefined>;
}

/** Optional dependencies installed into a plugin-private environment on first use. */
export interface PluginPythonOptions {
    /** Relative requirements file inside the plugin directory; omit to share base Python. */
    requirements?: string;

    /** Change this value to refresh an otherwise cached dependency environment. */
    environmentVersion?: string;
}

/** Shared Python API injected through a plugin's optional initialize hook. */
export interface PluginPythonAPI {
    /** Resolve shared Python or lazily prepare a plugin-private dependency environment. */
    resolve(options?: PluginPythonOptions): Promise<PluginPythonRuntime>;

    /** Execute a plugin-local script without a shell, preparing dependencies if requested. */
    run(
        script: string,
        args?: string[],
        options?: PluginPythonOptions & {
            /** Execution deadline in milliseconds; defaults to two minutes. */
            timeout?: number;

            /** Maximum captured stdout/stderr bytes; defaults to 16 MiB. */
            maxBuffer?: number;
        }
    ): Promise<{ stdout: string; stderr: string }>;
}

/** Services supplied once when the main-process plugin module is loaded. */
export interface ImagePluginContext {
    /** Stable manifest ID used to scope private dependency environments. */
    pluginId: string;

    /** Absolute installed plugin directory. */
    directory: string;

    /** Shared interpreter resolution and isolated dependency execution. */
    python: PluginPythonAPI;

    /** Importable shared scientific factory module, resolved by the application. */
    scientific?: { module: string };
}

/**
 * Decoder implementation contract loaded by the main-process host. Optional
 * operations advertise source-data capabilities.
 */
export interface ImagePlugin {
    /** Return embedded source metadata without reading image sample arrays. */
    readMetadata?(
        filePath: string,
        parameters: PluginParameters
    ): Promise<{ format: "xml" | "json" | "text"; content: string }>;

    /** Interpret optional sidecar coordinates without adding format knowledge to the renderer. */
    interpretMetadataAxes?(
        value: unknown,
        image: MetadataImageContext
    ):
        | MetadataAxisInterpretation
        | undefined
        | Promise<MetadataAxisInterpretation | undefined>;

    /** Receive host services without changing existing decoder argument signatures. */
    initialize?(context: ImagePluginContext): void | Promise<void>;

    /** Export full-resolution numerical values to a host-assigned NPZ or CSV file. */
    exportNumerical?(
        filePath: string,
        outputPath: string,
        options: Omit<NumericalExportOptions, "pluginId"> & {
            peakPower?: number;
            /** Main-process-only cancellation signal; never serialized into worker JSON. */
            signal?: AbortSignal | undefined;
            /** Main-process-only progress callback, from 0 to 100. */
            onProgress?: ((percent: number) => void) | undefined;
        },
        parameters: PluginParameters
    ): Promise<void>;

    /** Encode a display raster at source resolution in the requested output format. */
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
     * @param selection - Validated source-pixel rectangle, including
     * original image dimensions.
     * @returns The generated file path directly inside directory; never
     * overwrite the source.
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
     * @param peakPower - Sampled whole-image peak used by relative-power
     * scaling.
     * @returns Numeric percentiles, a finite sample count, and whether
     * sampling was required.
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
     * @returns Ordered samples whose positions are zero-based source pixel
     * indices. Do not convert positions to meters here.
     */
    readSlice?(
        filePath: string,
        orientation: SliceOrientation,
        index: number,
        parameters: PluginParameters,
        scaling?: Scaling
    ): SliceData | Promise<SliceData>;

    /**
     * Optionally probe whether this decoder accepts the selected file
     * before attempting a read.
     */
    canOpen?(
        filePath: string,
        parameters: PluginParameters
    ): boolean | Promise<boolean>;

    /**
     * Return source dimensions, preview, and available scientific metadata
     * for this file and scaling.
     */
    open?(
        filePath: string,
        parameters: PluginParameters,
        scaling?: Scaling,
        colorScale?: ColorScale,
        onProgress?: (percent: number) => void
    ): ImagePluginResult | Promise<ImagePluginResult>;

    /**
     * Execute a declared plugin action with scenario context and manifest
     * parameters.
     */
    executeRibbonAction?(
        actionId: string,
        context: RibbonActionContext,
        parameters: PluginParameters
    ): RibbonActionResult | void | Promise<RibbonActionResult | void>;
}
