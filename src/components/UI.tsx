import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  HeartHandshake,
  ArrowLeft,
  Flame,
  Check,
  Minus,
  Plus,
  type LucideIcon,
} from "lucide-react";
import { fmt } from "../lib/core";
import { usePlanner } from "../lib/store";
export const disclaimer =
  "General information, not medical advice. If you are under 18, pregnant, have diabetes, thyroid or blood pressure issues, or struggle with food and guilt, talk to a doctor or dietitian first. Values are rounded estimates based on IFCT 2017 (ICMR-NIN) and packet labels.";
export function Head({
  icon: Icon,
  title,
  sub,
  extra,
}: {
  icon: LucideIcon;
  title: string;
  sub?: string;
  extra?: ReactNode;
}) {
  return (
    <div className="card-head">
      <span className="iconbox">
        <Icon size={21} strokeWidth={1.8} />
      </span>
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {extra && <div className="head-extra">{extra}</div>}
    </div>
  );
}
export function PageTitle({
  eyebrow,
  title,
  text,
  icon: Icon,
}: {
  eyebrow: string;
  title: string;
  text: string;
  icon: LucideIcon;
}) {
  return (
    <header className="page-title">
      <span className="eyebrow">
        <Icon size={14} />
        {eyebrow}
      </span>
      <h1>{title}</h1>
      <p>{text}</p>
    </header>
  );
}
export function Safe() {
  const { gated, go } = usePlanner();
  return (
    <section className="card safe">
      <HeartHandshake size={39} />
      <h2>
        {gated ? "Your wellbeing comes first." : "Let’s check your details."}
      </h2>
      <p>
        {gated
          ? "The book suggests talking to a doctor or dietitian first, so numbers are hidden here."
          : "Please enter a valid age and a weight between 20 and 300 kg in Your details."}
      </p>
      <button onClick={() => go(0)} className="btn secondary">
        <ArrowLeft size={16} />
        Your details
      </button>
    </section>
  );
}
export function Count({ value }: { value: number }) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [v, set] = useState(reduce ? value : 0),
    last = useRef(0);
  useEffect(() => {
    if (reduce) {
      last.current = value;
      return;
    }
    const start = performance.now(),
      from = last.current;
    let frame = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / 550);
      last.current = from + (value - from) * (1 - Math.pow(1 - p, 3));
      set(last.current);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, reduce]);
  return <span aria-label={fmt(value)}>{fmt(reduce ? value : v)}</span>;
}
export function Ring({
  value,
  label,
  progress = 0.85,
}: {
  value: number;
  label: string;
  progress?: number;
}) {
  return (
    <div className="ring" aria-label={`${fmt(value)} ${label}`}>
      <svg viewBox="0 0 180 180" aria-hidden="true">
        <circle className="ring-track" cx="90" cy="90" r="77" />
        <circle
          className="ring-fill"
          cx="90"
          cy="90"
          r="77"
          pathLength="100"
          strokeDasharray={`${Math.max(0, Math.min(1, progress)) * 100} 100`}
          transform="rotate(-90 90 90)"
        />
      </svg>
      <div className="ring-center">
        <Flame size={23} strokeWidth={1.7} />
        <strong>
          <Count value={value} />
        </strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
export function Bar({
  value,
  max,
  label,
}: {
  value: number;
  max: number;
  label: string;
}) {
  return (
    <div
      className="bar"
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={Math.max(value, max)}
    >
      <i
        style={{
          width: `${Math.min(100, Math.max(0, (value / (max || 1)) * 100))}%`,
        }}
      />
    </div>
  );
}
export function Levels() {
  const { s, set } = usePlanner();
  return (
    <div className="level-row">
      <span className="field-label">Plan level</span>
      <div className="chips">
        {[1800, 2200, 2600].map((v) => (
          <button
            key={v}
            className={"chip " + (s.level === v ? "selected" : "")}
            onClick={() => set((a) => ({ ...a, level: v }))}
            aria-pressed={s.level === v}
          >
            {s.level === v && <Check size={14} />} {fmt(v)}
          </button>
        ))}
      </div>
    </div>
  );
}
export function Stepper({
  value,
  onChange,
  step = 1,
  max = 50,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  step?: number;
  max?: number;
  label: string;
}) {
  return (
    <div className="stepper">
      <button
        aria-label={`Remove ${step} ${label}`}
        disabled={value <= 0}
        onClick={() => onChange(Math.max(0, value - step))}
      >
        <Minus size={15} />
      </button>
      <output>{value}</output>
      <button
        aria-label={`Add ${step} ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + step))}
      >
        <Plus size={15} />
      </button>
    </div>
  );
}
