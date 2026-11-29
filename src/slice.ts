import type { ImageAxis } from "./axes.js";

/**
 * Horizontal selects one source row; vertical selects one source column.
 */
export type SliceOrientation = "horizontal" | "vertical";

/**
 * Ordered scalar samples for a line graph. Readers return pixel indices; the
 * renderer may convert positions to physical coordinates.
 */
export interface SliceData {
    /**
     * Optional per-line mapping that takes precedence over the image-wide axis.
     */
    positionAxis?: ImageAxis;

    /**
     * Named traces for linked-image graphs; omitted for ordinary single-source
     * slices.
     */
    series?: SliceSeries[];

    /**
     * Explain relative-coordinate conversion or differing value quantities.
     */
    comparisonNote?: string;

    /**
     * Ordered positions and values; null values create gaps in the graph.
     */
    points: {
        /**
         * Zero-based source index along the sampled row or column.
         */
        position: number;

        /**
         * Scalar sample value, or null to represent an undefined graph point.
         */
        value: number | null;
    }[];

    /**
     * Horizontal-axis quantity and units after any coordinate conversion.
     */
    positionLabel: string;

    /**
     * Vertical-axis quantity and units for the selected sample scaling.
     */
    valueLabel: string;
}

/**
 * One labelled trace in a combined slice graph.
 */
export interface SliceSeries {
    /**
     * Visible legend label identifying this trace.
     */
    name: string;

    /**
     * Samples, coordinates, and quantity labels for this trace.
     */
    data: SliceData;
}
