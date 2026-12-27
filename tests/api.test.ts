import { expect, it } from "vitest";
import * as api from "../lib/index.js";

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
