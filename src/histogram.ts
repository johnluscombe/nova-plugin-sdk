/**
 * Equal-width histogram intervals: bins include the left edge; the final bin
 * also includes the right edge.
 */
export interface HistogramBins {
    /**
     * Ordered bin boundaries; a nonempty histogram has one more edge than
     * count.
     */
    edges: number[];

    /**
     * Finite-sample count in each interval defined by the bin edges.
     */
    counts: number[];
}
