import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

describe("readability command", () => {
    it("is run with Node.js", () => {
        const cli = readFileSync(
            new URL("../bin/cli.ts", import.meta.url),
            "utf8",
        );

        expect(cli.startsWith("#!/usr/bin/env node\n")).toBe(true);
    });
});
