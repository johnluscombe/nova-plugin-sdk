/**
 * Exercise function documentation rules against isolated source fixtures.
 */
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const checker = fileURLToPath(
    new URL("../scripts/check-docs.ts", import.meta.url)
);

/**
 * Run the real documentation checker on a temporary source tree.
 *
 * @param source - TypeScript fixture whose documentation should be checked.
 * @returns Captured process status and output for the checker invocation.
 */
function check(source: string) {
    const directory = mkdtempSync(path.join(tmpdir(), "nova-sdk-docs-"));
    try {
        writeFileSync(path.join(directory, "fixture.ts"), source);
        return spawnSync(process.execPath, [checker, directory], {
            encoding: "utf8"
        });
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}

test("documented methods, callbacks, and dictionary members pass", () => {
    const result = check(`/**
 * Describe an operation.
 */
interface Operations {
    /**
     * Process an input value.
     * @param value - Source value to process.
     * @returns The processed value in a promise.
     */
    process(value?: string): Promise<string>;
    /**
     * Report operation progress.
     * @param percent - Completion percentage.
     * @returns No result is used.
     */
    progress?: (percent: number) => void;
}
/**
 * Metadata keyed by name.
 */
type Metadata = {
    /**
     * Original string value.
     */
    [key: string]: string;
};
`);
    assert.equal(result.status, 0, result.stderr);
});

test("missing or empty method parameter and return tags fail", () => {
    const result = check(`/**
 * Describe operations.
 */
interface Operations {
    /**
     * Process an input value.
     */
    process(value: string): string;
    /**
     * Read another value.
     * @param input
     * @returns
     */
    read(input: string): string;
}
`);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Missing @param documentation for value/);
    assert.match(result.stderr, /Missing @param documentation for input/);
    assert.match(result.stderr, /Missing @returns documentation/);
});

test("callbacks must document their own arguments and void returns", () => {
    const result = check(`/**
 * Report progress.
 */
type Progress = (percent: number) => void;
`);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Missing @param documentation for percent/);
    assert.match(result.stderr, /Missing @returns documentation/);
});
