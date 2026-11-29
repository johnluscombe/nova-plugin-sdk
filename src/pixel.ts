import type { ImageAxis } from "./axes.js";

/**
 * One scalar sample in the requested scaling, together with a human-readable
 * quantity/unit label.
 */
export interface PixelData {
    /**
     * Finite sample value, or null when the selected quantity is undefined.
     */
    value: number | null;

    /**
     * Quantity and units describing the returned scalar sample.
     */
    valueLabel: string;

    /**
     * Reader-provided physical coordinates, including mappings that vary by
     * source row.
     */
    coordinates?: {
        /**
         * Human-readable name of the coordinate quantity.
         */
        label: string;

        /**
         * Unit used to express this coordinate value.
         */
        unit: ImageAxis["unit"];

        /**
         * Physical or index coordinate of the inspected source pixel.
         */
        value: number;

        /**
         * Stable coordinate-choice ID, when the reader offers alternatives.
         */
        axisId?: string;

        /**
         * Source dimension associated with the coordinate, when applicable.
         */
        dimension?: "row" | "column";
    }[];

    /**
     * Display color for ordinary-image eyedroppers (alpha is 0–255).
     */
    rgba?: [number, number, number, number];

    /**
     * Hexadecimal display color for a standard-image eyedropper sample.
     */
    hex?: string;
}
