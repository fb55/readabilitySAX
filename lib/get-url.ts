import { Client, errors, interceptors } from "undici";

import type {
    ArticleCallback,
    ArticleResult,
    OutputType,
    ReadabilitySettings,
} from "./types.js";
import WritableStream from "./writable-stream.js";

interface RedirectContext {
    history?: URL[];
}

/**
 * Fetch a URL and stream it through readability.
 * @param uri - Target URL.
 * @param settings - Readability settings or output type.
 * @param callback - Callback that receives the parsed article.
 */
// oxlint-disable-next-line max-lines-per-function -- The steps of one request share its state.
export default function getURL(
    uri: string,
    settings: ReadabilitySettings | OutputType | ArticleCallback,
    callback?: ArticleCallback,
): void {
    if (typeof settings === "function") {
        callback = settings;
        settings = {};
    } else if (settings === "text" || settings === "html") {
        settings = { type: settings };
    }

    let hasCallbackRun = false;
    function onError(error: Error | string): void {
        if (hasCallbackRun) return;
        hasCallbackRun = true;

        const message = String(error);
        callback?.({
            title: "Error",
            text: message,
            html: `<b>${message}</b>`,
            error: true,
        });
    }

    const urlObject = new URL(uri);
    const client = new Client(urlObject.origin).compose(
        interceptors.redirect({ maxRedirections: 5 }),
    );

    void client
        .stream(
            {
                method: "GET",
                path: urlObject.pathname + urlObject.search,
                headers: {
                    "user-agent":
                        "Mozilla/5.0 (compatible; readabilitySAX/1.5; +https://github.com/fb55/readabilitySAX)",
                },
            },
            ({ statusCode, headers, context }) => {
                if (statusCode < 200 || statusCode >= 300) {
                    throw new errors.ResponseError(
                        "Response Error",
                        statusCode,
                        { headers },
                    );
                }

                const contentTypeHeader = headers["content-type"];
                const contentType = Array.isArray(contentTypeHeader)
                    ? contentTypeHeader[0]
                    : contentTypeHeader;

                if (contentType && !contentType.startsWith("text/")) {
                    throw new Error("document isn't text");
                }

                const { history } = context as RedirectContext;
                const redirectedURL =
                    history && history.length > 0 ? history.at(-1) : null;
                const finalURL = redirectedURL ? redirectedURL.toString() : uri;
                settings.pageURL = finalURL;

                return new WritableStream(
                    settings,
                    (article: ArticleResult) => {
                        if (hasCallbackRun) {
                            // oxlint-disable-next-line no-console -- Kept from before: it reports an article that arrives after an error.
                            console.log("got article with called callback");
                            return;
                        }

                        article.link = finalURL;
                        callback?.(article);
                    },
                );
            },
        )
        // oxlint-disable-next-line promise/prefer-await-to-then -- The callback API does not return the promise.
        .catch(onError)
        // oxlint-disable-next-line promise/prefer-await-to-then -- The callback API does not return the promise.
        .finally(() => {
            void client.close();
        });
}
