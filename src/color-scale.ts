/**
 * Display mapping of scalar values to an ordered sequence of RGB color stops.
 */
export interface ColorScale {
    /**
     * Lower clipping limit in the selected quantity's units; null uses
     * automatic limits.
     */
    minimum: number | null;

    /**
     * Upper clipping limit in the selected quantity's units; null uses
     * automatic limits.
     */
    maximum: number | null;

    /**
     * Evenly spaced colors from low to high, each encoded as #RRGGBB.
     */
    colors: string[];
}
