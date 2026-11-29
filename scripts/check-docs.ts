/**
 * Check public SDK documentation without introducing runtime dependencies.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const sourceDirectory = process.argv[2]
    ? path.resolve(process.argv[2])
    : fileURLToPath(new URL("../src/", import.meta.url));
const errors: string[] = [];
let documentedDeclarations = 0;

/**
 * Inspect source modules and any future nested source directories.
 *
 * @param directory - Absolute path of the source directory to inspect.
 * @returns Nothing; appends documentation failures to the shared error list.
 */
function checkDirectory(directory: string): void {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const file = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            checkDirectory(file);
            continue;
        }
        if (!entry.name.endsWith(".ts")) {
            continue;
        }
        const source = readFileSync(file, "utf8");
        const ast = ts.createSourceFile(
            file,
            source,
            ts.ScriptTarget.Latest,
            true
        );
        const relative = path.relative(sourceDirectory, file);

        /**
         * Report a source location suitable for local and CI diagnostics.
         *
         * @param position - Zero-based offset of the offending source text.
         * @param message - Explanation of the documentation failure.
         * @returns Nothing; appends a location and message to the error list.
         */
        function report(position: number, message: string): void {
            const line = ast.getLineAndCharacterOfPosition(position).line + 1;
            errors.push(`${relative}:${line}: ${message}`);
        }

        /**
         * Find documentation on a function or its containing callback contract.
         *
         * @param node - Function signature whose documentation is requested.
         * @returns The signature or its nearest named contract container.
         */
        function documentationOwner(node: ts.Node): ts.Node {
            if (
                !ts.isFunctionTypeNode(node) &&
                !ts.isConstructorTypeNode(node)
            ) {
                return node;
            }
            let parent = node.parent;
            while (parent && !ts.isSourceFile(parent)) {
                if (
                    ts.isPropertySignature(parent) ||
                    ts.isTypeAliasDeclaration(parent) ||
                    ts.isParameter(parent)
                ) {
                    return parent;
                }
                parent = parent.parent;
            }
            return node;
        }

        /**
         * Require descriptive text instead of accepting an empty JSDoc tag.
         *
         * @param tag - Parameter or return tag to inspect.
         * @returns Whether the tag contains non-whitespace descriptive text.
         */
        function hasDescription(tag: ts.JSDocTag): boolean {
            return typeof tag.comment === "string"
                ? !!tag.comment.trim()
                : !!tag.comment?.some(part => part.getText(ast).trim());
        }

        /**
         * Include nested members, method signatures, and dictionary signatures.
         *
         * @param node - Current TypeScript syntax node to inspect.
         * @returns Nothing; checks this node and its descendants.
         */
        function visit(node: ts.Node): void {
            if (
                ts.isInterfaceDeclaration(node) ||
                ts.isTypeAliasDeclaration(node) ||
                ts.isPropertySignature(node) ||
                ts.isMethodSignature(node) ||
                ts.isIndexSignatureDeclaration(node)
            ) {
                const comments = ts.getJSDocCommentsAndTags(node);
                const documented = comments.some(
                    comment =>
                        ts.isJSDoc(comment) &&
                        comment
                            .getText(ast)
                            .replace(/\/\*\*|\*\/|\*/g, "")
                            .trim()
                );
                if (!documented) {
                    report(node.getStart(ast), "Missing JSDoc documentation.");
                }
                documentedDeclarations++;
            }
            if (
                ts.isFunctionLike(node) &&
                !ts.isIndexSignatureDeclaration(node)
            ) {
                const owner = documentationOwner(node);
                const tags = ts.getJSDocTags(owner);
                const parameters = tags.filter(ts.isJSDocParameterTag);
                for (const parameter of node.parameters) {
                    const name = parameter.name.getText(ast);
                    if (
                        !parameters.some(
                            tag =>
                                tag.name.getText(ast) === name &&
                                hasDescription(tag)
                        )
                    ) {
                        report(
                            parameter.getStart(ast),
                            `Missing @param documentation for ${name}.`
                        );
                    }
                }
                if (
                    !tags.some(
                        tag => ts.isJSDocReturnTag(tag) && hasDescription(tag)
                    )
                ) {
                    report(
                        node.getStart(ast),
                        "Missing @returns documentation."
                    );
                }
            }
            ts.forEachChild(node, visit);
        }
        visit(ast);

        for (const match of source.matchAll(/\/\*\*[\s\S]*?\*\//g)) {
            const comment = match[0];
            if (
                !/^\/\*\*\r?\n/.test(comment) ||
                !/\n[ \t]*\*\/$/.test(comment)
            ) {
                report(match.index, "JSDoc must use a multiline block.");
            }
            const lineStart = source.lastIndexOf("\n", match.index) + 1;
            const prefix = source.slice(lineStart, match.index);
            const lines = (prefix + comment).split(/\r?\n/);
            for (const [index, line] of lines.entries()) {
                if (line.length > 80) {
                    const firstLine = ast.getLineAndCharacterOfPosition(
                        match.index
                    ).line;
                    errors.push(
                        `${relative}:${firstLine + index + 1}: Documentation exceeds 80 characters.`
                    );
                }
            }
        }
    }
}

checkDirectory(sourceDirectory);
if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
} else {
    console.log(
        `Documentation checked for ${documentedDeclarations} declarations and members.`
    );
}
