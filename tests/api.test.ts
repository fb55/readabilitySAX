import { describe, expect, it } from "vitest";

import * as api from "../lib/index.js";

describe("package exports", () => {
    it("exports the documented functions and classes", () => {
        const names = [
            "Readability",
            "WritableStream",
            "createWritableStream",
            "get",
            "process",
        ];

        expect(Object.keys(api)).toHaveLength(names.length);
        expect(Object.keys(api)).toStrictEqual(expect.arrayContaining(names));
    });
});
