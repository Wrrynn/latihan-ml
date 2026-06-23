"use client";
import Link from "next/link";
import { useState, useMemo } from "react";

// Minimal inline icons to avoid external dependency on `lucide-react` during development.
const Icon = ({ children, size = 16 }: { children: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <rect width="24" height="24" fill="transparent" />
    <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fontSize={size * 0.6} fill="currentColor">{children}</text>
  </svg>
);
const Shuffle = (props: { size?: number }) => <Icon {...props}>⇅</Icon>;
const Eye = (props: { size?: number }) => <Icon {...props}>👁</Icon>;
const EyeOff = (props: { size?: number }) => <Icon {...props}>🚫</Icon>;
const CheckCircle2 = (props: { size?: number }) => <Icon {...props}>✓</Icon>;
const XCircle = (props: { size?: number }) => <Icon {...props}>✕</Icon>;
const Lightbulb = (props: { size?: number }) => <Icon {...props}>💡</Icon>;
const BookOpen = (props: { size?: number }) => <Icon {...props}>📘</Icon>;
const Send = (props: { size?: number }) => <Icon {...props}>➤</Icon>;

// helpers
const ri = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T,>(arr: T[]) => arr[ri(0, arr.length - 1)];
const r2 = (x: number) => Math.round(x * 100) / 100;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const r4 = (x: number) => Math.round(x * 10000) / 10000;
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);

type Question = {
  level: string;
  q: string;
  fmt: string;
  ans: number;
  tol: number;
  hint?: string;
  sol?: string;
};

type QuizData = {
  title: string;
  intro: string;
  questions: Question[];
  matrix?: { TP: number; FP: number; FN: number; TN: number };
};

// generators
function genEnsemble() {
  const N = pick([800, 1000, 1200, 1500, 2000]);
  const M = pick([16, 25, 36, 49, 64, 100]);
  const m = Math.sqrt(M);
  const p = ri(60, 80) / 100;
  const unique = Math.round(0.632 * N);
  const ens = 3 * p * p - 2 * p * p * p;
  const imp = ens - p;
  return {
    title: "Ensemble + Random Forest",
    intro: `Kamu membangun Random Forest dari dataset dengan N = ${N} sampel dan M = ${M} fitur. Akurasi tiap pohon (saling independen) adalah p = ${p}.`,
    questions: [
      {
        level: "Mudah",
        q: `(a) Sebuah bootstrap sample dibuat dengan sampling with replacement dari N = ${N} data. Kira-kira berapa banyak data UNIK (original records) yang muncul dalam satu bootstrap sample? (gunakan ≈ 63,2%)`,
        fmt: "bilangan bulat (jumlah data)",
        ans: unique,
        tol: 0.5,
        hint: "Bootstrap (sampling with replacement) menyisakan ≈ 63,2% record asli. Kalikan 0,632 × N.",
        sol: `≈ ${unique}`,
      },
      {
        level: "Sedang",
        q: `(b) Pada tiap node, Random Forest hanya memilih m fitur secara acak untuk mencari best split. Hitung m bila aturannya m = √M, dengan M = ${M}.`,
        fmt: "bilangan bulat",
        ans: m,
        tol: 0.5,
        hint: "Aturan umum Random Forest: m = √M.",
        sol: `m = ${m}`,
      },
      {
        level: "Sedang",
        q: `(c) Misalkan Random Forest punya 3 pohon saling independen, masing-masing berakurasi p = ${p}. Dengan majority voting, prediksi benar bila ≥ 2 dari 3 pohon benar. Hitung akurasi ensemble. (jawab dalam desimal, mis. 0.812)`,
        fmt: "desimal antara 0–1",
        ans: r4(ens),
        tol: 0.01,
        hint: "P(benar) = p³ + 3·p²·(1−p)",
        sol: `${r4(ens)}`,
      },
      {
        level: "Sulit",
        q: `(d) Berapa PENINGKATAN akurasi (dalam poin persen) majority voting 3 pohon dibanding satu pohon tunggal (p = ${p})?`,
        fmt: "poin persen",
        ans: r2(imp * 100),
        tol: 0.5,
        hint: "Peningkatan = (ensemble − p) × 100",
        sol: `${r2(imp * 100)} poin`,
      },
    ],
  };
}

