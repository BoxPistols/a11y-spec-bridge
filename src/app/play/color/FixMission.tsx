"use client";

// ③ なおす（おたすけミッション）
// D型のともだちが困っている部品を、形・文字・線の模様を足して直し、ともだちに見せて「わかった！」でクリア
import Link from "next/link";
import { useState } from "react";
import { lensFilter } from "./Art";
import { MISSIONS, NONE, canTell, friendReply, type Added, type Mission, type Tool } from "./mission";
import styles from "./color.module.css";

const RED = "#d7301f";
const GREEN = "#33a02c";

const TEXT = {
  friend: "D型の ともだち",
  mission: (i: number, n: number) => `ミッション ${i}/${n}`,
  goal: "ともだちが わかるように なおしてあげよう",
  howTitle: "やりかた",
  how: ["めがねで みる", "どうぐを たす", "ともだちに みせる"],
  tools: "どうぐ",
  show: "ともだちに みせる",
  next: "つぎの ミッション",
  peek: "ふつうの いろで みる",
  clearTitle: "ミッション クリア！",
  ruleTitle: "これが WCAG 1.4.1「色の使用」",
  ruleBody: "いろ だけで つたえず、かたち・もじ・もようも そえる",
  askSpec: "SpecBridge で しらべる",
  toDark: "くらやみチャレンジ",
  again: "もういちど",
} as const;

const TOOL_LABEL: Record<Tool, { label: string; icon: string }> = {
  shape: { label: "かたち", icon: "▲●" },
  text: { label: "もじ", icon: "あ" },
  line: { label: "せんのもよう", icon: "┅" },
};

// ともだちの顔（めがねをかけている）
function FriendFace({ happy }: { happy: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={styles.friendFace} aria-hidden="true">
      <circle cx="32" cy="34" r="26" fill="#f4c99a" />
      <path d="M8 30 C10 10 54 10 56 30 C48 20 18 20 8 30Z" fill="#4a3426" />
      <circle cx="22" cy="34" r="8" fill="#fff" fillOpacity="0.35" stroke="#2b2620" strokeWidth="2.5" />
      <circle cx="42" cy="34" r="8" fill="#fff" fillOpacity="0.35" stroke="#2b2620" strokeWidth="2.5" />
      <path d="M30 34 h4" stroke="#2b2620" strokeWidth="2.5" />
      <circle cx="22" cy="34" r="2.5" fill="#2b2620" />
      <circle cx="42" cy="34" r="2.5" fill="#2b2620" />
      {happy
        ? <path d="M23 46 Q32 55 41 46" stroke="#2b2620" strokeWidth="3" fill="none" strokeLinecap="round" />
        : <path d="M24 50 Q32 45 40 50" stroke="#2b2620" strokeWidth="3" fill="none" strokeLinecap="round" />}
    </svg>
  );
}

// ともだちが指さす印
function Pick({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="16" fill="#fff" stroke="#1f7a44" strokeWidth="4" />
      <path d="M-7 0 L-2 6 L8 -6" stroke="#1f7a44" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  );
}

