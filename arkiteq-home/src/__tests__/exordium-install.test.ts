import {existsSync, readFileSync} from "node:fs";
import {describe, expect, it} from "vitest";

const manifest = JSON.parse(readFileSync("public/exordium.webmanifest", "utf8"));

describe("Exordium on the home screen", () => {
    it("has its own page and manifest, apart from the other apps of the site", () => {
        expect(readFileSync("exordium.html", "utf8")).toContain('<link rel="manifest" href="/exordium.webmanifest" />');
        expect(manifest).toMatchObject({start_url: "/exordium", scope: "/exordium", display: "standalone", orientation: "portrait"});
    });

    it("has the icons Android asks for", () => {
        const icons: {src: string; sizes: string; purpose?: string}[] = manifest.icons;
        expect(icons.map(icon => icon.sizes)).toEqual(expect.arrayContaining(["192x192", "512x512"]));
        icons.forEach(icon => expect(existsSync(`public${icon.src}`)).toBe(true));
    });
});
