"use client";

import { useRef, useState } from "react";
import { answerLabel, formatTime, type Question } from "@/lib/questions";
import { buzz } from "@/lib/sound";

type SliderQuestion = Extract<Question, { kind: "slider" }>;

/**
 * The slider is a band too: a black stage you drag across, filling blue
 * from the left, with your number set huge on top of it.
 */
export default function SliderStage({
  question,
  value,
  onChange,
  disabled,
}: {
  question: SliderQuestion;
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  // the "drag" hint goes away once you've moved it
  const [touched, setTouched] = useState(false);
  const last = useRef(value);
  const { min, max } = question;
  const frac = (value - min) / (max - min);

  function setFromX(clientX: number) {
    const r = ref.current!.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    const v = Math.round(min + k * (max - min));
    if (v !== last.current) {
      last.current = v;
      buzz(3);
      setTouched(true);
      onChange(v);
    }
  }

  function onKey(e: React.KeyboardEvent) {
    if (disabled) return;
    const step = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    const jump = e.key === "Home" ? min : e.key === "End" ? max : null;
    if (!step && jump === null) return;
    e.preventDefault();
    const v = jump ?? Math.min(max, Math.max(min, value + step));
    last.current = v;
    setTouched(true);
    onChange(v);
  }

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={question.prompt}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={answerLabel(question, String(value))}
      aria-disabled={disabled}
      onKeyDown={onKey}
      onPointerDown={(e) => {
        if (disabled) return;
        setDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        setFromX(e.clientX);
      }}
      onPointerMove={(e) => dragging && setFromX(e.clientX)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      className="slider-stage ms-band-in relative bleed mt-8 flex-1 min-h-[15rem] overflow-hidden bg-ink cursor-ew-resize select-none"
      style={{ animationDelay: "80ms" }}
    >
      {/* blue fill; its edge carries a short handle, set below the number so the two never collide */}
      <div
        aria-hidden
        className="absolute inset-y-0 left-0 bg-accent"
        style={{ width: `${frac * 100}%`, transition: dragging ? "none" : "width 160ms ease-out" }}
      >
        <span className="absolute right-0 top-[62%] h-16 w-[6px] -translate-y-1/2 translate-x-1/2 rounded-full bg-on-accent shadow-[0_0_0_3px_rgba(12,14,24,0.25)]" />
        {!touched && !disabled && (
          <span
            className={`absolute top-[62%] -translate-y-1/2 flex items-center gap-1.5 text-[13px] font-medium text-on-accent/85 whitespace-nowrap ${
              frac > 0.5 ? "right-5" : "left-[calc(100%+1.1rem)]"
            }`}
          >
            <svg width="22" height="10" viewBox="0 0 22 10" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 1L1 5l4 4M17 1l4 4-4 4M1 5h20" />
            </svg>
            drag
          </span>
        )}
      </div>

      <div className="gutter absolute inset-0 flex flex-col justify-between pt-6 pb-5 pointer-events-none">
        <Value question={question} value={value} />
        <div className="flex justify-between text-[13px] font-medium text-on-accent/80">
          <span>{answerLabel(question, String(min))}</span>
          <span>{answerLabel(question, String(max))}</span>
        </div>
      </div>
    </div>
  );
}

function Value({ question, value }: { question: SliderQuestion; value: number }) {
  const edge = (value === question.max && question.maxLabel) || (value === question.min && question.minLabel) || null;
  if (edge) return <span className="mega text-on-accent text-[min(7rem,26cqw)]">{edge}</span>;
  if (question.format === "time") {
    const t = formatTime(value);
    return (
      <span className="flex items-end text-on-accent">
        <span className="mega text-[min(9rem,34cqw)]">{t.time}</span>
        <span className="ml-3 mb-2 text-[1.25rem] font-semibold text-on-accent/70">{t.ampm}</span>
      </span>
    );
  }
  return (
    <span className="flex flex-col items-start text-on-accent">
      <span className="mega text-[min(9.5rem,36cqw)]">{value}</span>
      {question.unit && <span className="mt-2 text-[1.1rem] font-semibold text-on-accent/75">{question.unit}</span>}
    </span>
  );
}