function ButtonArt({ filter, added, picked }: { filter?: string; added: Added; picked: boolean }) {
  const buttons = [
    { x: 30, c: GREEN, label: "すすむ", icon: "M-12 -14 L14 0 L-12 14Z" },
    { x: 170, c: RED, label: "とまる", icon: "M-12 -12 h24 v24 h-24Z" },
  ];
  return (
    <svg viewBox="0 0 320 200" className={styles.fixArt} role="img" aria-label="すすむ と とまる の ボタン">
      <defs>
        <linearGradient id="fixShine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.25" /><stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <g filter={filter}>
        <rect width="320" height="200" rx="16" fill="#fbf8f1" />
        {buttons.map(b => (
          <g key={b.label} transform={`translate(${b.x} 50)`}>
            <rect width="120" height="100" rx="20" fill={b.c} />
            <rect width="120" height="100" rx="20" fill="url(#fixShine)" />
            {added.shape && <path d={b.icon} transform={`translate(60 ${added.text ? 38 : 50})`} fill="#fff" />}
            {added.text && <text x="60" y={added.shape ? 80 : 58} textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">{b.label}</text>}
          </g>
        ))}
      </g>
      {picked && <Pick x={150} y={50} />}
    </svg>
  );
}

function GraphArt({ filter, added, picked }: { filter?: string; added: Added; picked: boolean }) {
  const series = [
    { c: RED, pts: [[34, 150], [88, 120], [142, 128], [196, 80], [250, 60]], label: "りんご", mark: "circle", dash: undefined },
    { c: GREEN, pts: [[34, 130], [88, 140], [142, 100], [196, 110], [250, 90]], label: "なし", mark: "tri", dash: "8 6" },
  ];
  return (
    <svg viewBox="0 0 320 200" className={styles.fixArt} role="img" aria-label="りんご と なし の かず の グラフ">
      <g filter={filter}>
        <rect width="320" height="200" rx="16" fill="#fbf8f1" />
        {[50, 90, 130, 170].map(y => <path key={y} d={`M24 ${y} H256`} stroke="#e3ddd0" />)}
        {/* 凡例。最初は色だけで、足したかたち・せんのもようが凡例にも出る */}
        {series.map((s, i) => (
          <g key={`legend-${s.label}`} transform={`translate(${36 + i * 100} 22)`}>
            <path d="M0 0 H28" stroke={s.c} strokeWidth="5" strokeDasharray={added.line ? s.dash : undefined} />
            {added.shape && (s.mark === "circle"
              ? <circle cx="14" cy="0" r="6" fill={s.c} stroke="#fff" strokeWidth="2" />
              : <path d="M14 -8 L21 5 H7Z" fill={s.c} stroke="#fff" strokeWidth="2" />)}
            <text x="36" y="5" fontSize="14" fontWeight="700" fill="#2b2620">{s.label}</text>
          </g>
        ))}
        {series.map(s => (
          <g key={s.label}>
            <polyline points={s.pts.map(p => p.join(",")).join(" ")} fill="none" stroke={s.c} strokeWidth="5" strokeLinejoin="round" strokeDasharray={added.line ? s.dash : undefined} />
            {added.shape && s.pts.map(([x, y]) => s.mark === "circle"
              ? <circle key={x} cx={x} cy={y} r="7" fill={s.c} stroke="#fff" strokeWidth="2" />
              : <path key={x} d={`M${x} ${y - 9} L${x + 8} ${y + 6} H${x - 8}Z`} fill={s.c} stroke="#fff" strokeWidth="2" />)}
            {added.text && <text x={262} y={s.pts[4][1] + 5} fontSize="15" fontWeight="700" fill={s.c}>{s.label}</text>}
          </g>
        ))}
      </g>
      {picked && <Pick x={250} y={34} />}
    </svg>
  );
}

function MissionArt({ mission, ...p }: { mission: Mission; filter?: string; added: Added; picked: boolean }) {
  return mission.id === "button" ? <ButtonArt {...p} /> : <GraphArt {...p} />;
}

export function FixMission() {
  const [index, setIndex] = useState(0);
  const [added, setAdded] = useState<Added>(NONE);
  const [shown, setShown] = useState(false);
  const [peek, setPeek] = useState(false);
  const allClear = index >= MISSIONS.length;
  const mission = MISSIONS[Math.min(index, MISSIONS.length - 1)];
  const reply = friendReply(mission, added, shown);
  const cleared = shown && canTell(mission, added);
  // いま何をすればよいか（① みる は画面を開いた時点で済み → ② たす → ③ みせる、クリアで全部済み）
  const phase = cleared ? 4 : mission.tools.some(t => added[t]) ? 3 : 2;

  const toggle = (t: Tool) => { setAdded(a => ({ ...a, [t]: !a[t] })); setShown(false); };
  const next = () => { setIndex(i => i + 1); setAdded(NONE); setShown(false); setPeek(false); };
  const restart = () => { setIndex(0); setAdded(NONE); setShown(false); setPeek(false); };

  if (allClear) {
    return (
      <div className={styles.clear}>
        <div className={styles.clearHead}>
          <FriendFace happy />
          <p className={styles.clearTitle}>{TEXT.clearTitle}</p>
          <span className={styles.stars} aria-label={`ほし ${MISSIONS.length}こ`}>{"★".repeat(MISSIONS.length)}</span>
        </div>
        <div className={styles.clearCards}>
          {MISSIONS.map(m => (
            <figure key={m.id} className={styles.fixCard}>
              <MissionArt mission={m} filter={lensFilter("deutan")} added={{ shape: true, text: true, line: true }} picked />
            </figure>
          ))}
        </div>
        <div className={styles.rule} data-done="true">
          <p className={styles.ruleTitle}>{TEXT.ruleTitle}</p>
          <p>{TEXT.ruleBody}</p>
          <div className={styles.row}>
            <Link href="/" className={styles.primaryLink}>{TEXT.askSpec} ▶</Link>
            <Link href="/experience" className={styles.secondaryLink}>{TEXT.toDark} ▶</Link>
            <button type="button" className={styles.secondary} onClick={restart}>{TEXT.again}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.split}>
      <div className={styles.stage}>
        <div className={styles.missionHead}>
          <span className={styles.qBadge}>{TEXT.mission(index + 1, MISSIONS.length)}</span>
          <p className={styles.missionTitle}>{mission.title}</p>
          <p className={styles.missionGoal}>{TEXT.goal}</p>
        </div>
        <div className={styles.friendRow}>
          <div className={styles.friend}>
            <FriendFace happy={reply.ok} />
            <span className={styles.friendName}>{TEXT.friend}</span>
          </div>
          <div className={styles.bubble} data-ok={reply.ok} aria-live="polite">
            <span className={styles.bubbleAsk}>{mission.ask}</span>
            <span>{reply.text}</span>
          </div>
        </div>
        <figure className={styles.fixCardMain}>
          <MissionArt mission={mission} filter={peek ? undefined : lensFilter("deutan")} added={added} picked={cleared} />
          <figcaption className={styles.fixCaption}>{peek ? "ふつうの いろ" : "ともだちには こう みえる（D型）"}</figcaption>
        </figure>
      </div>
      <aside className={styles.panel}>
        <ol className={styles.how} aria-label={TEXT.howTitle}>
          {TEXT.how.map((h, i) => (
            <li key={h} data-state={i + 1 < phase ? "done" : i + 1 === phase ? "now" : "todo"}>
              <span className={styles.howNum}>{i + 1 < phase ? "✓" : i + 1}</span>{h}
            </li>
          ))}
        </ol>
        <div className={styles.addList} role="group" aria-label={TEXT.tools}>
          {mission.tools.map(t => (
            <button key={t} type="button" className={styles.addBtn} aria-pressed={added[t]} onClick={() => toggle(t)}>
              <span className={styles.addIcon} aria-hidden="true">{TOOL_LABEL[t].icon}</span>
              <span>＋ {TOOL_LABEL[t].label}</span>
            </button>
          ))}
        </div>
        {cleared ? (
          <button type="button" className={styles.primary} onClick={next} autoFocus>
            {index + 1 < MISSIONS.length ? `${TEXT.next} ▶` : `${TEXT.clearTitle.replace("！", "")} ▶`}
          </button>
        ) : (
          <button type="button" className={styles.primary} onClick={() => setShown(true)}>👀 {TEXT.show}</button>
        )}
        <button type="button" className={styles.switch} role="switch" aria-checked={peek} onClick={() => setPeek(v => !v)}>
          <span className={styles.switchTrack}><span className={styles.switchThumb} /></span>
          {TEXT.peek}
        </button>
      </aside>
    </div>
  );
}
