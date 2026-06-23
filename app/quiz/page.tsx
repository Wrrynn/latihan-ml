"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";

const Icon = ({ children, size = 16 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="24" height="24" fill="transparent" />
    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" fontSize={size * 0.6} fill="currentColor">
      {children}
    </text>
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

const makeRng = (seed: number) => {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
};

const ri = (rng: () => number, min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;
const pick = <T,>(rng: () => number, arr: T[]) => arr[ri(rng, 0, arr.length - 1)];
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

function genEnsemble(seed: number) {
  const rng = makeRng(seed);
  const N = pick(rng, [800, 1000, 1200, 1500, 2000]);
  const M = pick(rng, [16, 25, 36, 49, 64, 100]);
  const m = Math.sqrt(M);
  const p = ri(rng, 60, 80) / 100;
  const unique = Math.round(0.632 * N);
  const ens = p ** 3 + 3 * p ** 2 * (1 - p);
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
        sol: `Diketahui: N = ${N}, proporsi record unik ≈ 63,2%.
Langkah 1 — Tulis rumus:
  jumlah unik ≈ 0,632 × N
Langkah 2 — Substitusi:
  = 0,632 × ${N}
Langkah 3 — Hitung:
  = ${unique} data unik
Jadi tiap bootstrap sample berisi sekitar ${unique} record asli yang berbeda; sisanya duplikat.`,
      },
      {
        level: "Sedang",
        q: `(b) Pada tiap node, Random Forest hanya memilih m fitur secara acak untuk mencari best split. Hitung m bila aturannya m = √M, dengan M = ${M}.`,
        fmt: "bilangan bulat",
        ans: m,
        tol: 0.5,
        hint: "Aturan umum Random Forest: m = √M. Akar dari jumlah fitur total.",
        sol: `Diketahui: M = ${M} fitur.
Langkah 1 — Rumus jumlah fitur per node:
  m = √M
Langkah 2 — Substitusi & hitung:
  m = √${M} = ${m}
Jadi tiap node hanya mengevaluasi ${m} fitur acak. Ini men-de-correlate pohon dan mempercepat pencarian split dibanding mencari di antara ${M} fitur penuh.`,
      },
      {
        level: "Sedang",
        q: `(c) Misalkan Random Forest punya 3 pohon saling independen, masing-masing berakurasi p = ${p}. Dengan majority voting, prediksi benar bila ≥ 2 dari 3 pohon benar. Hitung akurasi ensemble. (jawab dalam desimal, mis. 0.812)`,
        fmt: "desimal antara 0–1",
        ans: r4(ens),
        tol: 0.01,
        hint: "Benar bila 2 benar ATAU 3 benar. P(benar) = P(3 benar) + P(tepat 2 benar) = p³ + 3·p²·(1−p).",
        sol: `Diketahui: 3 pohon independen, p = ${p}.
Langkah 1 — Identifikasi kejadian “benar” (≥2 dari 3):
  P(benar) = P(3 benar) + P(tepat 2 benar)
Langkah 2 — Tulis rumus binomial:
  = p³ + 3·p²·(1−p)
Langkah 3 — Substitusi:
  = (${p})³ + 3·(${p})²·(1−${p})
  = ${r4(p ** 3)} + 3·${r3(p * p)}·${r2(1 - p)}
Langkah 4 — Hitung tiap suku:
  = ${r4(p ** 3)} + ${r4(3 * p * p * (1 - p))}
Langkah 5 — Jumlahkan:
  = ${r4(ens)}  (≈ ${(r4(ens) * 100).toFixed(2)}%)
Akurasi ensemble > akurasi satu pohon karena voting model tak-berkorelasi menurunkan error.`,
      },
      {
        level: "Sulit",
        q: `(d) Berapa PENINGKATAN akurasi (dalam poin persen) majority voting 3 pohon dibanding satu pohon tunggal (p = ${p})? (jawab dalam poin persen, mis. 5.40)`,
        fmt: "poin persen",
        ans: r2(imp * 100),
        tol: 0.5,
        hint: "Peningkatan = (akurasi ensemble dari soal (c) − p), lalu ubah ke poin persen (×100).",
        sol: `Diketahui: akurasi ensemble = ${r4(ens)} (dari soal c), p = ${p}.
Langkah 1 — Selisih akurasi:
  Δ = akurasi ensemble − p
  = ${r4(ens)} − ${p}
  = ${r4(imp)}
Langkah 2 — Ubah ke poin persen (×100):
  = ${r2(imp * 100)} poin persen
Kesimpulan: hanya dengan menggabung 3 pohon, akurasi naik ${r2(imp * 100)} poin persen. Inilah alasan ensemble bekerja.`,
      },
    ],
  };
}

