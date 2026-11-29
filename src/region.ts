import type { HistogramBins } from "./histogram.js";

/**
 * A vertex in the original image grid, expressed in pixel-edge coordinates.
 * Fractional positions and the outer width/height edges are allowed.
 */
export interface PolygonPoint {
    /**
     * Vertical position measured from the top source-pixel edge.
     */
    row: number;

    /**
     * Horizontal position measured from the left source-pixel edge.
     */
    column: number;
}

/**
 * Percentiles and sampling information for a polygon, optionally accompanied by
 * whole-image reference statistics.
 */
export interface RegionStatistics {
    /**
     * Optional finite-sample histogram computed alongside the percentiles.
     */
    histogram?: HistogramBins;

    /**
     * Percentile names mapped to values; null represents an undefined result.
     */
    statistics: Record<string, number | null>;

    /**
     * Quantity and units shared by the returned percentile values.
     */
    valueLabel: string;

    /**
     * Number of valid samples contributing to the selected region.
     */
    sampleCount: number;

    /**
     * True when the computation uses a reduced sample grid.
     */
    sampled: boolean;

    /**
     * Whole-image reference percentiles computed alongside the region, when
     * available.
     */
    wholeImageStatistics?: Record<string, number | null>;
}
