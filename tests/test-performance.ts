import fs from "node:fs";

import { Parser } from "htmlparser2";

import { process as processReadableContent } from "../lib/index.js";
import type { ReadabilitySettings } from "../lib/types.js";
import Readability from "../readability-sax.js";

function benchmark(times: number, task: () => void): number {
    const start = Date.now();
    while (times-- > 0) task();
    return Date.now() - start;
}

function processContent(data: string, settings: ReadabilitySettings): void {
    const readable = new Readability(settings);
    const parser = new Parser(readable);

    console.log(
        "parsing took (ms):",
        benchmark(1e3, () => {
            parser.parseComplete(data);
        }),
    );
    console.log(
        "getHTML took (ms):",
        benchmark(1e3, () => {
            readable.getHTML();
        }),
    );
    console.log(
        "getText took (ms):",
        benchmark(1e3, () => {
            readable.getText();
        }),
    );
    console.log(
        "getArticle took (ms):",
        benchmark(1e3, () => {
            readable.getArticle();
        }),
    );
    console.log(
        "Whole parsing took (ms):",
        benchmark(500, () => {
            processReadableContent(data, settings);
        }),
    );
}

if (process.argv.length > 2) {
    console.log("connecting to:", process.argv[2]);

    try {
        const response = await fetch(process.argv[2]);
        if (!response.ok) {
            throw new Error(
                `Failed to fetch ${process.argv[2]}: ${response.status}`,
            );
        }
        const body = await response.text();
        processContent(body, {
            pageURL: response.url,
        });
    } catch (error: unknown) {
        console.error(error);
        process.exitCode = 1;
    }
} else {
    const file = fs.readFileSync(
        `${import.meta.dirname}/testpage.html`,
        "utf8",
    );
    processContent(file, {
        pageURL: "https://howtonode.org/heat-tracer",
    });
}
