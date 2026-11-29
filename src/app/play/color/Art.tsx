// みえかためがね の絵。影とつやは白と黒の半透明で重ねるので、どの色を塗っても立体に見える
import { useId } from "react";
import { feColorMatrixValues, type VisionType } from "../../../lib/colorVision";
import type { Lens } from "./quiz";

const MATRIX_LENSES: VisionType[] = ["mono", "protan", "deutan", "tritan"];

export const lensFilter = (lens: Lens) => (lens === "normal" ? undefined : `url(#cv-${lens})`);

// ページに 1 回だけ置く。各絵は filter="url(#cv-…)" で参照する
export function LensDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        {MATRIX_LENSES.map(t => (
          <filter key={t} id={`cv-${t}`} colorInterpolationFilters="linearRGB">
            <feColorMatrix type="matrix" values={feColorMatrixValues(t)} />
          </filter>
        ))}
        <filter id="cv-blur" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
    </svg>
  );
}

// 立体感用のグラデーション（色に依存しない）
function Shading({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-shine`} cx="35%" cy="30%" r="60%">
        <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
        <stop offset="0.35" stopColor="#fff" stopOpacity="0.12" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-shade`} cx="40%" cy="35%" r="75%">
        <stop offset="0.55" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.45" />
      </radialGradient>
    </defs>
  );
}

type PartProps = { color: string; x?: number; y?: number; s?: number };

export function AppleShape({ color, x = 0, y = 0, s = 1 }: PartProps) {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shading id={id} />
      <ellipse cx="0" cy="44" rx="40" ry="8" fill="#000" opacity="0.18" />
      <path d="M0 -26 C-18 -40 -48 -34 -50 -4 C-52 26 -28 48 -12 44 C-6 42 6 42 12 44 C28 48 52 26 50 -4 C48 -34 18 -40 0 -26Z" fill={color} />
      <path d="M0 -26 C-18 -40 -48 -34 -50 -4 C-52 26 -28 48 -12 44 C-6 42 6 42 12 44 C28 48 52 26 50 -4 C48 -34 18 -40 0 -26Z" fill={`url(#${id}-shade)`} />
      <path d="M0 -26 C-18 -40 -48 -34 -50 -4 C-52 26 -28 48 -12 44 C-6 42 6 42 12 44 C28 48 52 26 50 -4 C48 -34 18 -40 0 -26Z" fill={`url(#${id}-shine)`} />
      <path d="M0 -24 C1 -34 4 -42 9 -48" stroke="#5a3a1e" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M6 -40 C16 -54 34 -52 38 -46 C30 -38 16 -36 6 -40Z" fill="#4f8a2b" />
      <path d="M8 -41 C20 -46 30 -47 36 -46" stroke="#2f5a18" strokeWidth="1.2" fill="none" />
    </g>
  );
}

export function BalloonShape({ color, x = 0, y = 0, s = 1 }: PartProps) {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shading id={id} />
      <path d="M0 58 C-6 80 8 96 0 120" stroke="#8a857a" strokeWidth="1.5" fill="none" />
      <ellipse cx="0" cy="0" rx="40" ry="50" fill={color} />
      <ellipse cx="0" cy="0" rx="40" ry="50" fill={`url(#${id}-shade)`} />
      <ellipse cx="0" cy="0" rx="40" ry="50" fill={`url(#${id}-shine)`} />
      <path d="M-6 49 L6 49 L4 58 L-4 58Z" fill={color} />
      <path d="M-6 49 L6 49 L4 58 L-4 58Z" fill="#000" opacity="0.25" />
    </g>
  );
}

