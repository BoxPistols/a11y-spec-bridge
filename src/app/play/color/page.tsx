"use client";

// みえかためがね: 色の見え方のちがいを、めがねをかけかえて遊びながら知るゲーム
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LensDefs, ObjectShape, Scene, lensFilter } from "./Art";
import { ROUNDS, scoreAnswer, type Lens, type Player, type Score } from "./quiz";
import styles from "./color.module.css";

type Step = "look" | "quiz" | "fix";

function Rb({ children, rt }: { children: ReactNode; rt: string }) {
  return <ruby>{children}<rt>{rt}</rt></ruby>;
}

const LENSES: { id: Lens; name: string; hint: string }[] = [
  { id: "normal", name: "ふつう", hint: "めがねなし" },
  { id: "protan", name: "P型", hint: "あか と みどり が にる" },
  { id: "deutan", name: "D型", hint: "あか と みどり が にる" },
  { id: "tritan", name: "T型", hint: "あお と みどり が にる" },
  { id: "mono", name: "しろくろ", hint: "いろ が ない" },
  { id: "blur", name: "ぼんやり", hint: "かすんで みえる" },
];
const lensName = (l: Lens) => LENSES.find(x => x.id === l)?.name ?? "";

const TEXT = {
  back: "SpecBridge にもどる",
  title: "みえかためがね",
  steps: { look: "のぞく", quiz: "クイズ", fix: "なおす" } as Record<Step, string>,
  note: "見え方は人によってちがいます。これは計算でつくった一例です",
  stat: "日本では",
  statSource: "日本眼科医会（2013年 要望書の別添）",
  statSourceUrl: "https://www.gankaikai.or.jp/info/20131024_colorvision.pdf",
  dragHint: "ずらして くらべる",
  oneP: "ひとりで",
  twoP: "ふたりで",
  players: ["ひとりめ", "ふたりめ"],
  next: "つぎへ",
  again: "もういちど",
  toFix: "なおしてみる",
  correct: "せいかい！",
  wrong: "ざんねん",
  findPrompt: (t: string) => `ほんものの「${t}」は どれ？`,
  predictPrompt: "めがねをかけると、にて見える ペアは？",
  reveal: "めがねを はずすと…",
  revealPredict: "めがねを かけると…",
  done: "クイズ おわり",
  winner: (n: string) => `${n} の かち！`,
  draw: "ひきわけ！",
  fixTitle: "いろ だけに たよらない",
  glassesOn: "めがね",
  addShape: "かたち",
  addText: "もじ",
  addLine: "せんのもよう",
  ruleTitle: "これが WCAG 1.4.1「色の使用」",
  ruleBody: "いろ だけで つたえず、かたち・もじ・もようも そえる",
  askSpec: "SpecBridge で しらべる",
  toDark: "くらやみチャレンジ",
} as const;

// 星の数
function Stars({ n, label }: { n: number; label: string }) {
  return (
    <span className={styles.stars} aria-label={`${label} ほし ${n}こ`}>
      {Array.from({ length: Math.max(n, 0) }, (_, i) => <span key={i} aria-hidden="true">★</span>)}
      {n === 0 && <span aria-hidden="true" className={styles.starEmpty}>☆</span>}
    </span>
  );
}

// プレイヤーの印。色だけで区別しないよう、形も変える
function PlayerMark({ p }: { p: Player }) {
  return p === 0
    ? <svg viewBox="0 0 20 20" className={styles.pmark} aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#d8493a" /></svg>
    : <svg viewBox="0 0 20 20" className={styles.pmark} aria-hidden="true"><path d="M10 2 L18 17 H2Z" fill="#2f6fd6" /></svg>;
}

function LensButton({ lens, active, onClick }: { lens: (typeof LENSES)[number]; active: boolean; onClick: () => void }) {
  return (
    <button type="button" className={styles.lensBtn} aria-pressed={active} onClick={onClick}>
      <svg viewBox="0 0 96 28" className={styles.lensDots} aria-hidden="true">
        <g filter={lensFilter(lens.id)}>
          {["#cc3333", "#33aa66", "#3377cc", "#eecc33"].map((c, i) => <circle key={c} cx={14 + i * 23} cy="14" r="10" fill={c} />)}
        </g>
      </svg>
      <span className={styles.lensName}>{lens.name}</span>
      <span className={styles.lensHint}>{lens.hint}</span>
    </button>
  );
}

