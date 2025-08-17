import React, { useMemo, useState } from "react";

// Periodic Playground — Cartoon Chemistry (Cartoon theme, mobile-first)
// Built for Ashkam: interactive simplification of NCERT Unit 3 (Classification & Periodicity)
// Single-file React component, TailwindCSS friendly. No external libs needed.

// --------------------------- Helper Data ---------------------------
const FLASHCARDS = [
  {
    front: "Modern Periodic Law",
    back:
      "Physical & chemical properties are periodic functions of atomic number (Z), not mass. Moseley > Mendeleev tweak."
  },
  {
    front: "Blocks at a glance",
    back: "s: groups 1–2, p: 13–18, d: 3–12 (transition), f: lanthanoids & actinoids (inner transition)."
  },
  {
    front: "Atomic Radius (size)",
    back: "Across a period ↓ (nuclear pull ↑); down a group ↑ (new shells + shielding)."
  },
  {
    front: "Ionization Enthalpy",
    back: "Energy to pluck an e−. Across period ↑; down group ↓. B & O show small dips (subshell + pairing)."
  },
  {
    front: "Electron Gain Enthalpy",
    back: "Tends more negative across; less negative down. Cl is most negative in its period (F is small & crowded)."
  },
  {
    front: "Electronegativity",
    back: "Pull on shared e−. Trends like IE: ↑ across, ↓ down. F is the GOAT at 4.0 (Pauling)."
  },
  {
    front: "Metals → Nonmetals",
    back: "Left to right: metallic ↓, nonmetallic ↑. Zig-zag line hosts metalloids (Si, Ge, As, Sb, Te)."
  },
  {
    front: "Valence/Oxidation State",
    back: "Main-group: often equals group electrons or 8 − (group electrons). Transition metals: variable OS."
  }
];

const QUIZ = [
  {
    q: "Which single factor best explains periodic trends?",
    options: [
      "Number of neutrons",
      "Electronic configuration (Z & shells)",
      "Crystal lattice type",
      "Atomic mass only"
    ],
    a: 1,
    explain:
      "Periodic law rides on atomic number & how electrons fill shells/subshells. Mass alone fails (I/Te anomaly)."
  },
  {
    q: "Across a period, atomic radius generally…",
    options: ["increases", "decreases", "stays same", "zig-zags wildly with no pattern"],
    a: 1,
    explain: "Effective nuclear charge grows while valence shell is the same → electrons pulled in tighter."
  },
  {
    q: "Which block do transition elements belong to?",
    options: ["s-block", "p-block", "d-block", "f-block"],
    a: 2,
    explain: "Groups 3–12 are the d-block; Pd exception note (filled d)."
  },
  {
    q: "Who provided evidence that Z (not mass) orders the table?",
    options: ["Newlands", "Moseley", "Seaborg", "Dalton"],
    a: 1,
    explain: "Moseley’s X‑ray studies showed linear relation with Z."
  },
  {
    q: "Down a group, ionization enthalpy typically…",
    options: ["increases", "decreases", "random", "becomes zero"],
    a: 1,
    explain: "Bigger atoms + shielding = easier to remove e−."
  }
];

// A tiny, friendly element set for the games / grid (cartoon mini-table)
const ELEMENTS = [
  // Z, Symbol, Name, Period, Group, Block
  [1, "H", "Hydrogen", 1, 1, "s"],
  [2, "He", "Helium", 1, 18, "p"],
  [3, "Li", "Lithium", 2, 1, "s"],
  [4, "Be", "Beryllium", 2, 2, "s"],
  [5, "B", "Boron", 2, 13, "p"],
  [6, "C", "Carbon", 2, 14, "p"],
  [7, "N", "Nitrogen", 2, 15, "p"],
  [8, "O", "Oxygen", 2, 16, "p"],
  [9, "F", "Fluorine", 2, 17, "p"],
  [10, "Ne", "Neon", 2, 18, "p"],
  [11, "Na", "Sodium", 3, 1, "s"],
  [12, "Mg", "Magnesium", 3, 2, "s"],
  [13, "Al", "Aluminium", 3, 13, "p"],
  [14, "Si", "Silicon", 3, 14, "p"],
  [15, "P", "Phosphorus", 3, 15, "p"],
  [16, "S", "Sulfur", 3, 16, "p"],
  [17, "Cl", "Chlorine", 3, 17, "p"],
  [18, "Ar", "Argon", 3, 18, "p"],
  [19, "K", "Potassium", 4, 1, "s"],
  [20, "Ca", "Calcium", 4, 2, "s"],
  [21, "Sc", "Scandium", 4, 3, "d"],
  [22, "Ti", "Titanium", 4, 4, "d"],
  [26, "Fe", "Iron", 4, 8, "d"],
  [29, "Cu", "Copper", 4, 11, "d"],
  [30, "Zn", "Zinc", 4, 12, "d"],
  [31, "Ga", "Gallium", 4, 13, "p"],
  [32, "Ge", "Germanium", 4, 14, "p"],
  [33, "As", "Arsenic", 4, 15, "p"],
  [34, "Se", "Selenium", 4, 16, "p"],
  [35, "Br", "Bromine", 4, 17, "p"],
  [36, "Kr", "Krypton", 4, 18, "p"]
].map(([Z, sym, name, period, group, block]) => ({ Z, sym, name, period, group, block }));