export function CrayonShape({ color, x = 0, y = 0, s = 1 }: PartProps) {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}-cyl`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.3" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <path d="M-14 -40 L-6 -62 L6 -62 L14 -40Z" fill={color} />
      <rect x="-14" y="-40" width="28" height="100" rx="3" fill={color} />
      <rect x="-14" y="-28" width="28" height="64" fill="#f6f1e4" opacity="0.92" />
      <rect x="-14" y="-28" width="28" height="64" fill={color} opacity="0.18" />
      <rect x="-14" y="-24" width="28" height="4" fill={color} />
      <rect x="-14" y="28" width="28" height="4" fill={color} />
      <path d="M-14 -40 L-6 -62 L6 -62 L14 -40 L14 60 L-14 60Z" fill={`url(#${id}-cyl)`} />
    </g>
  );
}

const OBJECT = { apple: AppleShape, balloon: BalloonShape, crayon: CrayonShape } as const;
export function ObjectShape({ kind, ...p }: PartProps & { kind: keyof typeof OBJECT }) {
  const C = OBJECT[kind];
  return <C {...p} />;
}

function Flower({ x, y, color, s = 1 }: { x: number; y: number; color: string; s?: number }) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {petals.map(a => (
        <ellipse key={a} cx="0" cy="-14" rx="10" ry="15" fill={color} transform={`rotate(${a})`} />
      ))}
      {petals.map(a => (
        <ellipse key={`s${a}`} cx="0" cy="-10" rx="5" ry="8" fill="#000" opacity="0.12" transform={`rotate(${a})`} />
      ))}
      <circle r="7" fill="#f2c230" />
      <circle r="7" fill="#7a4a10" opacity="0.25" />
    </g>
  );
}

