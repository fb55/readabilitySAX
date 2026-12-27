import { once } from "node:events";

import { describe, expect, it, vi } from "vitest";

import type { ArticleResult } from "../lib/types.js";
import WritableStream from "../lib/writable-stream.js";
import Readability from "../readability-sax.js";

const longHtml = `<html><body><article><p>${"Streaming parser coverage text. ".repeat(20)}</p></article></body></html>`;
const shortHtml = "<html><body><p>Short</p></body></html>";

describe("writable-stream", () => {
    it("accepts string chunks", async () => {
        expect.hasAssertions();

        let articleResult: ArticleResult | undefined;
        const stream = new WritableStream({ type: "text" }, (article) => {
            articleResult = article;
        });

        stream.write("<html><body><article><p>");
        stream.end(
            `${"String chunk coverage ".repeat(20)}</p></article></body></html>`,
        );
        await once(stream, "finish");

        expect(articleResult).toBeDefined();
        expect(articleResult?.text).toBeTypeOf("string");
        expect(articleResult?.text).toMatch(/String chunk coverage/u);
    });

    it("accepts buffer chunks", async () => {
        expect.hasAssertions();

        let articleResult: ArticleResult | undefined;
        const stream = new WritableStream({ type: "text" }, (article) => {
            articleResult = article;
        });

        stream.write(Buffer.from("<html><body><article><p>"));
        stream.end(
            Buffer.from(
                `${"Buffer chunk coverage ".repeat(20)}</p></article></body></html>`,
            ),
        );
        await once(stream, "finish");

        expect(articleResult).toBeDefined();
        expect(articleResult?.text).toBeTypeOf("string");
        expect(articleResult?.text).toMatch(/Buffer chunk coverage/u);
    });

    it("supports callback-only constructor overload", async () => {
        expect.hasAssertions();

        let articleResult: ArticleResult | undefined;
        const stream = new WritableStream((article) => {
            articleResult = article;
        });

        stream.end(longHtml);
        await once(stream, "finish");

        expect(articleResult).toBeDefined();
        expect(articleResult?.html).toBeTypeOf("string");
        expect(articleResult?.html).toMatch(/Streaming parser coverage text/u);
    });

    it("invokes skip-level fallback for short documents", async () => {
        expect.hasAssertions();

        const stream = new WritableStream({ type: "text" }, () => {
            // No-op
        });

        const setSkipLevel = vi.spyOn(Readability.prototype, "setSkipLevel");

        stream.end(shortHtml);
        await once(stream, "finish");

        expect(setSkipLevel.mock.calls).toStrictEqual([[1], [2], [3]]);

        setSkipLevel.mockRestore();
    });
});