function genHierarchical(seed: number) {
  const rng = makeRng(seed);
  const pts: { x: number; y: number }[] = [];
  while (pts.length < 4) {
    const c = { x: ri(rng, 0, 9), y: ri(rng, 0, 9) };
    if (!pts.some((p) => p.x === c.x && p.y === c.y)) pts.push(c);
  }

  const labels = ["P1", "P2", "P3", "P4"];
  const pairs: { i: number; j: number; d: number }[] = [];
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      pairs.push({ i, j, d: dist(pts[i], pts[j]) });
    }
  }

  const closest = pairs.reduce((a, b) => (b.d < a.d ? b : a));
  const inCluster = [closest.i, closest.j];
  const rest = [0, 1, 2, 3].filter((k) => !inCluster.includes(k));
  const single = rest.map((k) => ({ k, d: Math.min(dist(pts[inCluster[0]], pts[k]), dist(pts[inCluster[1]], pts[k])) }));
  const complete = rest.map((k) => ({ k, d: Math.max(dist(pts[inCluster[0]], pts[k]), dist(pts[inCluster[1]], pts[k])) }));
  const nextSingle = single.reduce((a, b) => (b.d < a.d ? b : a));
  const nextComplete = complete.reduce((a, b) => (b.d < a.d ? b : a));
  const cName = `{${labels[inCluster[0]]}, ${labels[inCluster[1]]}}`;

  return {
    title: "Hierarchical Clustering (Agglomerative)",
    intro: `Diberikan 4 titik: ${labels.map((label, i) => `${label}(${pts[i].x}, ${pts[i].y})`).join(", ")}. Gunakan jarak Euclidean. Bulatkan ke 2 angka di belakang koma.`,
    questions: [
      {
        level: "Mudah",
        q: `(a) Hitung jarak Euclidean antara ${labels[0]}(${pts[0].x}, ${pts[0].y}) dan ${labels[1]}(${pts[1].x}, ${pts[1].y}).`,
        fmt: "desimal (2 angka)",
        ans: r2(dist(pts[0], pts[1])),
        tol: 0.03,
        hint: "Euclidean: d = √((x₁−x₂)² + (y₁−y₂)²).",
        sol: `Diketahui: ${labels[0]}(${pts[0].x}, ${pts[0].y}), ${labels[1]}(${pts[1].x}, ${pts[1].y}).
Langkah 1 — Rumus Euclidean:
  d = √((x₁−x₂)² + (y₁−y₂)²)
Langkah 2 — Substitusi:
  = √((${pts[0].x}−${pts[1].x})² + (${pts[0].y}−${pts[1].y})²)
Langkah 3 — Kuadratkan:
  = √(${(pts[0].x - pts[1].x) ** 2} + ${(pts[0].y - pts[1].y) ** 2})
Langkah 4 — Jumlah & akar:
  = √${(pts[0].x - pts[1].x) ** 2 + (pts[0].y - pts[1].y) ** 2}
  = ${r2(dist(pts[0], pts[1]))}`,
      },
      {
        level: "Sedang",
        q: `(b) Pada langkah pertama agglomerative clustering, dua titik berjarak TERKECIL digabung lebih dulu. Berapa nilai jarak pasangan terdekat tersebut (jarak merge pertama)?`,
        fmt: "desimal (2 angka)",
        ans: r2(closest.d),
        tol: 0.03,
        hint: "Hitung keenam jarak antar pasangan, lalu ambil nilai yang paling kecil.",
        sol: `Langkah 1 — Hitung semua jarak pasangan:
${pairs.map((pair) => `  d(${labels[pair.i]}, ${labels[pair.j]}) = ${r2(pair.d)}`).join("\n")}
Langkah 2 — Ambil yang TERKECIL:
  minimum = ${r2(closest.d)}  → pasangan (${labels[closest.i]}, ${labels[closest.j]})
Langkah 3 — Bentuk cluster pertama:
  ${cName} terbentuk dengan jarak gabung ${r2(closest.d)}.`,
      },
      {
        level: "Sedang",
        q: `(c) Dengan SINGLE LINK (MIN), hitung jarak dari cluster ${cName} ke titik-titik sisa, lalu tentukan jarak terkecil — yaitu jarak titik yang bergabung berikutnya.`,
        fmt: "desimal (2 angka)",
        ans: r2(nextSingle.d),
        tol: 0.03,
        hint: "Single link = jarak MINIMUM dari titik ke salah satu anggota cluster. Hitung untuk tiap titik sisa, ambil yang terkecil.",
        sol: `Single link: jarak cluster ke titik = MIN jarak titik ke tiap anggota cluster ${cName}.
Langkah 1 — Hitung tiap titik sisa:
${single.map((item) => `  ke ${labels[item.k]}: min(${r2(dist(pts[inCluster[0]], pts[item.k]))}, ${r2(dist(pts[inCluster[1]], pts[item.k]))}) = ${r2(item.d)}`).join("\n")}
Langkah 2 — Ambil yang terkecil (merge berikutnya):
  = ${r2(nextSingle.d)}  → titik ${labels[nextSingle.k]} bergabung berikutnya.`,
      },
      {
        level: "Sulit",
        q: `(d) Dengan COMPLETE LINK (MAX), hitung jarak dari cluster ${cName} ke titik-titik sisa, lalu tentukan jarak terkecil (merge berikutnya). Bandingkan dengan hasil single link.`,
        fmt: "desimal (2 angka)",
        ans: r2(nextComplete.d),
        tol: 0.03,
        hint: "Complete link = jarak MAKSIMUM dari titik ke anggota cluster. Setelah dapat jarak tiap titik, pilih yang terkecil untuk merge berikutnya.",
        sol: `Complete link: jarak cluster ke titik = MAX jarak titik ke tiap anggota cluster ${cName}.
Langkah 1 — Hitung tiap titik sisa:
${complete.map((item) => `  ke ${labels[item.k]}: max(${r2(dist(pts[inCluster[0]], pts[item.k]))}, ${r2(dist(pts[inCluster[1]], pts[item.k]))}) = ${r2(item.d)}`).join("\n")}
Langkah 2 — Ambil yang terkecil (merge berikutnya):
  = ${r2(nextComplete.d)}  → titik ${labels[nextComplete.k]} bergabung berikutnya.
Langkah 3 — Bandingkan:
  Single link → ${labels[nextSingle.k]}, Complete link → ${labels[nextComplete.k]}.
  ${nextSingle.k === nextComplete.k ? "Hasil SAMA pada data ini." : "Hasil BERBEDA — kriteria jarak cluster (MIN vs MAX) memang dapat menghasilkan urutan merge berbeda."}`,
      },
    ],
  };
}

