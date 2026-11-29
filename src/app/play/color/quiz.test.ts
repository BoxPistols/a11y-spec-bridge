import { describe, expect, it } from "vitest";
import { deltaE, deltaEUnder } from "../../../lib/colorVision";
import { DISTINCT_MIN, ROUNDS, SIMILAR_MAX, scoreAnswer } from "./quiz";

describe("みえかためがね のクイズ", () => {
  it.each(ROUNDS.map((r, i) => [i + 1, r] as const))("%i 問目は、めがねで似て見え、ふつうでははっきりちがう", (_, round) => {
    if (round.kind === "find") {
      const real = round.colors[round.answer];
      round.colors.forEach((c, i) => {
        if (i === round.answer) return;
        expect(deltaEUnder(real, c, round.lens)).toBeLessThan(SIMILAR_MAX);
        expect(deltaE(real, c)).toBeGreaterThan(DISTINCT_MIN);
      });
    } else {
      round.pairs.forEach(([a, b], i) => {
        const under = deltaEUnder(a, b, round.lens);
        if (i === round.answer) {
          expect(under).toBeLessThan(SIMILAR_MAX);
          expect(deltaE(a, b)).toBeGreaterThan(DISTINCT_MIN);
        } else {
          expect(under).toBeGreaterThan(30);
        }
      });
    }
  });

  it("答えの位置がかたよらない", () => {
    const positions = new Set(ROUNDS.map(r => r.answer));
    expect(positions.size).toBeGreaterThanOrEqual(3);
  });

  it("ひとりなら星が増えるだけ、ふたりなら交代する", () => {
    const start = { stars: [0, 0] as [number, number], turn: 0 as const };
    expect(scoreAnswer(start, true, false)).toEqual({ stars: [1, 0], turn: 0 });
    const a = scoreAnswer(start, true, true);
    expect(a).toEqual({ stars: [1, 0], turn: 1 });
    expect(scoreAnswer(a, true, true)).toEqual({ stars: [1, 1], turn: 0 });
    expect(scoreAnswer(a, false, true)).toEqual({ stars: [1, 0], turn: 0 });
  });
});
