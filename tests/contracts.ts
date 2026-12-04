import type {
    ImagePlugin,
    ImagePluginContext,
    ImagePluginManifest,
    ImagePluginResult
} from "../src/index.js";

const manifest: ImagePluginManifest = {
    apiVersion: 1,
    id: "example.reader",
    name: "Example",
    main: "index.js",
    extensions: ["example"]
};
const plugin: ImagePlugin = {
    initialize(context: ImagePluginContext) {
        void context.python.resolve();
    },
    open() {
        return { width: 1, height: 1, metadata: { Valid: true } };
    },
    readMetadata: async () => ({ format: "json", content: "{}" }),
    async executeRibbonAction(_action, context) {
        const source = await context.files?.open({
            title: "Source",
            extensions: ["sicd"]
        });
        if (!source) {
            return;
        }
        const output = await context.files?.save({
            title: "Output",
            extensions: ["sidd"],
            defaultPath: "detected.sidd"
        });
        return output ? { outputFiles: [output] } : {};
    }
};
const invalid: ImagePluginResult = {
    // @ts-expect-error Nested objects belong in raw metadata, not summary fields.
    metadata: { Invalid: { nested: true } }
};
// @ts-expect-error Unsupported manifest API versions must fail at compile time.
const wrongVersion: ImagePluginManifest = { ...manifest, apiVersion: 2 };
void [plugin, invalid, wrongVersion];

const settingsManifest: ImagePluginManifest = {
    ...manifest,
    settings: {
        tabs: [
            {
                id: "example",
                label: "Example",
                groups: [
                    {
                        id: "processing",
                        label: "Processing",
                        fields: [
                            {
                                key: "size",
                                label: "Size",
                                type: "number",
                                default: 128,
                                min: 64,
                                integer: true
                            },
                            {
                                key: "keep",
                                label: "Keep intermediates",
                                type: "boolean",
                                default: false
                            },
                            {
                                key: "method",
                                label: "Method",
                                type: "select",
                                default: "hann",
                                options: [{ label: "Hann", value: "hann" }]
                            }
                        ]
                    }
                ]
            }
        ]
    }
};
void settingsManifest;