// ① のぞく
function LookStep({ onNext }: { onNext: () => void }) {
  const [lens, setLens] = useState<Lens>("deutan");
  const [pos, setPos] = useState(50);
  return (
    <div className={styles.split}>
      <div className={styles.stage}>
        <div className={styles.compare}>
          <Scene />
          <div className={styles.compareLens} style={{ clipPath: `inset(0 0 0 ${pos}%)` }} aria-hidden="true">
            <Scene lens={lens} />
          </div>
          <div className={styles.divider} style={{ left: `${pos}%` }} aria-hidden="true">
            <span className={styles.knob}>⇆</span>
          </div>
          <span className={`${styles.tag} ${styles.tagLeft}`}>ふつう</span>
          <span className={`${styles.tag} ${styles.tagRight}`}>{lensName(lens)}</span>
          <input
            type="range" min={0} max={100} value={pos}
            onChange={e => setPos(Number(e.target.value))}
            className={styles.rangeOverlay}
            aria-label={TEXT.dragHint}
          />
        </div>
        <p className={styles.note}>{TEXT.note}</p>
      </div>
      <aside className={styles.panel}>
        <div className={styles.lensGrid} role="group" aria-label="めがね">
          {LENSES.map(l => <LensButton key={l.id} lens={l} active={lens === l.id} onClick={() => setLens(l.id)} />)}
        </div>
        <Stat />
        <button type="button" className={styles.primary} onClick={onNext}>{TEXT.steps.quiz} ▶</button>
      </aside>
    </div>
  );
}

// 割合を人の絵で見せる
function Stat() {
  return (
    <figure className={styles.stat}>
      <figcaption className={styles.statHead}>{TEXT.stat}</figcaption>
      <div className={styles.statRow}>
        <span className={styles.statLabel}><Rb rt="おとこ">男</Rb>の<Rb rt="ひと">人</Rb></span>
        <span className={styles.people} aria-hidden="true">
          {Array.from({ length: 20 }, (_, i) => <span key={i} className={i === 0 ? styles.personOn : styles.person} />)}
        </span>
        <span className={styles.statNum}>20<Rb rt="にん">人</Rb>に1<Rb rt="にん">人</Rb></span>
      </div>
      <div className={styles.statRow}>
        <span className={styles.statLabel}><Rb rt="おんな">女</Rb>の<Rb rt="ひと">人</Rb></span>
        <span className={styles.statBar} aria-hidden="true"><span style={{ width: "0.2%" }} /></span>
        <span className={styles.statNum}>500<Rb rt="にん">人</Rb>に1<Rb rt="にん">人</Rb></span>
      </div>
      <a className={styles.source} href={TEXT.statSourceUrl} target="_blank" rel="noreferrer">出典: {TEXT.statSource}</a>
    </figure>
  );
}

