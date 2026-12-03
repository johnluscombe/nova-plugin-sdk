/**
 * Exercise function documentation rules against isolated source fixtures.
 */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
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

test("missing declaration docs and malformed or overlong blocks report exact files", () => {
    const result = check(`interface Missing {
    undocumented: string;
}
/** One-line documentation is rejected. */
type Short = string;
/**
 * ${"A".repeat(90)}
 */
type Long = number;
`);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /fixture\.ts:1: Missing JSDoc documentation/);
    assert.match(result.stderr, /fixture\.ts:2: Missing JSDoc documentation/);
    assert.match(result.stderr, /JSDoc must use a multiline block/);
    assert.match(result.stderr, /Documentation exceeds 80 characters/);
});

test("destructured parameters, constructors, inline links and nested callbacks are checked", () => {
    const result = check(`/**
 * Construct a client.
 * @param name - The client name.
 * @returns A client object.
 */
type Factory = new (name: string) => object;
/**
 * Receive callbacks.
 * @param callback - Callback receiver.
 * @param value - Callback value.
 * @returns Completion.
 */
type Consumer = (callback: (value: string) => void) => void;
/**
 * Process an options record.
 * @param options - See {@link Factory}.
 * @returns See {@link Factory}.
 */
function linked(options: string): string { return options; }
/**
 * Describe a destructured input.
 * @returns Completion.
 */
function destructured({ name }: { name: string }): void {}
const standalone: (value: number) => void = value => {};
`);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Missing @param documentation for \{ name \}/);
    assert.match(result.stderr, /Missing @param documentation for value/);
    assert.doesNotMatch(
        result.stderr,
        /Missing @param documentation for options/
    );
});

test("nested directories are inspected while non-TypeScript assets are ignored", () => {
    const directory = mkdtempSync(path.join(tmpdir(), "nova-sdk-nested-docs-"));
    try {
        mkdirSync(path.join(directory, "nested"));
        writeFileSync(
            path.join(directory, "ignored.txt"),
            "interface Undocumented {}"
        );
        writeFileSync(
            path.join(directory, "nested/contract.ts"),
            "/**\n * A nested contract.\n */\nexport interface Contract {}\n"
        );
        const result = spawnSync(process.execPath, [checker, directory], {
            encoding: "utf8"
        });
        assert.equal(result.status, 0, result.stderr);
        assert.match(result.stdout, /checked for 1 declarations/);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
