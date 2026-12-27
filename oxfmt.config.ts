import { defineConfig } from "oxfmt";

export default defineConfig({
    printWidth: 80,
    tabWidth: 4,
    proseWrap: "always",
    sortImports: true,
    sortPackageJson: true,
    // The fixture is a saved page; the tests depend on its exact text.
    ignorePatterns: ["tests/testpage.html", "browsers/**"],
});