function genEvaluation(seed: number) {
  const rng = makeRng(seed);
  const TP = ri(rng, 15, 50);
  const FN = ri(rng, 5, 25);
  const FP = ri(rng, 5, 25);
  const TN = ri(rng, 15, 50);
  const total = TP + FN + FP + TN;
  const acc = (TP + TN) / total;
  const prec = TP / (TP + FP);
  const rec = TP / (TP + FN);
  const f1 = (2 * prec * rec) / (prec + rec);

  return {
    title: "Model Selection & Evaluation",
    intro: `Sebuah classifier biner menghasilkan confusion matrix di bawah (kelas + = positif). Jawab semua metrik dalam DESIMAL (mis. 0.812).`,
    matrix: { TP, FN, FP, TN },
    questions: [
      {
        level: "Mudah",
        q: `(a) Hitung Accuracy model.`,
        fmt: "desimal antara 0–1",
        ans: r3(acc),
        tol: 0.01,
        hint: "Accuracy = (TP + TN) / total seluruh data.",
        sol: `Diketahui: TP=${TP}, FP=${FP}, FN=${FN}, TN=${TN}, total=${total}.
Langkah 1 — Rumus:
  Accuracy = (TP + TN) / (TP + FP + FN + TN)
Langkah 2 — Substitusi:
  = (${TP} + ${TN}) / ${total}
Langkah 3 — Hitung:
  = ${TP + TN} / ${total}
  = ${r3(acc)}  (≈ ${(acc * 100).toFixed(2)}%)`,
      },
      {
        level: "Sedang",
        q: `(b) Hitung Precision (fokus pada prediksi positif).`,
        fmt: "desimal antara 0–1",
        ans: r3(prec),
        tol: 0.01,
        hint: "Precision = TP / (TP + FP). Dari semua yang DIPREDIKSI positif, berapa yang benar.",
        sol: `Langkah 1 — Rumus:
  Precision = TP / (TP + FP)
Langkah 2 — Substitusi:
  = ${TP} / (${TP} + ${FP})
Langkah 3 — Hitung:
  = ${TP} / ${TP + FP}
  = ${r3(prec)}  (≈ ${(prec * 100).toFixed(2)}%)`,
      },
      {
        level: "Sedang",
        q: `(c) Hitung Recall (TPR / Sensitivity).`,
        fmt: "desimal antara 0–1",
        ans: r3(rec),
        tol: 0.01,
        hint: "Recall = TP / (TP + FN). Dari semua data yang BENAR-BENAR positif, berapa yang terdeteksi.",
        sol: `Langkah 1 — Rumus:
  Recall = TP / (TP + FN)
Langkah 2 — Substitusi:
  = ${TP} / (${TP} + ${FN})
Langkah 3 — Hitung:
  = ${TP} / ${TP + FN}
  = ${r3(rec)}  (≈ ${(rec * 100).toFixed(2)}%)`,
      },
      {
        level: "Sulit",
        q: `(d) Hitung F1-Score menggunakan Precision (b) dan Recall (c).`,
        fmt: "desimal antara 0–1",
        ans: r3(f1),
        tol: 0.01,
        hint: "F1 = 2 · (P · R) / (P + R) — rata-rata harmonik precision & recall.",
        sol: `Diketahui: P = ${r3(prec)} (soal b), R = ${r3(rec)} (soal c).
Langkah 1 — Rumus:
  F1 = 2 · (P · R) / (P + R)
Langkah 2 — Substitusi:
  = 2 · (${r3(prec)} × ${r3(rec)}) / (${r3(prec)} + ${r3(rec)})
Langkah 3 — Hitung pembilang & penyebut:
  = 2 · ${r4(prec * rec)} / ${r3(prec + rec)}
  = ${r4(2 * prec * rec)} / ${r3(prec + rec)}
Langkah 4 — Hasil:
  = ${r3(f1)}  (≈ ${(f1 * 100).toFixed(2)}%)
F1 menyeimbangkan precision & recall; berguna saat kelas tidak seimbang.`,
      },
    ],
  };
}