function genHierarchical() {
  const pts: { x: number; y: number }[] = [];
  while (pts.length < 4) {
    const c = { x: ri(0, 9), y: ri(0, 9) };
    if (!pts.some((p) => p.x === c.x && p.y === c.y)) pts.push(c);
  }
  const L = ["P1", "P2", "P3", "P4"];
  const pairs: { i: number; j: number; d: number }[] = [];
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) pairs.push({ i, j, d: dist(pts[i], pts[j]) });
  const closest = pairs.reduce((a, b) => (b.d < a.d ? b : a));
  const inC = [closest.i, closest.j];
  const rest = [0, 1, 2, 3].filter((k) => !inC.includes(k));
  const single = rest.map((k) => ({ k, d: Math.min(dist(pts[inC[0]], pts[k]), dist(pts[inC[1]], pts[k])) }));
  const complete = rest.map((k) => ({ k, d: Math.max(dist(pts[inC[0]], pts[k]), dist(pts[inC[1]], pts[k])) }));
  const nextSingle = single.reduce((a, b) => (b.d < a.d ? b : a));
  const nextComplete = complete.reduce((a, b) => (b.d < a.d ? b : a));
  return {
    title: "Hierarchical Clustering (Agglomerative)",
    intro: `Diberikan 4 titik: ${L.map((l, i) => `${l}(${pts[i].x}, ${pts[i].y})`).join(", ")}. Gunakan jarak Euclidean. Bulatkan ke 2 angka di belakang koma.`,
    questions: [
      { level: "Mudah", q: `Hitung jarak Euclidean antara ${L[0]} dan ${L[1]}.`, fmt: "desimal (2 angka)", ans: r2(dist(pts[0], pts[1])), tol: 0.03 },
      { level: "Sedang", q: `Jarak merge pertama:`, fmt: "desimal (2 angka)", ans: r2(closest.d), tol: 0.03 },
      { level: "Sedang", q: `Single link next merge:`, fmt: "desimal (2 angka)", ans: r2(nextSingle.d), tol: 0.03 },
      { level: "Sulit", q: `Complete link next merge:`, fmt: "desimal (2 angka)", ans: r2(nextComplete.d), tol: 0.03 },
    ],
  };
}

function genEvaluation() {
  const TP = ri(15, 50), FN = ri(5, 25), FP = ri(5, 25), TN = ri(15, 50);
  const total = TP + FN + FP + TN;
  const acc = (TP + TN) / total;
  const prec = TP / (TP + FP);
  const rec = TP / (TP + FN);
  const f1 = (2 * prec * rec) / (prec + rec);
  return {
    title: "Model Selection & Evaluation",
    intro: `Confusion matrix: TP=${TP}, FP=${FP}, FN=${FN}, TN=${TN}`,
    matrix: { TP, FN, FP, TN },
    questions: [
      { level: "Mudah", q: `Accuracy`, fmt: "desimal", ans: r3(acc), tol: 0.01 },
      { level: "Sedang", q: `Precision`, fmt: "desimal", ans: r3(prec), tol: 0.01 },
      { level: "Sedang", q: `Recall`, fmt: "desimal", ans: r3(rec), tol: 0.01 },
      { level: "Sulit", q: `F1`, fmt: "desimal", ans: r3(f1), tol: 0.01 },
    ],
  };
}

