import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  Clock,
  ShieldCheck,
  DollarSign,
  Sparkles,
  Info,
  TrendingUp,
  Scissors,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

// Minimal, US-standard, Before/After view showing the Fountain effect
// Tailwind styles assumed. All currency is USD.

const toNum = (v) => {
  const n = parseFloat(String(v).replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const pct = (v) => toNum(v) / 100;
const fmt = (v) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(v) ? v : 0);

const Card = ({ title, icon: Icon, children, hint }) => (
  <div className="rounded-3xl border border-zinc-200 bg-white/80 shadow-sm p-5">
    <div className="flex items-start justify-between gap-3 mb-2">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600">
          <Icon size={18} />
        </div>
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      {hint ? <div className="text-[11px] leading-4 text-zinc-500">{hint}</div> : null}
    </div>
    {children}
  </div>
);

const KPI = ({ label, value, sub }) => (
  <div className="flex-1 rounded-2xl bg-white/70 border border-zinc-200 p-4">
    <div className="text-xs uppercase tracking-wide text-zinc-500">{label}</div>
    <div className="text-2xl font-semibold mt-1">{value}</div>
    {sub ? <div className="text-xs text-zinc-500 mt-1">{sub}</div> : null}
  </div>
);

const Pills = ({ value, options, onChange }) => (
  <div className="inline-flex rounded-full border border-zinc-200 bg-white overflow-hidden">
    {options.map((opt) => (
      <button
        key={opt.value}
        onClick={() => onChange(opt.value)}
        className={`px-3 py-1.5 text-xs font-semibold transition ${
          value === opt.value ? "bg-indigo-600 text-white" : "text-zinc-600 hover:bg-zinc-100"
        }`}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

export default function FountainEffectMini() {
  // === Shared simple inputs (US) ===
  const [openRoles, setOpenRoles] = useState(8);
  const [baseWage, setBaseWage] = useState(18); // $/hr
  const [burdenPct, setBurdenPct] = useState(25); // payroll taxes/benefits
  const loadedWage = useMemo(() => toNum(baseWage) * (1 + pct(burdenPct)), [baseWage, burdenPct]);

  // Coverage/Time-to-hire
  const [baselineTtH, setBaselineTtH] = useState(21); // days
  const fountainTtH = 7; // conservative vs 6.26 median
  const [otHrsDay, setOtHrsDay] = useState(2);
  const otMultiplier = 1.5; // FLSA time-and-a-half baseline
  const [laborHourValue, setLaborHourValue] = useState(45); // rev or margin per labor hour
  const shiftHours = 8;
  const coverageLossPct = 10; // % of shift sales/service lost when unstaffed

  const dailyVacancyPerRole = useMemo(() => {
    return otHrsDay * otMultiplier * loadedWage + laborHourValue * shiftHours * pct(coverageLossPct);
  }, [otHrsDay, loadedWage, laborHourValue]);

  const vacancyAllRoles = useMemo(() => openRoles * dailyVacancyPerRole, [openRoles, dailyVacancyPerRole]);
  const daysSaved = Math.max(0, baselineTtH - fountainTtH);
  const coverageSavings = vacancyAllRoles * daysSaved;

  // Day-1 show lift
  const [hiresPerMonth, setHiresPerMonth] = useState(120);
  const [showBase, setShowBase] = useState(65); // %
  const showWith = Math.min(100, Math.round(showBase * 1.39)); // +39% more show on Day 1
  const firstWeekHours = 32;
  const valuePerHour = 22; // use wage or margin proxy
  const addedShows = Math.round(hiresPerMonth * ((showWith - showBase) / 100));
  const addedHours = addedShows * firstWeekHours;
  const day1ValuePerMonth = addedHours * valuePerHour;

  // I-9 exposure (paperwork + optional unauthorized)
  const [i9sPerYear, setI9sPerYear] = useState(5000);
  const [paperworkBaseline, setPaperworkBaseline] = useState(5); // % error baseline (editable)
  const paperworkWith = 1; // % target with Fountain checks/automation

  // Fine level + offense level controls (kept in Advanced)
  const [fineLevel, setFineLevel] = useState("typical"); // conservative | typical | aggressive
  const [offenseLevel, setOffenseLevel] = useState("first"); // first | second | third
  const pick = (low, high, level) => (level === "conservative" ? low : level === "aggressive" ? high : (low + high) / 2);
  const PAPERWORK_RANGE = { low: 288, high: 2861 };
  const UNA_RANGE = {
    first: { low: 716, high: 5724 },
    second: { low: 5724, high: 14308 },
    third: { low: 8586, high: 28619 },
  };
  const paperworkFine = pick(PAPERWORK_RANGE.low, PAPERWORK_RANGE.high, fineLevel);
  const unauthorizedFine = pick(UNA_RANGE[offenseLevel].low, UNA_RANGE[offenseLevel].high, fineLevel);

  // Optional unauthorized exposure (off by default)
  const [unauthRate, setUnauthRate] = useState(0); // % of hires later found unauthorized (advanced)

  const i9RiskNowPaper = i9sPerYear * pct(paperworkBaseline) * paperworkFine;
  const i9RiskWithPaper = i9sPerYear * pct(paperworkWith) * paperworkFine;
  const i9RiskReducedPaper = Math.max(0, i9RiskNowPaper - i9RiskWithPaper);

  // Unauthorized exposure shown as informational only (not reduced by default)
  const i9RiskNowUna = i9sPerYear * pct(unauthRate) * unauthorizedFine;

  // Totals snapshot (annualizing day-1 value monthly → *12)
  const annualTotalSavings = coverageSavings + i9RiskReducedPaper + day1ValuePerMonth * 12;

  // Advanced disclosure
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-white text-zinc-900">
      {/* Header */}
      <header className="max-w-5xl mx-auto px-6 pt-10 pb-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-indigo-600 text-white shadow-sm">
              <Sparkles size={20} />
            </span>
            Fountain Effect — Quick Impact Snapshot
          </h1>
          <p className="mt-2 text-zinc-600 max-w-2xl">
            A minimal, CFO-friendly view of how Fountain changes outcomes: faster staffing, more Day-1 shows, and lower I-9 exposure.
          </p>
        </motion.div>
      </header>

      {/* Inputs (simple) */}
      <section className="max-w-5xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-zinc-200 p-4 bg-white/70">
            <div className="text-xs text-zinc-500 mb-1">Current openings</div>
            <input
              type="number"
              min={0}
              value={openRoles}
              onChange={(e) => setOpenRoles(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3 py-2"
            />
            <div className="mt-2 text-xs text-zinc-500">Avg base wage</div>
            <div className="flex gap-2 mt-1">
              <input
                type="number"
                min={0}
                value={baseWage}
                onChange={(e) => setBaseWage(e.target.value)}
                className="flex-1 rounded-xl border border-zinc-200 px-3 py-2"
              />
              <span className="text-xs self-center text-zinc-500">+ burden {burdenPct}%</span>
            </div>
          </div>
          <div className="rounded-2xl border border-zinc-200 p-4 bg-white/70">
            <div className="text-xs text-zinc-500 mb-1">Baseline days to hire</div>
            <input
              type="number"
              min={0}
              value={baselineTtH}
              onChange={(e) => setBaselineTtH(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3 py-2"
            />
            <div className="mt-2 text-xs text-zinc-500 flex items-center gap-1">
              <Scissors size={12} /> Fountain target: {fountainTtH} days
            </div>
            <div className="mt-3 text-xs text-zinc-500">Hires / month</div>
            <input
              type="number"
              min={0}
              value={hiresPerMonth}
              onChange={(e) => setHiresPerMonth(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3 py-2 mt-1"
            />
          </div>
          <div className="rounded-2xl border border-zinc-200 p-4 bg-white/70">
            <div className="text-xs text-zinc-500 mb-1">Day-1 show (baseline %)</div>
            <input
              type="number"
              min={0}
              max={100}
              value={showBase}
              onChange={(e) => setShowBase(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3 py-2"
            />
            <div className="mt-2 text-xs text-zinc-500">I-9s / year</div>
            <input
              type="number"
              min={0}
              value={i9sPerYear}
              onChange={(e) => setI9sPerYear(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3 py-2 mt-1"
            />
            <div className="mt-2 text-xs text-zinc-500">Paperwork error baseline % (editable)</div>
            <input
              type="number"
              min={0}
              max={100}
              value={paperworkBaseline}
              onChange={(e) => setPaperworkBaseline(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3 py-2 mt-1"
            />
          </div>
        </div>
        <div className="mt-3 text-xs text-zinc-500 flex items-start gap-2">
          <Info size={14} className="mt-0.5" />
          <p>
            US standards: overtime uses 1.5× multiplier; currency shown in USD. Fountain defaults use proven benchmarks (e.g., ~7-day
            TtH target, ~+39% Day-1 show, 90%+ Day-1 I-9 completion & automated checks). I-9 fine ranges reflect the 2025 DHS penalty
            schedule.
          </p>
        </div>

        {/* Advanced */}
        <div className="mt-3">
          <button
            onClick={() => setShowAdvanced((s) => !s)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700 hover:text-indigo-800"
          >
            {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />} {showAdvanced ? "Hide assumptions" : "Show assumptions"}
          </button>
          {showAdvanced && (
            <div className="mt-3 grid md:grid-cols-3 gap-4 text-sm">
              <div className="rounded-2xl border border-zinc-200 p-4 bg-white/60">
                <div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-2">Fine Level</div>
                <Pills
                  value={fineLevel}
                  onChange={setFineLevel}
                  options={[
                    { value: "conservative", label: "Conservative" },
                    { value: "typical", label: "Typical" },
                    { value: "aggressive", label: "Aggressive" },
                  ]}
                />
                <div className="mt-2 text-[11px] text-zinc-500">
                  Paperwork range $288–$2,861; Unauthorized varies by offense (1st: $716–$5,724; 2nd: $5,724–$14,308; 3rd+: $8,586–$28,619).
                </div>
              </div>
              <div className="rounded-2xl border border-zinc-200 p-4 bg-white/60">
                <div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-2">Offense Level (unauthorized employment)</div>
                <Pills
                  value={offenseLevel}
                  onChange={setOffenseLevel}
                  options={[
                    { value: "first", label: "1st" },
                    { value: "second", label: "2nd" },
                    { value: "third", label: "3rd+" },
                  ]}
                />
                <div className="mt-3">
                  <div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-1">Optional unauthorized rate %</div>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={unauthRate}
                    onChange={(e) => setUnauthRate(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 px-3 py-2"
                  />
                  <div className="text-[11px] text-zinc-500 mt-1">Informational only; not reduced automatically by Fountain.</div>
                </div>
              </div>
              <div className="rounded-2xl border border-zinc-200 p-4 bg-white/60">
                <div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-1">Assumptions</div>
                <ul className="text-[12px] list-disc ml-4 text-zinc-600 space-y-1">
                  <li>Loaded wage = base × (1 + {burdenPct}%).</li>
                  <li>OT multiplier 1.5× (FLSA baseline).</li>
                  <li>Day-1 show with Fountain ≈ +39% vs baseline.</li>
                  <li>I-9 paperwork reduced to ~1% with automation.</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Results: Before → Fountain → Savings */}
      <section className="max-w-5xl mx-auto px-6 mt-6 space-y-5">
        {/* Coverage */}
        <Card
          title="Faster to Staff (Coverage Cost of Delay)"
          icon={Clock}
          hint={<span>Days saved = baseline − 7. We use OT + partial sales coverage loss to estimate the daily cost of each vacancy.</span>}
        >
          <div className="grid md:grid-cols-3 gap-3">
            <KPI label="Today (vacancy cost / day)" value={fmt(vacancyAllRoles)} sub={`${openRoles} open × OT & coverage loss`} />
            <KPI label="With Fountain (days saved)" value={`−${daysSaved} days`} sub={`From ${baselineTtH} → ${fountainTtH}`} />
            <KPI label="Savings (one cycle)" value={fmt(coverageSavings)} sub={`Daily cost × days saved`} />
          </div>
        </Card>

        {/* Day-1 Show */}
        <Card
          title="More New Hires Showing Up (Day-1)"
          icon={TrendingUp}
          hint={<span>We apply a ~39% relative lift to Day-1 show with pre-Day-1 steps and reminders.</span>}
        >
          <div className="grid md:grid-cols-3 gap-3">
            <KPI label="Today (Day-1 show)" value={`${showBase}%`} sub={`${hiresPerMonth} hires / mo`} />
            <KPI label="With Fountain (Day-1 show)" value={`${showWith}%`} sub={`≈ +39% vs baseline`} />
            <KPI label="Value / month" value={fmt(day1ValuePerMonth)} sub={`${addedShows} more shows × ${firstWeekHours} hrs × $${valuePerHour}/hr`} />
          </div>
        </Card>

        {/* I-9 Risk */}
        <Card
          title="Lower I-9 Exposure (Paperwork & optional unauthorized)"
          icon={ShieldCheck}
          hint={
            <span>
              Paperwork fines use the 2025 DHS schedule; unauthorized employment fines vary by offense. We only claim savings on paperwork by default.
            </span>
          }
        >
          <div className="grid md:grid-cols-3 gap-3">
            <KPI label="Today (paperwork, annual)" value={fmt(i9RiskNowPaper)} sub={`${i9sPerYear} I-9s × ${paperworkBaseline}% × ${fineLevel} fine`} />
            <KPI label="With Fountain (paperwork)" value={fmt(i9RiskWithPaper)} sub={`${i9sPerYear} × ${paperworkWith}% × ${fineLevel} fine`} />
            <KPI label="Risk reduced (paperwork)" value={fmt(i9RiskReducedPaper)} sub={`$${Math.round(paperworkFine)} per form`} />
          </div>
          {unauthRate > 0 && (
            <div className="mt-3 grid md:grid-cols-3 gap-3 text-sm">
              <KPI
                label="Unauthorized exposure (informational)"
                value={fmt(i9RiskNowUna)}
                sub={`${unauthRate}% × ${offenseLevel} offense at ~$${Math.round(unauthorizedFine)}`}
              />
            </div>
          )}
        </Card>

        {/* Rollup */}
        <Card title="Your Annualized Impact" icon={DollarSign}>
          <div className="grid md:grid-cols-3 gap-3">
            <KPI label="Staffing speed (one cycle)" value={fmt(coverageSavings)} />
            <KPI label="Day-1 shows (×12 months)" value={fmt(day1ValuePerMonth * 12)} />
            <KPI label="I-9 paperwork risk reduced" value={fmt(i9RiskReducedPaper)} />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="text-sm text-zinc-600">Estimated annual total</div>
            <div className="text-3xl font-bold">{fmt(annualTotalSavings)}</div>
          </div>
        </Card>
      </section>

      <footer className="max-w-5xl mx-auto px-6 py-8 text-[11px] text-zinc-500">
        Benchmarks are illustrative; tune inputs to your ops. Not legal advice. "Typical" fines use midpoints of the 2025 DHS penalty ranges.
      </footer>
    </div>
  );
}
