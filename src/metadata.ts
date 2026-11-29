import type { ImageAxes } from "./axes.js";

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
    | {
          /**
           * String-keyed JSON object whose values recursively follow this
           * contract.
           */
          [key: string]: JsonValue;
      };

/**
 * A JSON sidecar associated with an image. Read or parse failures are retained
 * alongside its identity for display.
 */
export interface MetadataAttachment {
    /**
     * Local path identifying the attached sidecar file.
     */
    path: string;

    /**
     * Sidecar filename displayed in the metadata panel.
     */
    name: string;

    /**
     * Parsed JSON payload, kept unknown until a consumer validates its schema.
     */
    data?: unknown;

    /**
     * Plugin-validated axes for this attachment and source grid.
     */
    axisInterpretation?: MetadataAxisInterpretation & {
        /**
         * Source width against which the proposed axes were validated.
         */
        width: number;

        /**
         * Source height against which the proposed axes were validated.
         */
        height: number;
    };

    /**
     * Axis interpretation failure, independent of sidecar parsing errors.
     */
    axesError?: string;

    /**
     * Read or parse failure; other attachments remain usable.
     */
    error?: string;
}

/**
 * Source information available to metadata interpretation hooks.
 */
export interface MetadataImageContext {
    /**
     * Source image name used to match sidecar metadata to its target.
     */
    name: string;

    /**
     * Original image width in pixels, when known.
     */
    width?: number | undefined;

    /**
     * Original image height in pixels, when known.
     */
    height?: number | undefined;

    /**
     * Existing scalar source metadata available to the interpreter.
     */
    metadata?: Record<string, string | number | boolean | null>;
}

/**
 * A plugin's proposed coordinate mapping and automatic-selection policy.
 */
export interface MetadataAxisInterpretation {
    /**
     * Validated row and column coordinate mappings proposed by the plugin.
     */
    axes: ImageAxes;

    /**
     * Human-readable name of the interpreted metadata schema.
     */
    schema: string;

    /**
     * Whether these axes may be applied without an explicit user selection.
     */
    automatic: boolean;
}
