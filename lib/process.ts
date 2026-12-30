import { Parser } from "htmlparser2";

import Readability from "../readability-sax.js";
import type { ArticleResult, ReadabilitySettings } from "./types.js";

/**
 * Parse HTML and return the extracted article.
 * @param data - HTML source.
 * @param settings - Readability settings.
 * @param skipLevel - Initial skip level for fallback parsing passes.
 * @returns The extracted article.
 */
export default function process(
    data: string,
    settings: ReadabilitySettings,
    skipLevel = 0,
): ArticleResult {
    const readable = new Readability(settings);
    const parser = new Parser(readable);
    let article: ArticleResult;

    do {
        if (skipLevel !== 0) readable.setSkipLevel(skipLevel);

        parser.parseComplete(data);

        article = readable.getArticle();
        skipLevel += 1;
    } while ((article.textLength ?? 0) < 250 && skipLevel < 4);

    return article;
}
