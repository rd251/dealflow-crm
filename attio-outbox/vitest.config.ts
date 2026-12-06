import { defineConfig } from "vitest/config";
// Isolert testoppsett: kun lokale, syntetiske tester uten nettverk.
export default defineConfig({ test: { environment: "node", include: ["attio-outbox/test/**/*.test.ts"] } });