const GROUPS = Array.from(new Set(ELEMENTS.map(e => e.group))).sort((a, b) => a - b);
const PERIODS = Array.from(new Set(ELEMENTS.map(e => e.period))).sort((a, b) => a - b);

// --------------------------- UI Bits ---------------------------
const TabButton = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-3 py-2 rounded-2xl text-sm md:text-base transition transform active:scale-95 border ${
      active ? "bg-pink-500 text-white border-pink-600 shadow" : "bg-white/70 backdrop-blur border-pink-200 hover:bg-pink-50"
    }`}
  >
    {children}
  </button>
);

// Tailwind doesn't support dynamic color classes out of the box, so use a mapping:
const colorMap = {
  pink: {
    bg: "bg-pink-100",
    text: "text-pink-700",
    border: "border-pink-200"
  },
  yellow: {
    bg: "bg-yellow-100",
    text: "text-yellow-800",
    border: "border-yellow-200"
  },
  green: {
    bg: "bg-green-100",
    text: "text-green-700",
    border: "border-green-200"
  },
  blue: {
    bg: "bg-blue-100",
    text: "text-blue-700",
    border: "border-blue-200"
  }
};

const Badge = ({ children, color = "pink" }) => {
  const c = colorMap[color] || colorMap.pink;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text} border ${c.border}`}>
      {children}
    </span>
  );
};

const Card = ({ title, subtitle, children, footer }) => (
  <div className="rounded-3xl bg-white/80 backdrop-blur border border-pink-200 shadow-lg p-4 md:p-6">
    {title && (
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-lg md:text-xl font-extrabold text-pink-700 flex items-center gap-2">
          <SparkleIcon /> {title}
        </h3>
        {subtitle && <div className="text-xs text-pink-500 font-medium">{subtitle}</div>}
      </div>
    )}
    <div>{children}</div>
    {footer && <div className="mt-4 pt-3 border-t border-pink-100 text-sm text-pink-700">{footer}</div>}
  </div>
);

function SparkleIcon() {
  return (
    <span className="inline-block" aria-hidden>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-pink-500">
        <path d="M12 2l2.2 4.8L19 9l-4.8 2.2L12 16l-2.2-4.8L5 9l4.8-2.2L12 2z" opacity=".6" />
        <path d="M7 16l1.1 2.4L11 20l-2.4 1.1L7 23l-1.1-2.4L3 20l2.4-1.1L7 16z" opacity=".4" />
        <circle cx="19" cy="5" r="2" />
      </svg>
    </span>
  );
}

// --------------------------- Sections ---------------------------
function Hero() {
  return (
    <div className="text-center">
      <div className="inline-block px-4 py-1 rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200 text-xs font-semibold">
        Cartoon Chemistry • NCERT Unit 3 • Periodicity
      </div>
      <h1 className="mt-3 text-3xl md:text-5xl font-black leading-tight text-pink-700">
        Periodic <span className="text-purple-600">Playground</span>
      </h1>
      <p className="mt-2 text-pink-800/80 text-sm md:text-base max-w-2xl mx-auto">
        A fun, snackable tour of the Periodic Table: blocks, trends, quizzes, and a tutor page for your next big brain boost.
      </p>
      <div className="mt-4 flex items-center justify-center gap-3 text-xs md:text-sm">
        <Badge>Made for students</Badge>
        <Badge>Teacher friendly</Badge>
        <Badge>Mobile-ready</Badge>
      </div>
    </div>
  );
}

