import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

it("runs the readability command with Node.js", () => {
    const cli = readFileSync(path.join(__dirname, "../bin/cli.ts"), "utf8");

    expect(cli.startsWith("#!/usr/bin/env node\n")).toBe(true);
});
