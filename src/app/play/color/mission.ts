// なおす（おたすけミッション）の判定。色だけで区別している部品に、色以外の手がかりを足せたらクリア
export type Tool = "shape" | "text" | "line";

export type Mission = {
  id: "button" | "graph";
  title: string;        // ミッションの見出し
  ask: string;          // ともだちが知りたいこと
  tools: Tool[];        // 使えるどうぐ
};

export const MISSIONS: Mission[] = [
  { id: "button", title: "ボタンが おせない！", ask: "どっちが「すすむ」？", tools: ["shape", "text"] },
  { id: "graph", title: "グラフが よめない！", ask: "どっちが「りんご」？", tools: ["shape", "text", "line"] },
];

export type Added = Record<Tool, boolean>;
export const NONE: Added = { shape: false, text: false, line: false };

// 色以外の手がかりが 1 つでもあれば、ともだちは見分けられる
export function canTell(mission: Mission, added: Added): boolean {
  return mission.tools.some(t => added[t]);
}

// ともだちの返事。手がかりの種類に合わせて、何で分かったかを言う
export function friendReply(mission: Mission, added: Added, shown: boolean): { ok: boolean; text: string } {
  if (!shown) return { ok: false, text: "いろが おなじに みえて、わからない…" };
  if (!canTell(mission, added)) return { ok: false, text: "まだ わからない… いろ いがいで ちがいを つけて！" };
  if (mission.id === "button") {
    return { ok: true, text: added.text ? "わかった！「すすむ」って かいてある！" : "わかった！ ▶ の ほうが すすむ だね！" };
  }
  if (added.text) return { ok: true, text: "わかった！ せんに「りんご」って かいてある！" };
  if (added.shape) return { ok: true, text: "わかった！ はんれいを みたら、● が りんご だね！" };
  return { ok: true, text: "わかった！ はんれいを みたら、つながった せんが りんご だね！" };
}
