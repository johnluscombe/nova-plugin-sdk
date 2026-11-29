/**
 * A source coordinate mapping: an affine grid, or exact per-index values for
 * nonuniform grids. Coordinates never change pixel placement.
 */
export interface ImageAxis {
    /**
     * Exact coordinates in source-index order for a nonuniform axis.
     */
    values?: number[];

    /**
     * Display name, such as Down range, Cross range, or Row.
     */
    label: string;

    /**
     * Physical units supplied by a reader, or source pixel indices.
     */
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

    /**
     * Coordinate at the center of source pixel zero.
     */
    origin: number;

    /**
     * Signed coordinate increment per source pixel; must be finite and nonzero.
     * Ignored when exact values are supplied.
     */
    spacing: number;
}

/**
 * Independent row and column coordinate mappings for the original source grid,
 * unaffected by preview resizing.
 */
export interface ImageAxes {
    /**
     * Mapping along increasing source row indices (vertical direction).
     */
    row: ImageAxis;

    /**
     * Mapping along increasing source column indices (horizontal direction).
     */
    column: ImageAxis;
}

/**
 * A stable plugin-supplied choice for one source dimension.
 */
export interface AxisOption {
    /**
     * Stable choice identifier used to persist an axis selection.
     */
    id: string;

    /**
     * Coordinate mapping applied when this choice is selected.
     */
    axis: ImageAxis;
}

/**
 * Per-window coordinate choices, persisted independently of source data.
 */
export interface AxisSelection {
    /**
     * Selected row-axis choice ID; omitted to use the source default.
     */
    row?: string;

    /**
     * Selected column-axis choice ID; omitted to use the source default.
     */
    column?: string;
}