function genRL() {
  const g = pick([0.5, 0.8, 0.9]);
  const r1 = ri(1, 10), rr2 = ri(1, 10), r3v = ri(1, 10);
  const G = r1 + g * rr2 + g * g * r3v;
  const rU = ri(1, 10), maxQ = ri(5, 20), Qold = ri(0, 10);
  const alpha = pick([0.1, 0.5]);
  const target = rU + g * maxQ;
  const Qnew = Qold + alpha * (target - Qold);
  const Qnew2 = Qnew + alpha * (target - Qnew);
  return {
    title: "Reinforcement Learning (Q-Learning)",
    intro: `γ=${g}, α=${alpha}`,
    questions: [
      { level: "Mudah", q: `G`, fmt: "desimal", ans: r3(G), tol: 0.05 },
      { level: "Sedang", q: `target`, fmt: "desimal", ans: r3(target), tol: 0.05 },
      { level: "Sedang", q: `Q new`, fmt: "desimal", ans: r3(Qnew), tol: 0.05 },
      { level: "Sulit", q: `Q after 2 updates`, fmt: "desimal", ans: r3(Qnew2), tol: 0.05 },
    ],
  };
}

const GENERATORS: Array<(_seed: number) => QuizData> = [genEnsemble, genHierarchical, genEvaluation, genRL];
const TABS = ["Ensemble + Random Forest", "Hierarchical Clustering", "Model Selection & Evaluation", "Reinforcement Learning"];
const levelColor: Record<string, string> = {
  Mudah: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Sedang: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Sulit: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

function checkAns(val: string, ans: number, tol: number) {
  const x = parseFloat(val.replace(",", "."));
  if (isNaN(x)) return null;
  return Math.abs(x - ans) <= tol;
}

export default function QuizPage() {
  const [topic, setTopic] = useState(0);
  const [seed, setSeed] = useState(0);
  const [inputs, setInputs] = useState<Record<number, string>>({});
  const [results, setResults] = useState<Record<number, boolean | null>>({});
  const [hints, setHints] = useState<Record<number, boolean>>({});
  const [sols, setSols] = useState<Record<number, boolean>>({});

  const data = useMemo(() => GENERATORS[topic](seed), [topic, seed]);

  const resetAnswers = () => {
    setInputs({});
    setResults({});
    setHints({});
    setSols({});
  };

  const selectTopic = (nextTopic: number) => {
    setTopic(nextTopic);
    resetAnswers();
  };

  const shuffleQuestions = () => {
    setSeed((currentSeed) => currentSeed + 1);
    resetAnswers();
  };

  const doCheck = (i: number) => {
    const res = checkAns(inputs[i], data.questions[i].ans, data.questions[i].tol);
    setResults((r) => ({ ...r, [i]: res }));
  };

  const solvedCount = Object.values(results).filter((v) => v === true).length;

  return (
    <div className="min-h-screen bg-slate-950 p-4 text-slate-200 sm:p-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/30">
            <BookOpen size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Latihan Soal Berantai — UAS Machine Learning</h1>
            <p className="text-sm text-slate-400">Kerjakan, isi jawaban, cek otomatis. Klik &quot;Acak angka baru&quot; untuk variasi tak terbatas.</p>
          </div>
          </div>
          <Link
            href="/"
            className="shrink-0 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-300 transition hover:border-indigo-400 hover:text-white"
          >
            ← Ke materi
          </Link>
        </div>

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {TABS.map((t, i) => (
          <button
            key={i}
            onClick={() => selectTopic(i)}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
              topic === i
                ? "border-indigo-400 bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-indigo-500/50 hover:bg-slate-800"
            }`}
          >
            {i + 1}. {t}
          </button>
        ))}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <span className="rounded-full bg-slate-900 px-3 py-1 text-sm font-medium text-slate-400">
          Materi {topic + 1}/4 · Benar: <span className="text-emerald-400">{solvedCount}/4</span>
        </span>
        <button
          onClick={shuffleQuestions}
          className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-white"
        >
          <Shuffle size={16} /> Acak angka baru
        </button>
      </div>

      <div className="mb-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
        <h2 className="mb-1 text-base font-bold text-indigo-200">{data.title}</h2>
        <p className="text-sm leading-relaxed text-indigo-100/90">{data.intro}</p>

        {data.matrix && (
          <div className="mt-3 inline-block overflow-hidden rounded-lg border border-slate-700">
            <table className="border-collapse text-center text-sm">
              <thead>
                <tr className="bg-slate-800 text-slate-300">
                  <th className="border border-slate-700 px-3 py-2 text-xs font-medium text-slate-400">pred \ actual</th>
                  <th className="border border-slate-700 px-4 py-2 font-semibold text-emerald-400">+</th>
                  <th className="border border-slate-700 px-4 py-2 font-semibold text-rose-400">−</th>
                  </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-slate-700 bg-slate-800 px-3 py-2 font-semibold text-emerald-400">+</td>
                      <td className="border border-slate-700 bg-slate-900 px-4 py-2 font-bold text-white">TP = {data.matrix?.TP}</td>
                      <td className="border border-slate-700 bg-slate-900 px-4 py-2 text-slate-300">FP = {data.matrix?.FP}</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-700 bg-slate-800 px-3 py-2 font-semibold text-rose-400">−</td>
                      <td className="border border-slate-700 bg-slate-900 px-4 py-2 text-slate-300">FN = {data.matrix?.FN}</td>
                      <td className="border border-slate-700 bg-slate-900 px-4 py-2 font-bold text-white">TN = {data.matrix?.TN}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {data.questions.map((qq, i) => {
              const res = results[i];
              return (
                <div key={i} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold text-white">{i + 1}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${levelColor[qq.level]}`}>{qq.level}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">{qq.q}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={inputs[i] ?? ""}
                      onChange={(e) => setInputs((s) => ({ ...s, [i]: e.target.value }))}
                      onKeyDown={(e) => e.key === "Enter" && doCheck(i)}
                      placeholder="jawaban kamu…"
                      className="w-40 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400"
                    />
                    <span className="text-xs text-slate-500">format: {qq.fmt}</span>
                    <button
                      onClick={() => doCheck(i)}
                      className="ml-auto flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400"
                    >
                      <Send size={14} /> Cek
                    </button>
                  </div>

                  {res === true && (
                    <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                      <CheckCircle2 size={16} /> Benar! 🎉
                    </div>
                  )}
                  {res === false && (
                    <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-rose-400">
                      <XCircle size={16} /> Belum tepat — coba lagi, lihat hint, atau cek penyelesaian.
                    </div>
                  )}
                  {res === null && (
                    <div className="mt-2 text-sm text-amber-400">Masukkan angka yang valid dulu ya.</div>
                  )}

                  <div className="mt-3 flex items-center gap-4">
                    <button
                      onClick={() => setHints((h) => ({ ...h, [i]: !h[i] }))}
                      className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300"
                    >
                      <Lightbulb size={14} /> {hints[i] ? "Sembunyikan hint" : "Hint"}
                    </button>
                    <button
                      onClick={() => setSols((s) => ({ ...s, [i]: !s[i] }))}
                      className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                    >
                      {sols[i] ? <EyeOff size={14} /> : <Eye size={14} />} {sols[i] ? "Sembunyikan penyelesaian" : "Lihat penyelesaian"}
                    </button>
                  </div>

                  {hints[i] && (
                    <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
                      <span className="font-bold">Hint: </span>{qq.hint}
                    </div>
                  )}

                  {sols[i] && (
                    <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
                      <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                        <CheckCircle2 size={14} /> Penyelesaian lengkap
                      </div>
                      <pre className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-slate-200">{qq.sol}</pre>
                      <div className="mt-2 border-t border-emerald-500/20 pt-2 text-sm font-semibold text-emerald-300">
                        Jawaban akhir: {qq.ans}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <p className="mt-6 text-center text-xs text-slate-600">Kerjakan dulu sendiri sebelum buka hint/penyelesaian. Semangat UAS! 📚</p>
          </div>
        </div>
      );
    }
