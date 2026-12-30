import type { ArticleCallback, ReadabilitySettings } from "./types.js";
import WritableStream from "./writable-stream.js";

export { default as Readability } from "../readability-sax.js";
export { default as get } from "./get-url.js";
export { default as process } from "./process.js";
export { default as WritableStream } from "./writable-stream.js";
export type {
    ArticleCallback,
    ArticleResult,
    OutputType,
    ReadabilityLike,
    ReadabilitySettings,
} from "./types.js";

/**
 * Create a writable readability stream for incremental HTML input.
 * @param settings - Readability settings or article callback.
 * @param callback - Callback invoked with the extracted article.
 * @returns The new stream.
 */
export function createWritableStream(
    settings: ReadabilitySettings | ArticleCallback,
    callback?: ArticleCallback,
): WritableStream {
    return new WritableStream(settings, callback);
}
