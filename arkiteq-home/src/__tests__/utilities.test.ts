import {describe, expect, it} from "vitest";
import {convertAndPadTime} from "../scripts/utilities";

describe("convertAndPadTime", () => {
    it("pads single-digit numbers with a leading zero", () => {
        expect(convertAndPadTime(0)).toBe("00");
        expect(convertAndPadTime(7)).toBe("07");
    });

    it("leaves numbers with two or more digits untouched", () => {
        expect(convertAndPadTime(12)).toBe("12");
        expect(convertAndPadTime(123)).toBe("123");
    });
});
