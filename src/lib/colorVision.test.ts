import { describe, expect, it } from "vitest";
import { deltaE, deltaEUnder, feColorMatrixValues, hexToRgb, rgbToHex, simulate } from "./colorVision";

describe("colorVision", () => {
  it("hex と RGB を行き来できる", () => {
    expect(hexToRgb("#cc3333")).toEqual([204, 51, 51]);
    expect(rgbToHex([204, 51, 51])).toBe("#cc3333");
    expect(() => hexToRgb("red")).toThrow();
  });

  it("ふつうの見え方では色は変わらない", () => {
    expect(simulate("#cc3333", "normal")).toBe("#cc3333");
  });

  it("しろくろでは R=G=B になる", () => {
    const [r, g, b] = hexToRgb(simulate("#3377cc", "mono"));
    expect(r).toBe(g);
    expect(g).toBe(b);
  });

  it("白と黒はどの見え方でもほぼ変わらない", () => {
    for (const t of ["protan", "deutan", "tritan", "mono"] as const) {
      expect(deltaE(simulate("#ffffff", t), "#ffffff")).toBeLessThan(3);
      expect(simulate("#000000", t)).toBe("#000000");
    }
  });

  it("D 型では赤と緑が似て見え、ふつうでははっきりちがう", () => {
    expect(deltaE("#cc3333", "#558822")).toBeGreaterThan(80);
    expect(deltaEUnder("#cc3333", "#558822", "deutan")).toBeLessThan(5);
  });

  it("T 型では緑と青緑が似て見える", () => {
    expect(deltaEUnder("#33aa66", "#1199bb", "tritan")).toBeLessThan(12);
    expect(deltaEUnder("#33aa66", "#1199bb", "protan")).toBeGreaterThan(30);
  });

  it("SVG の行列は 20 個の数", () => {
    expect(feColorMatrixValues("protan").split(" ")).toHaveLength(20);
    expect(feColorMatrixValues("normal")).toBe("1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0");
  });
});