function QuickStart() {
  return (
  <Card title="Quick Start" subtitle="Swipe-sized truths, zero fluff" footer={<span><em>Pro tip:</em> Tap any badge to memorize out loud.</span>}>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <ConceptPill title="Modern Periodic Law" note="Z is life" />
          <ConceptPill title="Blocks" note="s, p, d, f by last filled subshell" />
          <ConceptPill title="Atomic radius" note="↓ across, ↑ down" />
          <ConceptPill title="Ionization enthalpy" note="↑ across, ↓ down" />
          <ConceptPill title="Electron gain enthalpy" note="more − across; less − down" />
          <ConceptPill title="Electronegativity" note="trend mirrors IE" />
        </div>
        <div className="rounded-2xl bg-pink-50 border border-pink-200 p-3 text-sm text-pink-800">
          <p className="font-semibold">Why periodicity happens:</p>
          <p>
            Electrons fill shells/subshells in patterns. As Z changes, shielding and effective nuclear charge dance → properties
            repeat. The table groups elements with similar valence configuration so their vibes (chemistry) rhyme.
          </p>
          <ul className="mt-2 list-disc list-inside">
            <li><b>Same group</b> → similar valence e⁻ → similar chemistry.</li>
            <li><b>Across period</b> → Z↑, size↓, EN↑, IE↑ (with cute exceptions).</li>
          </ul>
        </div>
      </div>
    </Card>
  );
}

const ConceptPill = ({ title, note }) => (
  <div className="flex items-center gap-2 bg-white rounded-2xl border border-pink-200 px-3 py-2">
    <span className="text-xl">🤹‍♂️</span>
    <div>
      <div className="font-bold text-pink-700">{title}</div>
      <div className="text-xs text-pink-600">{note}</div>
    </div>
  </div>
);

