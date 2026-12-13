import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const sourceFiles = [
  "src/components/site/reference-markup.ts",
  "src/styles.css",
  "src/routes/index.tsx",
  "public/reference-runtime/media.js",
];

describe("Self-contained media", () => {
  it("uses no Lovable asset storage or asset pointers in the site sources", () => {
    for (const file of sourceFiles) {
      const source = readFileSync(file, "utf8");
      expect(source, file).not.toContain("/__l5e/assets-v1/");
      expect(source, file).not.toContain(".asset.json");
    }
  });

  it("stores every referenced image, font and video as a non-empty local file", () => {
    const sources = sourceFiles.map((file) => readFileSync(file, "utf8")).join("\n");
    const urls = new Set(sources.match(/\/assets\/[\w/.-]+\.(?:webp|woff2|mp4)/g) ?? []);

    expect(urls).toContain("/assets/reference/img-hero-w.webp");
    expect(urls).toContain("/assets/reference/img-ava-chan.webp");
    expect(urls).toContain("/assets/reference/img-ava-house.webp");
    expect(urls).toContain("/assets/reference/img-table-steam.webp");
    expect(urls).toContain("/assets/reference/img-kom-house.webp");
    expect(urls).toContain("/assets/host.webp");

    for (const url of urls) {
      const file = join("public", url);
      expect(existsSync(file), url).toBe(true);
      expect(statSync(file).size, url).toBeGreaterThan(0);
    }
  });
});
