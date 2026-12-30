import { once } from "node:events";

import { Client, type Dispatcher } from "undici";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import getURL from "../lib/get-url.js";
import type { ArticleResult, ReadabilitySettings } from "../lib/types.js";

const htmlBody = `<html><head><title>Example title</title></head><body><article><p>${"Readability coverage paragraph. ".repeat(20)}</p></article></body></html>`;

async function getArticle(
    url: string,
    settings: ReadabilitySettings | "text" | "html",
): Promise<ArticleResult> {
    // oxlint-disable-next-line promise/avoid-new -- `getURL` only takes a callback.
    return new Promise<ArticleResult>((resolve, reject) => {
        const timeout = setTimeout(() => {
            reject(new Error("Timed out waiting for getURL callback"));
        }, 1000);

        getURL(url, settings, (article) => {
            clearTimeout(timeout);
            resolve(article);
        });
    });
}

describe("get-url", () => {
    beforeAll(() => {
        vi.spyOn(Client.prototype, "compose").mockReturnThis();
        vi.spyOn(Client.prototype, "close").mockResolvedValue();
        vi.spyOn(Client.prototype, "stream").mockImplementation(
            async (
                options: Dispatcher.RequestOptions<unknown>,
                factory: Dispatcher.StreamFactory<unknown>,
            ) => {
                const { path } = options;
                let statusCode = 200;
                let headers: Record<string, string | string[]> = {
                    "content-type": "text/html",
                };
                let context: { history?: URL[] } = {};

                switch (path) {
                    case "/json": {
                        headers = { "content-type": "application/json" };
                        break;
                    }
                    case "/error": {
                        statusCode = 500;
                        break;
                    }
                    case "/redirect": {
                        context = {
                            history: [new URL("https://example.com/final")],
                        };
                        break;
                    }
                    default: {
                        break;
                    }
                }

                const writable = factory({
                    context,
                    headers,
                    opaque: options.opaque,
                    statusCode,
                });

                writable.write(htmlBody);
                writable.end();

                await once(writable, "finish");
                return { opaque: options.opaque, trailers: {} };
            },
        );
    });

    afterAll(() => {
        vi.restoreAllMocks();
    });

    it("returns text output for HTML pages", async () => {
        expect.hasAssertions();

        const article = await getArticle("https://example.com/html", "text");

        expect(article.error).toBeUndefined();
        expect(article.link).toBe("https://example.com/html");
        expect(article.text).toBeTypeOf("string");
        expect(article.text).toMatch(/Readability coverage paragraph/u);
    });

    it("follows redirects and updates pageURL", async () => {
        expect.hasAssertions();

        const settings: ReadabilitySettings = {};
        const article = await getArticle(
            "https://example.com/redirect",
            settings,
        );

        expect(article.error).toBeUndefined();
        expect(article.link).toBe("https://example.com/final");
        expect(settings.pageURL).toBe("https://example.com/final");
    });

    it("rejects non-text content types", async () => {
        expect.hasAssertions();

        const article = await getArticle("https://example.com/json", "text");

        expect(article.error).toBe(true);
        expect(article.text).toMatch(/document isn't text/u);
    });

    it("reports HTTP response errors", async () => {
        expect.hasAssertions();

        const article = await getArticle("https://example.com/error", "text");

        expect(article.error).toBe(true);
        expect(article.text).toMatch(/Response Error/u);
    });
});