// 店先の場面。りんご・バナナ・ぶどう・花・信号・風船・クレヨン
export function Scene({ lens = "normal" }: { lens?: Lens }) {
  const id = useId();
  return (
    <svg viewBox="0 0 960 540" role="img" aria-label="くだもの屋さんの店先。赤と緑のりんご、バナナ、ぶどう、花、信号、風船、クレヨン" style={{ display: "block", width: "100%", height: "100%" }} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fc6ee" />
          <stop offset="1" stopColor="#d9eefa" />
        </linearGradient>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9814c" />
          <stop offset="1" stopColor="#7d4f27" />
        </linearGradient>
        <linearGradient id={`${id}-awn`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <g filter={lensFilter(lens)}>
      <rect width="960" height="540" fill={`url(#${id}-sky)`} />
      {/* 遠くの木と芝 */}
      <ellipse cx="120" cy="300" rx="140" ry="90" fill="#4c8f3c" />
      <ellipse cx="860" cy="290" rx="160" ry="100" fill="#3f7f34" />
      <rect y="300" width="960" height="240" fill="#86b65a" />
      {/* 信号 */}
      <g transform="translate(860 110)">
        <rect x="-6" y="40" width="12" height="220" fill="#555" />
        <rect x="-26" y="-50" width="52" height="132" rx="10" fill="#2f2f2f" />
        <circle cy="-24" r="16" fill="#e2402c" />
        <circle cy="16" r="16" fill="#5b4a22" />
        <circle cy="56" r="16" fill="#1f4a2e" />
        <circle cx="-5" cy="-29" r="5" fill="#fff" opacity="0.5" />
      </g>
      {/* お店の屋根（しま） */}
      <g>
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${150 + i * 70} 40 h70 v70 q-35 26 -70 0Z`} fill={i % 2 ? "#f4efe3" : "#d8493a"} />
        ))}
        <rect x="150" y="40" width="630" height="70" fill={`url(#${id}-awn)`} />
      </g>
      {/* 台 */}
      <rect x="130" y="330" width="670" height="40" rx="6" fill={`url(#${id}-wood)`} />
      <rect x="150" y="370" width="630" height="150" fill="#8a5a2e" />
      <rect x="150" y="370" width="630" height="150" fill="#000" opacity="0.15" />
      {/* 花の鉢 */}
      <g transform="translate(220 250)">
        <path d="M-10 70 C-14 20 -30 0 -40 -30" stroke="#3d7a2a" strokeWidth="4" fill="none" />
        <path d="M0 70 C0 20 4 -10 8 -50" stroke="#3d7a2a" strokeWidth="4" fill="none" />
        <path d="M10 70 C16 30 34 10 44 -20" stroke="#3d7a2a" strokeWidth="4" fill="none" />
        <ellipse cx="-22" cy="30" rx="16" ry="6" fill="#4f9a34" transform="rotate(-30 -22 30)" />
        <ellipse cx="24" cy="30" rx="16" ry="6" fill="#4f9a34" transform="rotate(30 24 30)" />
        <Flower x={-40} y={-34} color="#e0463c" />
        <Flower x={8} y={-54} color="#ee88aa" />
        <Flower x={44} y={-24} color="#e0463c" s={0.9} />
        <path d="M-34 60 h68 l-8 46 h-52Z" fill="#c4653a" />
        <path d="M-34 60 h68 l-8 46 h-52Z" fill="#000" opacity="0.12" />
        <rect x="-38" y="56" width="76" height="12" rx="3" fill="#d27546" />
      </g>
      {/* かご */}
      <g transform="translate(470 300)">
        <ellipse cx="0" cy="34" rx="170" ry="22" fill="#000" opacity="0.2" />
        <path d="M-160 -10 h320 l-24 50 h-272Z" fill="#c99a5b" />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M${-150 + i * 40} -6 l-4 42`} stroke="#9c7136" strokeWidth="3" />
        ))}
        <path d="M-160 -10 h320 l-24 50 h-272Z" fill="#000" opacity="0.1" />
      </g>
      <AppleShape color="#cc2f2f" x={360} y={262} s={0.95} />
      <AppleShape color="#7fae2e" x={440} y={258} s={0.95} />
      <AppleShape color="#d63a2c" x={520} y={262} s={0.95} />
      <AppleShape color="#6e9a2c" x={404} y={226} s={0.85} />
      {/* バナナ */}
      <g transform="translate(620 250) rotate(-12)">
        {[0, 14, 28].map(d => (
          <path key={d} d={`M${-50 + d / 2} ${d / 3} C-20 ${40 + d / 3} 40 ${40 + d / 3} 66 ${-6 + d / 3} C40 ${22 + d / 3} -16 ${20 + d / 3} ${-50 + d / 2} ${d / 3}Z`} fill="#f2cf3d" stroke="#b58e1a" strokeWidth="2" />
        ))}
        <path d="M-50 0 l-10 -6" stroke="#5a4416" strokeWidth="6" strokeLinecap="round" />
      </g>
      {/* ぶどう */}
      <g transform="translate(560 214)">
        {[[0, 0], [16, 0], [-16, 0], [8, 14], [-8, 14], [24, 14], [-24, 14], [0, 28], [16, 28], [-16, 28], [8, 42], [-8, 42], [0, 56]].map(([gx, gy], i) => (
          <g key={i}>
            <circle cx={gx} cy={gy} r="10" fill="#6a3d8f" />
            <circle cx={gx - 3} cy={gy - 3} r="3" fill="#fff" opacity="0.4" />
          </g>
        ))}
        <path d="M0 -8 l2 -16" stroke="#5a3a1e" strokeWidth="3" />
      </g>
      {/* クレヨン */}
      <g transform="translate(320 440)">
        <rect x="-70" y="-6" width="250" height="70" rx="6" fill="#f2c230" />
        <rect x="-70" y="-6" width="250" height="70" rx="6" fill="#000" opacity="0.08" />
        {["#cc3333", "#ee7722", "#eecc33", "#33aa66", "#3377cc", "#8e44ad", "#ee88aa", "#7a4a2a"].map((c, i) => (
          <CrayonShape key={c} color={c} x={-50 + i * 30} y={-10} s={0.5} />
        ))}
      </g>
      {/* 風船 */}
      <BalloonShape color="#e0463c" x={660} y={140} s={0.8} />
      <BalloonShape color="#3377cc" x={720} y={120} s={0.85} />
      <BalloonShape color="#33aa66" x={700} y={190} s={0.7} />
      <BalloonShape color="#f2c230" x={760} y={180} s={0.75} />
      </g>
    </svg>
  );
}
