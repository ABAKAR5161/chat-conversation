import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        include: ["backend/tests/**/*.test.js"],
        globalSetup: "./backend/tests/globalSetup.js",
        hookTimeout: 30_000,
    },
});
