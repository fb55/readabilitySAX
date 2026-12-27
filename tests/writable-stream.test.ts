import { expect, it } from "vitest";
import { once } from "node:events";
import WritableStream from "../lib/writable-stream.js";
import type { ArticleResult } from "../lib/types.js";

const longHtml = `<html><body><article><p>${"Streaming parser coverage text. ".repeat(20)}</p></article></body></html>`;
const shortHtml = "<html><body><p>Short</p></body></html>";

it("writable-stream accepts string chunks", async () => {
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
    expect(articleResult?.text).toMatch(/String chunk coverage/);
});

it("writable-stream accepts buffer chunks", async () => {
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
    expect(articleResult?.text).toMatch(/Buffer chunk coverage/);
});

it("writable-stream supports callback-only constructor overload", async () => {
    let articleResult: ArticleResult | undefined;
    const stream = new WritableStream((article) => {
        articleResult = article;
    });

    stream.end(longHtml);
    await once(stream, "finish");

    expect(articleResult).toBeDefined();
    expect(articleResult?.html).toBeTypeOf("string");
    expect(articleResult?.html).toMatch(/Streaming parser coverage text/);
});

it("writable-stream invokes skip-level fallback for short documents", async () => {
    const stream = new WritableStream({ type: "text" }, () => {
        // No-op
    });

    const internalReadable = stream as unknown as {
        _readability: {
            setSkipLevel: (skipLevel: number) => void;
        };
    };
    const originalSetSkipLevel =
        internalReadable._readability.setSkipLevel.bind(
            internalReadable._readability,
        );
    const skipLevels: number[] = [];

    internalReadable._readability.setSkipLevel = (skipLevel: number) => {
        skipLevels.push(skipLevel);
        originalSetSkipLevel(skipLevel);
    };

    stream.end(shortHtml);
    await once(stream, "finish");

    expect(skipLevels).toStrictEqual([1, 2, 3]);
});
