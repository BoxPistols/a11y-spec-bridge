import { describe, expect, it } from "vitest";
import { MISSIONS, NONE, canTell, friendReply } from "./mission";

const [button, graph] = MISSIONS;

describe("おたすけミッション", () => {
  it("色だけでは、ともだちは見分けられない", () => {
    for (const m of MISSIONS) expect(canTell(m, NONE)).toBe(false);
  });

  it("形か文字を足せばボタンは見分けられる。ボタンに線の模様は使えない", () => {
    expect(canTell(button, { ...NONE, shape: true })).toBe(true);
    expect(canTell(button, { ...NONE, text: true })).toBe(true);
    expect(canTell(button, { ...NONE, line: true })).toBe(false);
  });

  it("グラフは線の模様だけでも見分けられる", () => {
    expect(canTell(graph, { ...NONE, line: true })).toBe(true);
  });

  it("見せる前と、手がかりがないときは「わからない」", () => {
    expect(friendReply(button, { ...NONE, shape: true }, false).ok).toBe(false);
    expect(friendReply(button, NONE, true).ok).toBe(false);
  });

  it("何で分かったかを返事で言う", () => {
    expect(friendReply(button, { ...NONE, text: true }, true).text).toContain("かいてある");
    expect(friendReply(graph, { ...NONE, shape: true }, true).text).toContain("●");
    expect(friendReply(graph, { ...NONE, line: true }, true).ok).toBe(true);
  });
});