// ② クイズ
function QuizStep({ onNext }: { onNext: () => void }) {
  const [two, setTwo] = useState(false);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState<Score>({ stars: [0, 0], turn: 0 });
  const [answeredBy, setAnsweredBy] = useState<Player>(0);
  const finished = index >= ROUNDS.length;
  const round = ROUNDS[Math.min(index, ROUNDS.length - 1)];
  // つぎへ を押すとボタンが消えるので、次の問題（最後は結果）の見出しへフォーカスを移す
  const headingRef = useRef<HTMLParagraphElement>(null);
  const movedRef = useRef(false);
  useEffect(() => {
    if (!movedRef.current) return;
    movedRef.current = false;
    headingRef.current?.focus();
  }, [index]);

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    setAnsweredBy(score.turn);
    setScore(s => scoreAnswer(s, i === round.answer, two));
  };
  const next = () => { movedRef.current = true; setPicked(null); setIndex(i => i + 1); };
  const restart = (twoPlayers: boolean) => {
    setTwo(twoPlayers); setIndex(0); setPicked(null); setScore({ stars: [0, 0], turn: 0 });
  };

  const revealed = picked !== null;
  const correct = revealed && picked === round.answer;
  // 答え合わせ中は答えた人、それ以外は次に答える人を強調する
  const shownTurn: Player = revealed ? answeredBy : score.turn;

  return (
    <div className={styles.split}>
      <div className={styles.stage}>
        {finished ? (
          <div className={styles.finish}>
            <p className={styles.finishTitle} ref={headingRef} tabIndex={-1}>{TEXT.done}</p>
            {two ? (
              <>
                <div className={styles.finishScores}>
                  {([0, 1] as Player[]).map(p => (
                    <div key={p} className={styles.finishScore}><PlayerMark p={p} /> {TEXT.players[p]} <Stars n={score.stars[p]} label={TEXT.players[p]} /></div>
                  ))}
                </div>
                <p className={styles.finishWin}>
                  {score.stars[0] === score.stars[1] ? TEXT.draw : TEXT.winner(TEXT.players[score.stars[0] > score.stars[1] ? 0 : 1])}
                </p>
              </>
            ) : (
              <div className={styles.finishBig}><Stars n={score.stars[0]} label="" /><span>{score.stars[0]} / {ROUNDS.length}</span></div>
            )}
            <div className={styles.row}>
              <button type="button" className={styles.secondary} onClick={() => restart(two)}>{TEXT.again}</button>
              <button type="button" className={styles.primary} onClick={onNext}>{TEXT.toFix} ▶</button>
            </div>
          </div>
        ) : (
          <div className={styles.question}>
            <div className={styles.qHead}>
              <span className={styles.qBadge}>
                <svg viewBox="0 0 40 20" aria-hidden="true" className={styles.glassesIcon}><circle cx="10" cy="10" r="8" /><circle cx="30" cy="10" r="8" /><path d="M18 10 h4" /></svg>
                {lensName(round.lens)}
              </span>
              {two && <span className={styles.qTurn}><PlayerMark p={shownTurn} />{TEXT.players[shownTurn]} の ばん</span>}
            </div>
            <p className={styles.qPrompt} ref={headingRef} tabIndex={-1}>
              {round.kind === "find" ? TEXT.findPrompt(round.target) : TEXT.predictPrompt}
            </p>
            <div className={styles.choices}>
              {round.kind === "find"
                ? round.colors.map((c, i) => (
                  <ChoiceButton key={i} i={i} picked={picked} answer={round.answer} onPick={pick} label={`${i + 1}ばん`}>
                    <svg viewBox="-70 -80 140 210" className={styles.choiceArt} aria-hidden="true">
                      <g filter={revealed ? undefined : lensFilter(round.lens)}>
                        <ObjectShape kind={round.object} color={c} y={round.object === "apple" ? 20 : 0} s={1.2} />
                      </g>
                    </svg>
                  </ChoiceButton>
                ))
                : round.pairs.map((pair, i) => (
                  <ChoiceButton key={i} i={i} picked={picked} answer={round.answer} onPick={pick} label={`${i + 1}ばん`}>
                    <svg viewBox="0 0 160 100" className={styles.choicePair} aria-hidden="true">
                      <g filter={revealed ? lensFilter(round.lens) : undefined}>
                        <circle cx="48" cy="50" r="34" fill={pair[0]} />
                        <circle cx="112" cy="50" r="34" fill={pair[1]} />
                      </g>
                    </svg>
                  </ChoiceButton>
                ))}
            </div>
            <div className={styles.qFoot} aria-live="polite">
              {revealed && (
                <>
                  <span className={correct ? styles.ok : styles.ng}>{correct ? `○ ${TEXT.correct}` : `× ${TEXT.wrong}`}</span>
                  <span className={styles.revealNote}>{round.kind === "find" ? TEXT.reveal : TEXT.revealPredict}</span>
                  <button type="button" className={styles.primary} onClick={next} autoFocus>{TEXT.next} ▶</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <aside className={styles.panel}>
        <div className={styles.mode} role="group" aria-label="あそびかた">
          <button type="button" aria-pressed={!two} onClick={() => restart(false)}>👤 {TEXT.oneP}</button>
          <button type="button" aria-pressed={two} onClick={() => restart(true)}>👥 {TEXT.twoP}</button>
        </div>
        <ol className={styles.progress} aria-label="しんちょく">
          {ROUNDS.map((r, i) => (
            <li key={i} className={i < index ? styles.progDone : i === index ? styles.progNow : styles.progTodo} aria-current={i === index ? "step" : undefined}>
              {i + 1}
            </li>
          ))}
        </ol>
        <div className={styles.board}>
          {(two ? [0, 1] as Player[] : [0 as Player]).map(p => (
            <div key={p} className={styles.boardRow} data-turn={two && !finished && shownTurn === p}>
              {two && <PlayerMark p={p} />}
              <span>{two ? TEXT.players[p] : "ほし"}</span>
              <Stars n={score.stars[p]} label={two ? TEXT.players[p] : ""} />
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

function ChoiceButton({ i, picked, answer, onPick, label, children }: { i: number; picked: number | null; answer: number; onPick: (i: number) => void; label: string; children: ReactNode }) {
  const state = picked === null ? "idle" : i === answer ? "answer" : i === picked ? "wrong" : "other";
  return (
    <button type="button" className={styles.choice} data-state={state} onClick={() => onPick(i)} aria-disabled={picked !== null} aria-label={label}>
      {children}
      {state === "answer" && <span className={styles.choiceMark} aria-hidden="true">○</span>}
      {state === "wrong" && <span className={`${styles.choiceMark} ${styles.choiceMarkNg}`} aria-hidden="true">×</span>}
    </button>
  );
}

// ③ なおす
function FixStep() {
  const [lens, setLens] = useState<Lens>("deutan");
  const [on, setOn] = useState(true);
  const [shape, setShape] = useState(false);
  const [text, setText] = useState(false);
  const [line, setLine] = useState(false);
  const f = on ? lensFilter(lens) : undefined;
  const RED = "#d7301f", GREEN = "#33a02c";
  const fixed = shape && text;

  return (
    <div className={styles.split}>
      <div className={styles.stage}>
        <div className={styles.fixCards}>
          {/* ボタン */}
          <figure className={styles.fixCard}>
            <svg viewBox="0 0 320 200" className={styles.fixArt} role="img" aria-label="すすむ と とまる の ボタン">
              <g filter={f}>
                <rect width="320" height="200" rx="16" fill="#fbf8f1" />
                {[{ x: 30, c: GREEN, label: "すすむ", icon: "M-12 -14 L14 0 L-12 14Z" }, { x: 170, c: RED, label: "とまる", icon: "M-12 -12 h24 v24 h-24Z" }].map(b => (
                  <g key={b.label} transform={`translate(${b.x} 50)`}>
                    <rect width="120" height="100" rx="20" fill={b.c} />
                    <rect width="120" height="100" rx="20" fill="url(#fixShine)" />
                    {shape && <path d={b.icon} transform={`translate(60 ${text ? 38 : 50})`} fill="#fff" />}
                    {text && <text x="60" y={shape ? 80 : 58} textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">{b.label}</text>}
                  </g>
                ))}
              </g>
              <defs>
                <linearGradient id="fixShine" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity="0.25" /><stop offset="1" stopColor="#000" stopOpacity="0.12" />
                </linearGradient>
              </defs>
            </svg>
            <figcaption>どっちが「すすむ」？</figcaption>
          </figure>
          {/* グラフ */}
          <figure className={styles.fixCard}>
            <svg viewBox="0 0 320 200" className={styles.fixArt} role="img" aria-label="りんご と なし の かず の グラフ">
              <g filter={f}>
                <rect width="320" height="200" rx="16" fill="#fbf8f1" />
                {[40, 80, 120, 160].map(y => <path key={y} d={`M24 ${y} H256`} stroke="#e3ddd0" />)}
                {[
                  { c: RED, pts: [[34, 150], [88, 120], [142, 128], [196, 80], [250, 60]], label: "りんご", mark: "circle", dash: undefined },
                  { c: GREEN, pts: [[34, 130], [88, 140], [142, 100], [196, 110], [250, 90]], label: "なし", mark: "tri", dash: "8 6" },
                ].map(s => (
                  <g key={s.label}>
                    <polyline points={s.pts.map(p => p.join(",")).join(" ")} fill="none" stroke={s.c} strokeWidth="5" strokeLinejoin="round" strokeDasharray={line ? s.dash : undefined} />
                    {shape && s.pts.map(([x, y]) => s.mark === "circle"
                      ? <circle key={x} cx={x} cy={y} r="7" fill={s.c} stroke="#fff" strokeWidth="2" />
                      : <path key={x} d={`M${x} ${y - 9} L${x + 8} ${y + 6} H${x - 8}Z`} fill={s.c} stroke="#fff" strokeWidth="2" />)}
                    {text && <text x={262} y={s.pts[4][1] + 5} fontSize="15" fontWeight="700" fill={s.c}>{s.label}</text>}
                  </g>
                ))}
              </g>
            </svg>
            <figcaption>どっちが「りんご」？</figcaption>
          </figure>
        </div>
        <div className={styles.rule} data-done={fixed}>
          <p className={styles.ruleTitle}>{fixed ? "○ " : ""}{TEXT.ruleTitle}</p>
          <p>{TEXT.ruleBody}</p>
          <div className={styles.row}>
            <Link href="/" className={styles.primaryLink}>{TEXT.askSpec} ▶</Link>
            <Link href="/experience" className={styles.secondaryLink}>{TEXT.toDark} ▶</Link>
          </div>
        </div>
      </div>
      <aside className={styles.panel}>
        <button type="button" className={styles.switch} role="switch" aria-checked={on} onClick={() => setOn(v => !v)}>
          <span className={styles.switchTrack}><span className={styles.switchThumb} /></span>
          {TEXT.glassesOn} {on ? "ON" : "OFF"}
        </button>
        <div className={styles.lensGridSmall} role="group" aria-label="めがね">
          {LENSES.filter(l => l.id !== "normal" && l.id !== "blur").map(l => <LensButton key={l.id} lens={l} active={lens === l.id} onClick={() => { setLens(l.id); setOn(true); }} />)}
        </div>
        <div className={styles.addList} role="group" aria-label="たす">
          {[
            { k: "shape", v: shape, set: setShape, label: TEXT.addShape, icon: "▲●" },
            { k: "text", v: text, set: setText, label: TEXT.addText, icon: "あ" },
            { k: "line", v: line, set: setLine, label: TEXT.addLine, icon: "┅" },
          ].map(a => (
            <button key={a.k} type="button" className={styles.addBtn} aria-pressed={a.v} onClick={() => a.set(x => !x)}>
              <span className={styles.addIcon} aria-hidden="true">{a.icon}</span>
              <span>＋ {a.label}</span>
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}

export default function ColorGamePage() {
  const [step, setStep] = useState<Step>("look");
  const order: Step[] = ["look", "quiz", "fix"];
  return (
    <main className={styles.page}>
      <LensDefs />
      <header className={styles.header}>
        <Link href="/" className={styles.back}>← {TEXT.back}</Link>
        <h1 className={styles.title}>
          <svg viewBox="0 0 64 28" aria-hidden="true" className={styles.titleIcon}>
            <circle cx="16" cy="14" r="11" fill="#cc3333" opacity="0.85" />
            <circle cx="48" cy="14" r="11" fill="#33aa66" opacity="0.85" />
            <path d="M27 14 h10" stroke="#3a342b" strokeWidth="3" />
          </svg>
          {TEXT.title}
        </h1>
        <nav className={styles.steps} aria-label="すすみかた">
          {order.map((s, i) => (
            <button key={s} type="button" className={styles.stepBtn} aria-current={step === s ? "step" : undefined} onClick={() => setStep(s)}>
              <span className={styles.stepNum}>{i + 1}</span>{TEXT.steps[s]}
            </button>
          ))}
        </nav>
      </header>
      {step === "look" && <LookStep onNext={() => setStep("quiz")} />}
      {step === "quiz" && <QuizStep onNext={() => setStep("fix")} />}
      {step === "fix" && <FixStep />}
    </main>
  );
}