function genRL(seed: number) {
  const rng = makeRng(seed);
  const g = pick(rng, [0.5, 0.8, 0.9]);
  const r1 = ri(rng, 1, 10);
  const rr2 = ri(rng, 1, 10);
  const r3v = ri(rng, 1, 10);
  const G = r1 + g * rr2 + g * g * r3v;
  const rU = ri(rng, 1, 10);
  const maxQ = ri(rng, 5, 20);
  const Qold = ri(rng, 0, 10);
  const alpha = pick(rng, [0.1, 0.5]);
  const target = rU + g * maxQ;
  const Qnew = Qold + alpha * (target - Qold);
  const Qnew2 = Qnew + alpha * (target - Qnew);

  return {
    title: "Reinforcement Learning (Q-Learning)",
    intro: `Sebuah agent memakai discount factor γ = ${g}, learning rate α = ${alpha}. Ingat: Gₜ = rₜ₊₁ + γrₜ₊₂ + γ²rₜ₊₃ + … Bulatkan ke 3 angka.`,
    questions: [
      {
        level: "Mudah",
        q: `(a) Agent menerima reward berturut-turut r₁ = ${r1}, r₂ = ${rr2}, r₃ = ${r3v} pada 3 langkah ke depan. Hitung total discounted return G.`,
        fmt: "desimal (3 angka)",
        ans: r3(G),
        tol: 0.05,
        hint: "G = r₁ + γ·r₂ + γ²·r₃. Reward makin jauh makin diperkecil oleh γ.",
        sol: `Diketahui: γ = ${g}, r₁=${r1}, r₂=${rr2}, r₃=${r3v}.
Langkah 1 — Rumus return:
  G = r₁ + γ·r₂ + γ²·r₃
Langkah 2 — Substitusi:
  = ${r1} + ${g}·${rr2} + ${g}²·${r3v}
Langkah 3 — Hitung γ² & tiap suku:
  = ${r1} + ${r2(g * rr2)} + ${r2(g * g)}·${r3v}
  = ${r1} + ${r2(g * rr2)} + ${r3(g * g * r3v)}
Langkah 4 — Jumlahkan:
  = ${r3(G)}`,
      },
      {
        level: "Sedang",
        q: `(b) Dari (s, a) agent dapat reward r = ${rU}, lalu ke s′ dengan maxₐ′ Q(s′, a′) = ${maxQ}. Hitung target Bellman optimal: r + γ·maxₐ′ Q(s′, a′).`,
        fmt: "desimal (3 angka)",
        ans: r3(target),
        tol: 0.05,
        hint: "Target Bellman = r + γ · maxₐ′ Q(s′, a′).",
        sol: `Diketahui: r = ${rU}, γ = ${g}, maxₐ′ Q(s′,a′) = ${maxQ}.
Langkah 1 — Rumus target:
  target = r + γ · maxₐ′ Q(s′, a′)
Langkah 2 — Substitusi:
  = ${rU} + ${g}·${maxQ}
Langkah 3 — Hitung:
  = ${rU} + ${r2(g * maxQ)}
  = ${r3(target)}`,
      },
      {
        level: "Sedang",
        q: `(c) Nilai lama Q(s, a) = ${Qold}, α = ${alpha}. Hitung Q(s, a) baru dengan update Q-Learning: Q ← Q + α[(r + γ·maxQ′) − Q].`,
        fmt: "desimal (3 angka)",
        ans: r3(Qnew),
        tol: 0.05,
        hint: "Pakai target dari (b). Q_baru = Q_lama + α·(target − Q_lama).",
        sol: `Diketahui: Q_lama = ${Qold}, α = ${alpha}, target = ${r3(target)} (dari soal b).
Langkah 1 — Rumus update:
  Q_baru = Q_lama + α·[ target − Q_lama ]
Langkah 2 — Substitusi:
  = ${Qold} + ${alpha}·[ ${r3(target)} − ${Qold} ]
Langkah 3 — Hitung dalam kurung:
  = ${Qold} + ${alpha}·${r3(target - Qold)}
Langkah 4 — Kalikan & jumlah:
  = ${Qold} + ${r3(alpha * (target - Qold))}
  = ${r3(Qnew)}`,
      },
      {
        level: "Sulit",
        q: `(d) Lakukan SATU iterasi update lagi dengan sampel yang sama (r dan maxQ′ sama). Berapa Q(s, a) setelah 2 kali update?`,
        fmt: "desimal (3 angka)",
        ans: r3(Qnew2),
        tol: 0.05,
        hint: "Sama seperti (c) tapi Q_lama sekarang = hasil (c). Bentuk setara: Q = (1−α)·Q_lama + α·target.",
        sol: `Diketahui: Q_lama = ${r3(Qnew)} (hasil soal c), α = ${alpha}, target = ${r3(target)}.
Cek bentuk setara (running average):
  Q = (1−α)·Q_lama + α·target
  = ${r2(1 - alpha)}·${Qold} + ${alpha}·${r3(target)} = ${r3(Qnew)}  ✓ (cocok dengan soal c)

Iterasi ke-2:
Langkah 1 — Update lagi:
  Q = ${r3(Qnew)} + ${alpha}·[ ${r3(target)} − ${r3(Qnew)} ]
Langkah 2 — Hitung kurung:
  = ${r3(Qnew)} + ${alpha}·${r3(target - Qnew)}
Langkah 3 — Hasil:
  = ${r3(Qnew2)}
Nilai Q makin mendekati target ${r3(target)} setiap iterasi.`,
      },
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
  if (Number.isNaN(x)) return null;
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

  useEffect(() => {
    setInputs({});
    setResults({});
    setHints({});
    setSols({});
  }, [topic, seed]);

  const selectTopic = (nextTopic: number) => {
    setTopic(nextTopic);
  };

  const shuffleQuestions = () => {
    setSeed((currentSeed) => currentSeed + 1);
  };

  const doCheck = (i: number) => {
    const res = checkAns(inputs[i] ?? "", data.questions[i].ans, data.questions[i].tol);
    setResults((previous) => ({ ...previous, [i]: res }));
  };

  const solvedCount = Object.values(results).filter((value) => value === true).length;

  return (
    <div className="min-h-screen bg-slate-950 p-4 text-slate-200 sm:p-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/30">
              <BookOpen size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Latihan Soal Berantai — UAS Machine Learning</h1>
              <p className="text-sm text-slate-400">Kerjakan, isi jawaban, cek otomatis. Klik “Acak angka baru” untuk variasi yang terus berubah.</p>
            </div>
          </div>
          <Link href="/" className="shrink-0 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-300 transition hover:border-indigo-400 hover:text-white">
            ← Ke materi
          </Link>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TABS.map((tab, index) => (
            <button
              key={tab}
              onClick={() => selectTopic(index)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                topic === index
                  ? "border-indigo-400 bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                  : "border-slate-700 bg-slate-900 text-slate-300 hover:border-indigo-500/50 hover:bg-slate-800"
              }`}
            >
              {index + 1}. {tab}
            </button>
          ))}
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-slate-900 px-3 py-1 text-sm font-medium text-slate-400">
            Materi {topic + 1}/4 · Benar: <span className="text-emerald-400">{solvedCount}/4</span>
          </span>
          <button onClick={shuffleQuestions} className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-white">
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
                    <td className="border border-slate-700 bg-slate-900 px-4 py-2 font-bold text-white">TP = {data.matrix.TP}</td>
                    <td className="border border-slate-700 bg-slate-900 px-4 py-2 text-slate-300">FP = {data.matrix.FP}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-700 bg-slate-800 px-3 py-2 font-semibold text-rose-400">−</td>
                    <td className="border border-slate-700 bg-slate-900 px-4 py-2 text-slate-300">FN = {data.matrix.FN}</td>
                    <td className="border border-slate-700 bg-slate-900 px-4 py-2 font-bold text-white">TN = {data.matrix.TN}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-3">
          {data.questions.map((question, index) => {
            const result = results[index];
            return (
              <div key={`${question.q}-${index}`} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold text-white">{index + 1}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${levelColor[question.level]}`}>{question.level}</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-200">{question.q}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={inputs[index] ?? ""}
                    onChange={(event) => setInputs((current) => ({ ...current, [index]: event.target.value }))}
                    onKeyDown={(event) => event.key === "Enter" && doCheck(index)}
                    placeholder="jawaban kamu…"
                    className="w-40 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400"
                  />
                  <span className="text-xs text-slate-500">format: {question.fmt}</span>
                  <button onClick={() => doCheck(index)} className="ml-auto flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400">
                    <Send size={14} /> Cek
                  </button>
                </div>

                {result === true && (
                  <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                    <CheckCircle2 size={16} /> Benar! 🎉
                  </div>
                )}
                {result === false && (
                  <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-rose-400">
                    <XCircle size={16} /> Belum tepat — coba lagi, lihat hint, atau cek penyelesaian.
                  </div>
                )}
                {result === null && (
                  <div className="mt-2 text-sm text-amber-400">Masukkan angka yang valid dulu ya.</div>
                )}

                <div className="mt-3 flex items-center gap-4">
                  <button onClick={() => setHints((current) => ({ ...current, [index]: !current[index] }))} className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300">
                    <Lightbulb size={14} /> {hints[index] ? "Sembunyikan hint" : "Hint"}
                  </button>
                  <button onClick={() => setSols((current) => ({ ...current, [index]: !current[index] }))} className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                    {sols[index] ? <EyeOff size={14} /> : <Eye size={14} />} {sols[index] ? "Sembunyikan penyelesaian" : "Lihat penyelesaian"}
                  </button>
                </div>

                {hints[index] && (
                  <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
                    <span className="font-bold">Hint: </span>
                    {question.hint}
                  </div>
                )}

                {sols[index] && (
                  <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                      <CheckCircle2 size={14} /> Penyelesaian lengkap
                    </div>
                    <pre className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-slate-200">{question.sol}</pre>
                    <div className="mt-2 border-t border-emerald-500/20 pt-2 text-sm font-semibold text-emerald-300">
                      Jawaban akhir: {question.ans}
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
