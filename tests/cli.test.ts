import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

test("the readability command is run with Node.js", () => {
    const cli = readFileSync(path.join(__dirname, "../bin/cli.js"), "utf8");

    assert.ok(cli.startsWith("#!/usr/bin/env node\n"));
});
