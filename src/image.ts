import type { AxisOption, ImageAxes } from "./axes.js";
import type { Scaling } from "./scaling.js";

/**
 * Decoder output shared across the plugin boundary. Optional fields describe
 * capabilities and data available for this particular image.
 */
export interface ImagePluginResult {
    /**
     * Plugin-defined product kind used by compatible processing actions.
     */
    productType?: string;

    /**
     * Original local source represented by a configured descriptor. The host
     * uses it for display names and file properties; operations still target
     * the opened descriptor path.
     */
    sourcePath?: string;

    /**
     * Small JSON source interpretation persisted with a workspace. This is
     * separate from transient display settings and never contains samples.
     */
    sourceConfiguration?: Record<string, unknown>;

    /**
     * Whether Save may copy this source as a standalone native file. Set
     * false for products requiring companion files; visual exports remain
     * available. Defaults to true.
     */
    supportsNativeSave?: boolean;

    /**
     * Plugin-provided display coordinate choices, independent for each source
     * axis.
     */
    axisOptions?: {
        /**
         * Available coordinate choices along the source row dimension.
         */
        row?: AxisOption[];

        /**
         * Available coordinate choices along the source column dimension.
         */
        column?: AxisOption[];
    };

    /**
     * Allow the viewer to calculate whole-image statistics from the display
     * preview.
     */
    supportsPreviewStatistics?: boolean;

    /**
     * Rasterize the display preview when saving to a raster output format.
     */
    rasterizePreviewOnSave?: boolean;

    /**
     * Native scalar numerical export is available independently of display
     * raster saving.
     */
    supportsNumericalExport?: boolean;

    /**
     * Video sources use the built-in player rather than an image preview.
     */
    media?: {
        /**
         * Media discriminator selecting the built-in video player.
         */
        kind: "video";

        /**
         * MIME type of the source video container.
         */
        mimeType: string;
    };

    /**
     * One-based source selection: a raster band, measurement, or data layer.
     */
    rasterBand?: number;

    /**
     * Total number of selectable source bands, channels, or layers.
     */
    rasterBandCount?: number;

    /**
     * Reader-provided terminology for the source selection control.
     */
    sourceSelectorLabel?: string;

    /**
     * Optional names for source measurements (for example a swath/polarization
     * pair).
     */
    rasterBandNames?: string[];

    /**
     * Decoder opt-out for source products whose native geometry cannot be
     * cropped safely.
     */
    supportsCrop?: boolean;

    /**
     * Whether clipping/color mapping can operate on actual source quantities
     * rather than preview luminance.
     */
    supportsSourceColorScale?: boolean;

    /**
     * Set false to opt a particular image out of optional decoder source-read
     * methods.
     */
    supportsSourcePixels?: boolean;

    /**
     * Set false when this image cannot provide source row/column samples.
     */
    supportsSourceSlices?: boolean;

    /**
     * Set false when this image requires preview-based polygon statistics.
     */
    supportsSourceRegions?: boolean;

    /**
     * Physical or pixel coordinate mappings for the source grid.
     */
    axes?: ImageAxes;

    /**
     * Sampled whole-image power reference used to keep relative-power reads
     * consistent.
     */
    peakPower?: number;

    /**
     * Representations this image can actually supply.
     */
    scalingOptions?: Scaling[];

    /**
     * Representation used for the current preview and statistics.
     */
    scaling?: Scaling;

    /**
     * Decoder-provided statistics; percentile entries are selected for display
     * by user settings.
     */
    statistics?: Record<string, string | number | boolean | null>;

    /**
     * Scalar source metadata for the summary panel; structured content belongs
     * in readMetadata.
     */
    metadata?: Record<string, string | number | boolean | null>;

    /**
     * Original source width in pixels, rather than preview width.
     */
    width?: number;

    /**
     * Original source height in pixels, rather than preview height.
     */
    height?: number;

    /**
     * Encoded display preview; its dimensions may be smaller than the source
     * grid.
     */
    previewDataUrl?: string;
}
