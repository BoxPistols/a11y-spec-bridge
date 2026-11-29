// みえかためがね のクイズ。色の組み合わせは quiz.test.ts で
// 「めがねをかけると似て見える／ふつうでははっきりちがう」ことを計算で確かめている
import type { VisionType } from "../../../lib/colorVision";

export type Lens = VisionType | "blur";
export type ObjectKind = "apple" | "balloon" | "crayon";

// めがねをかけたまま、本物の色をさがす
export type FindRound = {
  kind: "find";
  lens: Exclude<VisionType, "normal">;
  object: ObjectKind;
  target: string;      // 本物の色の名前（あか など）
  colors: string[];    // 並び順のまま出す
  answer: number;      // colors の何番目が本物か
};

// めがねなしで色を見て、めがねをかけたら似て見えるペアを当てる
export type PredictRound = {
  kind: "predict";
  lens: Exclude<VisionType, "normal">;
  pairs: [string, string][];
  answer: number;
};

export type Round = FindRound | PredictRound;

export const ROUNDS: Round[] = [
  { kind: "find", lens: "deutan", object: "apple", target: "あか", colors: ["#558822", "#cc3333", "#777722"], answer: 1 },
  { kind: "find", lens: "protan", object: "balloon", target: "あか", colors: ["#665533", "#555533", "#cc3333"], answer: 2 },
  { kind: "predict", lens: "deutan", pairs: [["#3377cc", "#eecc33"], ["#cc3333", "#3377cc"], ["#cc3333", "#558822"]], answer: 2 },
  { kind: "find", lens: "tritan", object: "balloon", target: "みどり", colors: ["#33aa66", "#1199bb", "#2299bb"], answer: 0 },
  { kind: "find", lens: "mono", object: "crayon", target: "あお", colors: ["#008844", "#3377cc", "#118833"], answer: 1 },
  { kind: "predict", lens: "protan", pairs: [["#3377cc", "#ee88aa"], ["#ff7f0e", "#2ca02c"], ["#2ca02c", "#3377cc"]], answer: 1 },
];

// 似て見えるとみなす色差と、ふつうならはっきりちがうとみなす色差
export const SIMILAR_MAX = 12;
export const DISTINCT_MIN = 50;

export type Player = 0 | 1;

export type Score = { stars: [number, number]; turn: Player };

// 1 問ごとに、正解なら答えた人に星を 1 つ。ふたりモードでは答えるたびに交代
export function scoreAnswer(score: Score, correct: boolean, twoPlayers: boolean): Score {
  const stars: [number, number] = [...score.stars];
  if (correct) stars[score.turn] += 1;
  const turn: Player = twoPlayers ? (score.turn === 0 ? 1 : 0) : 0;
  return { stars, turn };
}