function BlocksGame() {
  const [buckets, setBuckets] = useState({ s: [], p: [], d: [], f: [] });
  const [bank, setBank] = useState(() => ELEMENTS.filter(e => ["s", "p", "d"].includes(e.block)).slice(0, 15));
  const [score, setScore] = useState(0);

  const onDragStart = (e, sym) => {
    e.dataTransfer.setData("sym", sym);
  };

  const onDrop = (block, e) => {
    const sym = e.dataTransfer.getData("sym");
    const item = bank.find(x => x.sym === sym);
    if (!item) return;
    if (item.block === block) {
      setBuckets(prev => ({ ...prev, [block]: [...prev[block], item] }));
      setBank(prev => prev.filter(x => x.sym !== sym));
      setScore(s => s + 10);
    } else {
      setScore(s => Math.max(0, s - 5));
    }
  };

  const reset = () => {
    setBuckets({ s: [], p: [], d: [], f: [] });
    setBank(ELEMENTS.filter(e => ["s", "p", "d"].includes(e.block)).slice(0, 15));
    setScore(0);
  };

  return (
    <Card
      title="Blocks Sorter"
      subtitle="Drag elements into the correct block (s/p/d)."
      footer={<div className="flex items-center justify-between"><span>Right = +10, Wrong = −5</span><button className="px-3 py-1 rounded-xl bg-pink-100 text-pink-700 border border-pink-200" onClick={reset}>Reset</button></div>}
    >
      <div className="mb-3 text-sm text-pink-700"><b>Score:</b> {score}</div>
      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <h4 className="font-bold text-pink-700 mb-2">Element Bank</h4>
          <div className="grid grid-cols-6 gap-2">
            {bank.map(e => (
              <div
                key={e.sym}
                draggable
                onDragStart={ev => onDragStart(ev, e.sym)}
                className="aspect-square rounded-xl border border-pink-300 bg-white text-center flex flex-col items-center justify-center cursor-grab active:cursor-grabbing"
                title={`${e.name} (#${e.Z})`}
              >
                <div className="text-[10px] text-pink-500">{e.Z}</div>
                <div className="text-lg font-black text-pink-700">{e.sym}</div>
              </div>
            ))}
          </div>
        </div>
        {["s", "p", "d"].map(block => (
          <div key={block}>
            <h4 className="font-bold text-pink-700 mb-2">Drop to {block}-block</h4>
            <div
              onDragOver={e => e.preventDefault()}
              onDrop={e => onDrop(block, e)}
              className="min-h-[140px] rounded-2xl border-2 border-dashed border-pink-300 bg-pink-50 p-2 grid grid-cols-6 gap-2"
            >
              {buckets[block].map(e => (
                <div key={e.sym} className="aspect-square rounded-xl border border-pink-300 bg-white text-center flex flex-col items-center justify-center">
                  <div className="text-[10px] text-pink-500">{e.Z}</div>
                  <div className="text-lg font-black text-pink-700">{e.sym}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function TrendsLab() {
  const [pos, setPos] = useState(4); // 1..7 across a period
  const propsAcross = useMemo(() => {
    // simple cartoon model: as pos increases (across period), size goes down, IE & EN go up
    const size = 100 - pos * 8; // arbitrary units
    const ie = 40 + pos * 8;
    const en = 35 + pos * 9;
    return { size, ie, en };
  }, [pos]);

  return (
    <Card title="Trends Playground" subtitle="Slide across a period and watch properties morph">
      <div className="flex flex-col md:flex-row gap-4 items-stretch">
        <div className="md:w-1/3">
          <label className="text-sm font-semibold text-pink-700">Across a period →</label>
          <input
            type="range"
            min={1}
            max={7}
            value={pos}
            onChange={e => setPos(parseInt(e.target.value))}
            className="w-full accent-pink-500"
          />
          <div className="flex justify-between text-[11px] text-pink-600">
            <span>Left (Group 1)</span>
            <span>Right (Group 17–18)</span>
          </div>
          <ul className="mt-3 text-sm text-pink-800 list-disc list-inside">
            <li>Atomic radius ↓</li>
            <li>Ionization enthalpy ↑</li>
            <li>Electronegativity ↑</li>
          </ul>
        </div>
        <div className="md:w-2/3 grid grid-cols-3 gap-4 items-end">
          <Bar label="Atomic Radius" value={propsAcross.size} note="smaller →" />
          <Bar label="Ionization E." value={propsAcross.ie} />
          <Bar label="Electronegativity" value={propsAcross.en} />
        </div>
      </div>
    </Card>
  );
}

const Bar = ({ label, value, note }) => (
  <div className="bg-pink-50 border border-pink-200 rounded-2xl p-3 flex flex-col justify-end">
    <div className="h-36 flex items-end">
      <div className="w-full bg-gradient-to-t from-pink-400 to-pink-200 rounded-xl" style={{ height: `${value}%`, minHeight: 8 }} />
    </div>
    <div className="mt-2 text-center text-sm font-semibold text-pink-700">{label}</div>
    {note && <div className="text-center text-[10px] text-pink-600">{note}</div>}
  </div>
);

function MiniTable() {
  const [filter, setFilter] = useState({ group: "all", period: "all", block: "all" });
  const filtered = ELEMENTS.filter(e =>
    (filter.group === "all" || e.group === Number(filter.group)) &&
    (filter.period === "all" || e.period === Number(filter.period)) &&
    (filter.block === "all" || e.block === filter.block)
  );

  return (
    <Card title="Mini Periodic Grid" subtitle="Tap to explore; filter by group/period/block">
      <div className="flex flex-wrap gap-2 mb-3 text-xs">
        <select value={filter.group} onChange={e => setFilter(f => ({ ...f, group: e.target.value }))} className="px-2 py-1 rounded-xl border border-pink-200">
          <option value="all">Any group</option>
          {GROUPS.map(g => (
            <option key={g} value={g}>Group {g}</option>
          ))}
        </select>
        <select value={filter.period} onChange={e => setFilter(f => ({ ...f, period: e.target.value }))} className="px-2 py-1 rounded-xl border border-pink-200">
          <option value="all">Any period</option>
          {PERIODS.map(p => (
            <option key={p} value={p}>Period {p}</option>
          ))}
        </select>
        <select value={filter.block} onChange={e => setFilter(f => ({ ...f, block: e.target.value }))} className="px-2 py-1 rounded-xl border border-pink-200">
          <option value="all">Any block</option>
          <option value="s">s-block</option>
          <option value="p">p-block</option>
          <option value="d">d-block</option>
          <option value="f">f-block</option>
        </select>
      </div>
      <div className="grid grid-cols-8 sm:grid-cols-10 md:grid-cols-12 gap-2">
        {filtered.map(e => (
          <ElementTile key={e.sym} e={e} />
        ))}
      </div>
    </Card>
  );
}

const ElementTile = ({ e }) => (
  <div className="relative group aspect-square rounded-xl border border-pink-300 bg-white p-1 overflow-hidden">
    <div className="text-[10px] text-pink-400">{e.Z}</div>
    <div className="text-lg font-black text-pink-700 leading-none">{e.sym}</div>
    <div className="absolute bottom-1 right-1 text-[10px] text-pink-500 uppercase">{e.block}</div>
    <div className="absolute inset-0 bg-pink-600/0 group-hover:bg-pink-600/10 transition" />
    <div className="absolute -left-6 -top-6 w-12 h-12 rounded-full bg-pink-100 group-hover:scale-125 transition" />
  </div>
);

function Flashcards() {
  const [i, setI] = useState(0);
  const flip = () => setI((i + 1) % FLASHCARDS.length);
  return (
    <Card title="Flashcards" subtitle="Tap to flip, swipe through">
      <div className="flex items-center justify-center">
        <button onClick={() => setI((i - 1 + FLASHCARDS.length) % FLASHCARDS.length)} className="px-3 py-2 rounded-xl border border-pink-200 mr-2">Prev</button>
        <div onClick={flip} className="cursor-pointer w-full max-w-md min-h-[120px] rounded-2xl border-2 border-dashed border-pink-300 bg-pink-50 flex items-center justify-center text-center p-4">
          <div>
            <div className="text-xs text-pink-500">Card {i + 1}/{FLASHCARDS.length}</div>
            <div className="text-pink-800 font-bold text-lg">{FLASHCARDS[i].front}</div>
            <div className="mt-1 text-pink-700 text-sm">Tap to reveal</div>
          </div>
        </div>
        <button onClick={() => setI((i + 1) % FLASHCARDS.length)} className="px-3 py-2 rounded-xl border border-pink-200 ml-2">Next</button>
      </div>
      <div className="mt-3 text-sm bg-white rounded-xl border border-pink-200 p-3 text-pink-700">
        {FLASHCARDS[i].back}
      </div>
    </Card>
  );
}

function Quizzer() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);

  const q = QUIZ[idx];
  const choose = (i) => {
    setSelected(i);
    if (i === q.a) setScore(s => s + 1);
  };

  const next = () => {
    setSelected(null);
    setIdx(i => (i + 1) % QUIZ.length);
  };

  return (
    <Card title="Quiz Arena" subtitle={`Question ${idx + 1} of ${QUIZ.length}`} footer={<b>Score: {score}</b>}>
      <div className="text-pink-800 font-semibold mb-2">{q.q}</div>
      <div className="grid sm:grid-cols-2 gap-2">
        {q.options.map((opt, i) => {
          const isChosen = selected === i;
          const isCorrect = selected !== null && i === q.a;
          const cls = isCorrect
            ? "bg-green-100 border-green-300 text-green-800"
            : isChosen
            ? "bg-red-100 border-red-300 text-red-800"
            : "bg-white border-pink-200 text-pink-800 hover:bg-pink-50";
          return (
            <button key={i} disabled={selected !== null} onClick={() => choose(i)} className={`text-left px-3 py-2 rounded-xl border ${cls}`}>
              {opt}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <div className="mt-3 text-sm text-pink-700 bg-white rounded-xl border border-pink-200 p-3">
          {q.explain}
          <div className="mt-2">
            <button onClick={next} className="px-3 py-1 rounded-xl bg-pink-100 text-pink-700 border border-pink-200">Next</button>
          </div>
        </div>
      )}
    </Card>
  );
}

function BuildAnElement() {
  const [Z, setZ] = useState(11);
  const element = useMemo(() => ELEMENTS.find(e => e.Z === Z), [Z]);
  return (
    <Card title="Build‑an‑Element" subtitle="Spin Z, read its vibe (group/period/block)">
      <div className="flex flex-col md:flex-row gap-4 items-stretch">
        <div className="md:w-1/3">
          <label className="text-sm font-semibold text-pink-700">Atomic number (Z)</label>
          <input type="range" min={1} max={36} value={Z} onChange={e => setZ(parseInt(e.target.value))} className="w-full accent-pink-500" />
          <div className="text-xs text-pink-600 mt-1">Tip: Noble gases sit at group 18, s-block is groups 1–2.</div>
        </div>
        <div className="md:w-2/3 grid grid-cols-2 gap-3">
          <InfoTile label="Symbol" value={element?.sym || "—"} />
          <InfoTile label="Name" value={element?.name || "—"} />
          <InfoTile label="Group" value={element?.group ?? "—"} />
          <InfoTile label="Period" value={element?.period ?? "—"} />
          <InfoTile label="Block" value={element?.block?.toUpperCase() || "—"} />
          <InfoTile label="Proton count" value={Z} />
        </div>
      </div>
    </Card>
  );
}

const InfoTile = ({ label, value }) => (
  <div className="rounded-2xl bg-pink-50 border border-pink-200 p-3">
    <div className="text-[11px] uppercase tracking-wide text-pink-600">{label}</div>
    <div className="text-pink-800 font-extrabold text-lg">{value}</div>
  </div>
);

function TutorPage() {
  return (
    <Card title="Meet Your Tutor — Ashkam" subtitle="Fun • Focus • Fundamentals">
      <div className="grid md:grid-cols-3 gap-4 items-start">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-400 to-purple-400 grid place-content-center text-white font-black text-xl shadow">A</div>
            <div>
              <div className="text-xl font-black text-pink-700">Ashkam — Online Tutor</div>
              <div className="text-sm text-pink-700/80">I teach everything with GPT + AI spice ✨</div>
            </div>
          </div>
          <div className="rounded-2xl border border-pink-200 bg-white p-3 text-sm text-pink-800">
            <p>
              Subjects: Python • MERN Stack • Math (Grades 1–8) • English Writing • Science • Chess • Rubik’s Cube • Olympiad Prep
            </p>
            <p className="mt-1">Style: Gamified lessons, cartoon themes, quizzes, and real projects. Strict on grammar, soft on humans 💖</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-2 text-sm">
            <a href="https://wa.me/8002416363" className="px-3 py-2 rounded-xl border border-green-300 bg-green-50 text-green-800 text-center">WhatsApp: 8002416363</a>
            <a href="mailto:ashkam58@gmail.com" className="px-3 py-2 rounded-xl border border-pink-300 bg-pink-50 text-pink-800 text-center">Email</a>
            <a href="https://www.linkedin.com/in/ashkam-anwar-0a5400211" className="px-3 py-2 rounded-xl border border-blue-300 bg-blue-50 text-blue-800 text-center">LinkedIn</a>
          </div>
          <div className="text-xs text-pink-600">Custom packages for schools & Olympiad batches. Trial class available.</div>
        </div>
        <div className="rounded-2xl bg-pink-50 border border-pink-200 p-3">
          <div className="font-bold text-pink-700 mb-1">What parents get</div>
          <ul className="list-disc list-inside text-sm text-pink-800 space-y-1">
            <li>Interactive notes & practice sheets</li>
            <li>Weekly progress report & feedback</li>
            <li>Project‑based learning for coding</li>
            <li>Olympiad‑style drills for math</li>
          </ul>
        </div>
      </div>
    </Card>
  );
}

// --------------------------- App Shell ---------------------------
export default function Check() {
  const [tab, setTab] = useState("home");

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-pink-50 to-purple-50 text-pink-900">
      <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-400 to-purple-400 grid place-content-center text-white font-black">PP</div>
            <div>
              <div className="font-black text-xl text-pink-700">Periodic Playground</div>
              <div className="text-xs text-pink-600">Cartoon Chemistry • by Ashkam</div>
            </div>
          </div>
          <nav className="flex flex-wrap gap-2">
            <TabButton active={tab === "home"} onClick={() => setTab("home")}>Home</TabButton>
            <TabButton active={tab === "quick"} onClick={() => setTab("quick")}>Quick Start</TabButton>
            <TabButton active={tab === "blocks"} onClick={() => setTab("blocks")}>Blocks Game</TabButton>
            <TabButton active={tab === "trends"} onClick={() => setTab("trends")}>Trends Lab</TabButton>
            <TabButton active={tab === "grid"} onClick={() => setTab("grid")}>Mini Grid</TabButton>
            <TabButton active={tab === "flash"} onClick={() => setTab("flash")}>Flashcards</TabButton>
            <TabButton active={tab === "quiz"} onClick={() => setTab("quiz")}>Quiz</TabButton>
            <TabButton active={tab === "tutor"} onClick={() => setTab("tutor")}>Tutor Page</TabButton>
          </nav>
        </header>

        <main className="space-y-6">
          {tab === "home" && (
            <>
              <Hero />
              <div className="grid md:grid-cols-2 gap-6">
                <QuickStart />
                <BuildAnElement />
              </div>
            </>
          )}
          {tab === "quick" && <QuickStart />}
          {tab === "blocks" && <BlocksGame />}
          {tab === "trends" && <TrendsLab />}
          {tab === "grid" && <MiniTable />}
          {tab === "flash" && <Flashcards />}
          {tab === "quiz" && <Quizzer />}
          {tab === "tutor" && <TutorPage />}
        </main>

        <footer className="mt-8 text-center text-[11px] text-pink-600">
          Built with ❤️ for learning. Concepts simplified from NCERT Unit 3 (Classification of Elements & Periodicity).
        </footer>
      </div>
    </div>
  );
}
