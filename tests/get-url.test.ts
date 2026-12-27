import { afterAll, beforeAll, expect, it } from "vitest";
import { once } from "node:events";
import * as undici from "undici";
import getURL from "../lib/get-url.js";
import type { ArticleResult, ReadabilitySettings } from "../lib/types.js";

const htmlBody = `<html><head><title>Example title</title></head><body><article><p>${"Readability coverage paragraph. ".repeat(20)}</p></article></body></html>`;

const originalCompose = undici.Client.prototype.compose;
const originalStream = undici.Client.prototype.stream;
const originalClose = undici.Client.prototype.close;

beforeAll(() => {
    undici.Client.prototype.compose = function compose() {
        // eslint-disable-next-line unicorn/no-this-outside-of-class -- mock assigned to `undici.Client.prototype`; `this` is the Client instance returned for the fluent API and must use a dynamic `function`.
        return this;
    };

    undici.Client.prototype.stream = async function stream(options, factory) {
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
                context = { history: [new URL("https://example.com/final")] };
                break;
            }
            default: {
                break;
            }
        }

        const writable = factory({
            statusCode,
            headers,
            context,
            opaque: undefined as never,
        });

        writable.write(htmlBody);
        writable.end();

        await once(writable, "finish");
        return { opaque: undefined as never, trailers: {} } as never;
    };

    undici.Client.prototype.close = function close() {
        return Promise.resolve();
    };
});

afterAll(() => {
    undici.Client.prototype.compose = originalCompose;
    undici.Client.prototype.stream = originalStream;
    undici.Client.prototype.close = originalClose;
});

async function getArticle(
    url: string,
    settings: ReadabilitySettings | "text" | "html",
): Promise<ArticleResult> {
    return await new Promise<ArticleResult>((resolve, reject) => {
        const timeout = setTimeout(() => {
            reject(new Error("Timed out waiting for getURL callback"));
        }, 1000);

        getURL(url, settings, (article) => {
            clearTimeout(timeout);
            resolve(article);
        });
    });
}

it("get-url returns text output for HTML pages", async () => {
    const article = await getArticle("https://example.com/html", "text");

    expect(article.error).toBeUndefined();
    expect(article.link).toBe("https://example.com/html");
    expect(article.text).toBeTypeOf("string");
    expect(article.text).toMatch(/Readability coverage paragraph/);
});

it("get-url follows redirects and updates pageURL", async () => {
    const settings: ReadabilitySettings = {};
    const article = await getArticle("https://example.com/redirect", settings);

    expect(article.error).toBeUndefined();
    expect(article.link).toBe("https://example.com/final");
    expect(settings.pageURL).toBe("https://example.com/final");
});

it("get-url rejects non-text content types", async () => {
    const article = await getArticle("https://example.com/json", "text");

    expect(article.error).toBe(true);
    expect(article.text).toMatch(/document isn't text/);
});

it("get-url reports HTTP response errors", async () => {
    const article = await getArticle("https://example.com/error", "text");

    expect(article.error).toBe(true);
    expect(article.text).toMatch(/Response Error/);
});
