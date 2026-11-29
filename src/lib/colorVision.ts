// 色の見え方のちがいの簡易シミュレーション
// - P 型・D 型・T 型: Machado, Oliveira & Fernandes (2009) "A Physiologically-based Model for
//   Simulation of Color Vision Deficiency" の重さ 1.0 の行列。線形 RGB に掛ける
// - しろくろ: 線形 RGB の輝度（BT.709 の係数）
// SVG の feColorMatrix は既定で線形 RGB（color-interpolation-filters: linearRGB）で計算するので、
// 同じ行列をそのまま SVG フィルタにも使える。
// 実際の見え方は人によって程度がちがい、この計算はその一例を示すものです

export type VisionType = "normal" | "mono" | "protan" | "deutan" | "tritan";

type Mat3 = readonly [number, number, number, number, number, number, number, number, number];

const IDENTITY: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const LUMA: Mat3 = [0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722];

export const VISION_MATRIX: Record<VisionType, Mat3> = {
  normal: IDENTITY,
  mono: LUMA,
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.011820, 0.042940, 0.968881],
  tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.303900],
};

// SVG feColorMatrix（type="matrix"）の values 属性。4x5 の行列を 1 行に並べる
export function feColorMatrixValues(type: VisionType): string {
  const m = VISION_MATRIX[type];
  return [
    m[0], m[1], m[2], 0, 0,
    m[3], m[4], m[5], 0, 0,
    m[6], m[7], m[8], 0, 0,
    0, 0, 0, 1, 0,
  ].join(" ");
}

export type RGB = readonly [number, number, number]; // 0〜255

export function hexToRgb(hex: string): RGB {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`不正な色: ${hex}`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: RGB): string {
  return "#" + [r, g, b].map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
}

const toLinear = (c: number) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (l: number) => {
  const v = l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055;
  return Math.min(255, Math.max(0, v * 255));
};

// 色をその見え方で見たときの色
export function simulate(hex: string, type: VisionType): string {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const m = VISION_MATRIX[type];
  const out: RGB = [
    toSrgb(m[0] * r + m[1] * g + m[2] * b),
    toSrgb(m[3] * r + m[4] * g + m[5] * b),
    toSrgb(m[6] * r + m[7] * g + m[8] * b),
  ];
  return rgbToHex(out);
}

// CIE L*a*b*（D65）
function toLab(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

// 2 色のちがいの大きさ（CIE76 の ΔE）。おおよそ 10 以下で「似て見える」、30 以上で「はっきりちがう」
export function deltaE(a: string, b: string): number {
  const [l1, a1, b1] = toLab(a);
  const [l2, a2, b2] = toLab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}

// その見え方での 2 色のちがい
export function deltaEUnder(a: string, b: string, type: VisionType): number {
  return deltaE(simulate(a, type), simulate(b, type));
}
