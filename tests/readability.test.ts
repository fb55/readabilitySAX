import fs from "node:fs";

import { Parser } from "htmlparser2";
import { describe, expect, it } from "vitest";

import { process as processArticle } from "../lib/index.js";
import type { ArticleResult, ReadabilitySettings } from "../lib/types.js";
import Readability from "../readability-sax.js";

const fixture = fs.readFileSync(`${import.meta.dirname}/testpage.html`, "utf8");

function parseFixture(settings: ReadabilitySettings = {}): {
    article: ArticleResult;
    readable: Readability;
} {
    const readable = new Readability({
        pageURL: "http://howtonode.org/heat-tracer/",
        resolvePaths: true,
        ...settings,
    });
    const parser = new Parser(readable);
    parser.parseComplete(fixture);
    return {
        article: readable.getArticle(),
        readable,
    };
}

describe("readability", () => {
    it("supports default constructor settings", () => {
        expect(() => new Readability()).not.toThrow();
    });

    it("preserves subclass settings hooks and public title state", () => {
        class CustomReadability extends Readability {
            override _processSettings(
                settings: ReadabilitySettings = {},
            ): void {
                super._processSettings(settings);
                this._origTitle = "Custom title";
            }
        }

        expect(new CustomReadability().getTitle()).toBe("Custom title");
    });

    it("extracts article metadata and content from fixture", () => {
        const { article, readable } = parseFixture();

        expect(article.title).toBe("How To Node - NodeJS");
        expect(article.nextPage).toBe(
            "http://howtonode.org/heat-tracer/dummy/page/2",
        );
        expect(article.textLength).toBe(7935);
        expect(article.score).toBe(82);
        expect(readable._scannedLinks.size).toBe(2);

        expect(article.html).toContain("<h2>System Requirements</h2>");
        expect(article.html).toContain("<h2>Security</h2>");
        expect(article.html).toContain("<h2>Dependencies</h2>");
    });

    it("resolves relative URLs based on pageURL", () => {
        const readable = new Readability({
            pageURL: "http://foo.bar/this.2/is/a/long/path/index?isnt=it",
            resolvePaths: true,
        });

        expect(readable._url).toStrictEqual({
            domain: "foo.bar",
            full: "http://foo.bar/this.2/is/a/long/path/index?isnt=it",
            path: ["this.2", "is", "a", "long", "path"],
            protocol: "http:",
        });
        expect(readable._baseURL).toBe("http://foo.bar/this.2/is/a/long/path");
        expect(readable._convertLinks("../asdf/foo/")).toBe(
            "http://foo.bar/this.2/is/a/long/asdf/foo/",
        );
        expect(readable._convertLinks("/asdf/foo/")).toBe(
            "http://foo.bar/asdf/foo/",
        );
        expect(readable._convertLinks("foo/")).toBe(
            "http://foo.bar/this.2/is/a/long/path/foo/",
        );
    });

    it("high-level process API returns text output", () => {
        const article = processArticle(fixture, {
            pageURL: "http://howtonode.org/heat-tracer/",
            resolvePaths: true,
            type: "text",
        });

        expect(article.text).toBeTypeOf("string");
        expect(article.text).toContain("System Requirements");
        expect(article.title).toBe("How To Node - NodeJS");
    });
});
