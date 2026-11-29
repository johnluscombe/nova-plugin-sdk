/**
 * Source-pixel rectangle with inclusive left/top and exclusive right/bottom
 * edges.
 */
export interface ImageCrop {
    /**
     * Inclusive first source column, measured in source pixels.
     */
    left: number;

    /**
     * Inclusive first source row, measured in source pixels.
     */
    top: number;

    /**
     * Number of source columns included in the crop.
     */
    width: number;

    /**
     * Number of source rows included in the crop.
     */
    height: number;

    /**
     * Original source width used to validate the requested crop bounds.
     */
    sourceWidth: number;

    /**
     * Original source height used to validate the requested crop bounds.
     */
    sourceHeight: number;
}
