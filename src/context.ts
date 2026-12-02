/**
 * A resolved interpreter and a clean environment suitable for shell-free
 * execution.
 */
export interface PluginPythonRuntime {
    /**
     * Absolute interpreter path, or the explicit/development Python command.
     */
    executable: string;

    /**
     * Child-process environment isolated from user Python packages and path
     * injection.
     */
    env: Record<string, string | undefined>;
}

/**
 * Optional dependencies installed into a plugin-private environment on first
 * use.
 */
export interface PluginPythonOptions {
    /**
     * Cancel interpreter preparation or the running Python process.
     */
    signal?: AbortSignal;
    /**
     * Relative requirements file inside the plugin directory; omit to share
     * base Python.
     */
    requirements?: string;

    /**
     * Change this value to refresh an otherwise cached dependency environment.
     */
    environmentVersion?: string;
}

/**
 * Shared Python API injected through a plugin's optional initialize hook.
 */
export interface PluginPythonAPI {
    /**
     * Resolve shared Python or lazily prepare a plugin-private dependency
     * environment.
     *
     * @param options - Optional private dependency settings; omit to use shared
     * Python.
     * @returns Promise resolving to the interpreter and isolated environment.
     */
    resolve(options?: PluginPythonOptions): Promise<PluginPythonRuntime>;

    /**
     * Execute a plugin-local script without a shell, preparing dependencies if
     * requested.
     *
     * @param script - Script path relative to the installed plugin directory.
     * @param args - Arguments passed without shell expansion; omit for no
     * arguments.
     * @param options - Optional dependency settings and process execution
     * limits.
     * @returns Promise resolving to captured output; rejects if execution
     * fails.
     */
    run(
        script: string,
        args?: string[],
        options?: PluginPythonOptions & {
            /**
             * Execution deadline in milliseconds; defaults to two minutes.
             */
            timeout?: number;

            /**
             * Maximum captured stdout/stderr bytes; defaults to 16 MiB.
             */
            maxBuffer?: number;

            /**
             * Receive decoded stderr chunks for plugin-specific progress.
             *
             * @param chunk - Streaming diagnostic text, not necessarily a line.
             * @returns No return value.
             */
            onStderr?: (chunk: string) => void;
        }
    ): Promise<{
        /**
         * Captured standard output from the completed Python process.
         */
        stdout: string;

        /**
         * Captured diagnostic output from the completed Python process.
         */
        stderr: string;
    }>;
}

/**
 * Services supplied once when the main-process plugin module is loaded.
 */
export interface ImagePluginContext {
    /**
     * Stable manifest ID used to scope private dependency environments.
     */
    pluginId: string;

    /**
     * Absolute installed plugin directory.
     */
    directory: string;

    /**
     * Shared interpreter resolution and isolated dependency execution.
     */
    python: PluginPythonAPI;

    /**
     * Importable shared scientific factory module, resolved by the application.
     */
    scientific?: {
        /**
         * Absolute location of Nova's reusable scientific Python toolkit.
         */
        backendDirectory?: string;
        /**
         * Host-resolved module specifier for the shared scientific factory.
         */
        module: string;
    };
}
