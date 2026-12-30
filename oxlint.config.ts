import { builtinModules } from "node:module";

import { defineConfig } from "oxlint";

import manifest from "./package.json" with { type: "json" };

const dependencyGroups: {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    optionalDependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
} = manifest;
const publishedImports = [
    "**",
    "!./**",
    "!../**",
    "!node:*{,/**}",
    ...[
        manifest.name,
        ...Object.keys({
            ...dependencyGroups.dependencies,
            ...dependencyGroups.optionalDependencies,
            ...dependencyGroups.peerDependencies,
        }),
    ].map((name) => `!${name}{,/**}`),
];
const toolingImports = [
    ...publishedImports,
    ...[
        ...builtinModules,
        ...Object.keys(dependencyGroups.devDependencies ?? {}),
    ].map((name) => `!${name}{,/**}`),
];

/**
 * Rules turned off (each group says why they do not fit this code).
 *
 * @param rules - The names of the rules.
 * @returns The rules, each turned off.
 */
function off(...rules: string[]): Record<string, "off"> {
    return Object.fromEntries(rules.map((rule) => [rule, "off"]));
}

export default defineConfig({
    plugins: [
        "eslint",
        "typescript",
        "unicorn",
        "oxc",
        "import",
        "jsdoc",
        "node",
        "promise",
        "vitest",
    ],
    // Enable these categories broadly and opt in to restriction rules individually.
    categories: {
        correctness: "error",
        suspicious: "error",
        pedantic: "error",
        perf: "error",
        style: "error",
    },
    options: { typeAware: true, reportUnusedDisableDirectives: "error" },
    // The browser demo is not built or published, and ESLint skipped it too.
    ignorePatterns: ["browsers/**"],
    rules: {
        "no-restricted-imports": [
            "error",
            {
                patterns: [
                    {
                        group: toolingImports,
                        message:
                            "Declare tooling dependencies in package.json before importing them.",
                    },
                ],
            },
        ],
        eqeqeq: ["error", "smart"],
        "one-var": ["error", "never"],
        "func-style": ["error", "declaration", { allowTypeAnnotation: true }],
        // `isolatedDeclarations` needs the type on exported values and fields.
        "typescript/consistent-generic-constructors": [
            "error",
            "type-annotation",
        ],
        ...off("typescript/no-inferrable-types"),
        // `void` marks the promises that the callback API does not wait for.
        "no-void": ["error", { allowAsStatement: true }],
        // In a module, a function declared in a block is scoped to that block.
        "no-inner-declarations": [
            "error",
            "functions",
            { blockScopedFunctions: "allow" },
        ],
        "prefer-arrow-callback": ["error", { allowNamedFunctions: true }],
        "prefer-destructuring": ["error", { object: true, array: false }],
        "capitalized-comments": [
            "error",
            "always",
            // (Lines continuing a comment continue its sentence.)
            { ignorePattern: "oxfmt-ignore", ignoreConsecutiveComments: true },
        ],
        yoda: ["error", "never"],
        curly: ["error", "multi-line"],
        "no-unused-vars": [
            "error",
            { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
        ],
        "unicorn/numeric-separators-style": [
            "error",
            { hexadecimal: { onlyIfContainsSeparator: true } },
        ],
        "typescript/explicit-member-accessibility": [
            "error",
            { accessibility: "no-public" },
        ],
        "typescript/explicit-function-return-type": [
            "error",
            { allowExpressions: true },
        ],
        "typescript/no-confusing-void-expression": [
            "error",
            { ignoreArrowShorthand: true },
        ],
        "typescript/no-unnecessary-condition": [
            "error",
            { allowConstantLoopConditions: "only-allowed-literals" },
        ],
        "typescript/switch-exhaustiveness-check": [
            "error",
            { considerDefaultExhaustiveForUnions: true },
        ],
        "vitest/consistent-test-filename": [
            "error",
            { pattern: String.raw`\.test\.ts$` },
        ],
        "vitest/consistent-test-it": ["error", { fn: "it" }],

        // Opt in to individual restriction rules.
        "no-alert": "error",
        "no-bitwise": "error",
        "no-console": "error",
        "no-div-regex": "error",
        "no-empty": "error",
        "no-empty-function": "error",
        "no-implicit-globals": "error",
        "no-proto": "error",
        "no-regex-spaces": "error",
        "no-restricted-globals": "error",
        "no-restricted-properties": "error",
        "no-sequences": "error",
        "no-var": "error",
        "unicode-bom": "error",
        "import/extensions": "error",
        "import/no-amd": "error",
        "import/no-commonjs": "error",
        "import/no-cycle": "error",
        "import/no-dynamic-require": "error",
        "import/no-webpack-loader-syntax": "error",
        "import/unambiguous": "error",
        "jsdoc/check-access": "error",
        "jsdoc/empty-tags": "error",
        "node/handle-callback-err": "error",
        "node/no-new-require": "error",
        "node/no-path-concat": "error",
        "node/no-process-env": "error",
        "oxc/bad-bitwise-operator": "error",
        "oxc/no-barrel-file": "error",
        "oxc/no-const-enum": "error",
        "promise/catch-or-return": "error",
        "promise/spec-only": "error",
        "typescript/explicit-module-boundary-types": "error",
        "typescript/no-dynamic-delete": "error",
        "typescript/no-empty-object-type": "error",
        "typescript/no-explicit-any": "error",
        "typescript/no-import-type-side-effects": "error",
        "typescript/no-invalid-void-type": "error",
        "typescript/no-namespace": "error",
        "typescript/no-non-null-assertion": "error",
        "typescript/no-require-imports": "error",
        "typescript/no-restricted-types": "error",
        "typescript/no-var-requires": "error",
        "typescript/prefer-literal-enum-member": "error",
        "typescript/use-unknown-in-catch-callback-variable": "error",
        "unicorn/import-style": "error",
        "unicorn/no-abusive-eslint-disable": "error",
        "unicorn/no-anonymous-default-export": "error",
        "unicorn/no-array-for-each": "error",
        "unicorn/no-array-reduce": "error",
        "unicorn/no-document-cookie": "error",
        "unicorn/no-length-as-slice-end": "error",
        "unicorn/no-magic-array-flat-depth": "error",
        "unicorn/no-process-exit": "error",
        "unicorn/no-useless-iterator-to-array": "error",
        "unicorn/prefer-modern-math-apis": "error",
        "unicorn/prefer-module": "error",
        "unicorn/prefer-node-protocol": "error",
        "unicorn/prefer-number-properties": "error",

        // Changes the public API: subclasses use `_processSettings`, `_origTitle` and the other underscored members.
        ...off("no-underscore-dangle"),
        // The scoring patterns use `i`; with `u` they would also match `ſ` and the Kelvin sign, which changes scores.
        ...off("require-unicode-regexp"),
        // Clearly worse: the loops skip nodes early, and without `continue` the rest of each body would move into another block.
        ...off("no-continue"),
        // `ReadabilityLike` extends htmlparser2's `Handler`, whose members are methods; properties would make the published type stricter for implementers.
        ...off("typescript/method-signature-style"),

        // Tests pass `undefined` on purpose, and the callbacks get it for no result.
        "unicorn/no-useless-undefined": [
            "error",
            { checkArguments: false, checkArrowFunctionBody: false },
        ],
        "import/consistent-type-specifier-style": [
            "error",
            "prefer-top-level-if-only-type-imports",
        ],
        "vitest/prefer-expect-assertions": [
            "error",
            { onlyFunctionsWithAsyncKeyword: true },
        ],
        // Ceilings at the largest function today, `onclosetag`; lower them as it is split.
        "max-statements": ["error", 66],
        "max-lines-per-function": ["error", 174],
        // Ceiling at the largest test today, which checks one parsed article.
        "vitest/max-expects": ["error", { max: 8 }],
        // Optional flags and strings are checked for presence, as before.
        "typescript/strict-boolean-expressions": [
            "error",
            { allowNullableBoolean: true, allowNullableString: true },
        ],
        // Files over 500 lines need a strong reason.
        "max-lines": [
            "error",
            { max: 500, skipBlankLines: true, skipComments: true },
        ],
        // The scores and thresholds of the algorithm are literals.
        ...off("no-magic-numbers"),
        ...off(
            // `_topCandidate` and `_url` are `null` until they are found, and subclasses read them.
            "unicorn/no-null",
            // The API takes callbacks, as before.
            "promise/prefer-await-to-callbacks",
            // The request's promise is not returned to the caller, so `.catch().finally()` reads better than an async wrapper.
            "promise/prefer-await-to-then",
        ),
        // Key order follows the code and is visible in returned articles and settings.
        ...off("sort-keys"),
        // The 2 TODOs record planned improvements to the algorithm.
        ...off("no-warning-comments"),
        // The 3 groups are used once, by position, right next to the pattern.
        ...off("prefer-named-capture-group"),
        // Contradicts unicorn/prefer-ternary.
        ...off("no-ternary"),
        // ReadabilitySAX runs in Node.js: it fetches pages and is a stream.
        ...off("import/no-nodejs-modules"),
        // Use the type-aware rule so returning an existing promise also counts.
        "require-await": "off",
        "typescript/require-await": "error",
        ...off(
            // `let x = undefined` would contradict unicorn/no-useless-undefined.
            "init-declarations",
            // Oxfmt sorts imports.
            "sort-imports",
            // The public API is named exports, declared where they are defined.
            "import/no-named-export",
            "import/group-exports",
            // The exported types sit above the class that uses them.
            "import/exports-last",
        ),
        ...off(
            // TypeScript has the types, and JSDoc copies of them would go stale.
            "jsdoc/require-param-type",
            "jsdoc/require-returns-type",
            // Would change the published types.
            "typescript/prefer-readonly-parameter-types",
        ),
        ...off(
            // Contradicts vitest/prefer-importing-vitest-globals.
            "vitest/no-importing-vitest-globals",
            // Contradicts vitest/prefer-strict-boolean-matchers.
            "vitest/prefer-to-be-truthy",
            // Contradicts vitest/require-hook.
            "vitest/no-hooks",
        ),
    },
    overrides: [
        {
            // Everything but the tests and the tool settings is published, and may import only its dependencies and Node.js modules.
            files: ["**/*.ts"],
            excludeFiles: ["tests/**", "*.config.ts"],
            rules: {
                "no-restricted-imports": [
                    "error",
                    {
                        patterns: [
                            {
                                group: publishedImports,
                                message:
                                    "Published source may only import runtime dependencies and Node.js modules.",
                            },
                        ],
                    },
                ],
            },
        },
        {
            files: ["tests/**/*.ts"],
            rules: {
                // The patterns in the tests only check text, so they can take `u`.
                "require-unicode-regexp": "error",
                ...off(
                    // The tests read their fixture once, before they run.
                    "node/no-sync",
                    // The tests check the module's exports through its namespace.
                    "import/no-namespace",
                    "import/namespace",
                    // The tests wait for `getURL`, which only takes a callback.
                    "promise/avoid-new",
                    // Statement counts and lengths of test suites say little.
                    "max-statements",
                    "max-lines-per-function",
                ),
            },
        },
        {
            // The command-line tool and the benchmark scripts print and run at the top level.
            files: [
                "bin/**/*.ts",
                "tests/benchmark.ts",
                "tests/cleaneval.ts",
                "tests/test-performance.ts",
            ],
            rules: off("no-console", "vitest/require-hook"),
        },
        {
            // The Readability class; its members are the subclass API, so it stays in one file.
            files: ["readability-sax.ts"],
            rules: off("max-lines"),
        },
    ],
});
