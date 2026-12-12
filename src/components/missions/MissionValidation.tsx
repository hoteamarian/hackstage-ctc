"use client";

import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { GPS_RADIUS_M, QUIZ, STAFF_CODE, type Validation } from "@/data/missions";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Correct answers needed to pass the quiz. */
const QUIZ_PASS = 2;

interface MissionValidationProps {
  validation: Validation;
  distanceM: number;
  onDone: () => void;
}

export function MissionValidation({ validation, distanceM, onDone }: MissionValidationProps) {
  const reduceMotion = useReducedMotion();
  const [digits, setDigits] = useState(["", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>(() => QUIZ.map(() => null));
  const [quizMessage, setQuizMessage] = useState<string | null>(null);

  if (validation === "qr") {
    return (
      <div className="flex flex-col gap-3">
        <div className="relative mx-auto size-[150px] overflow-hidden rounded-xl border-2 border-foreground bg-foreground/95">
          <div className="absolute inset-3 rounded-lg border-2 border-white/80" aria-hidden />
          {!reduceMotion ? (
            <motion.div
              aria-hidden
              animate={{ y: [14, 134, 14] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
              className="absolute inset-x-3 top-0 h-0.5 bg-primary"
            />
          ) : (
            <div aria-hidden className="absolute inset-x-3 top-1/2 h-0.5 bg-primary" />
          )}
        </div>
        <Button type="button" variant="default" className="w-full" onClick={onDone}>
          Scanează codul QR
        </Button>
      </div>
    );
  }

  if (validation === "staff") {
    const code = digits.join("");

    const handleDigitChange = (index: number, raw: string) => {
      const clean = raw.replace(/\D/g, "").slice(-1);
      setDigits((prev) => {
        const next = [...prev];
        next[index] = clean;
        return next;
      });
      if (clean && index < 3) {
        inputRefs.current[index + 1]?.focus();
      }
    };

    const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace" && !digits[index] && index > 0) {
        setDigits((prev) => {
          const next = [...prev];
          next[index - 1] = "";
          return next;
        });
        inputRefs.current[index - 1]?.focus();
      }
    };

    const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
      const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
      if (!pasted) return;
      e.preventDefault();
      const next = ["", "", "", ""];
      for (let i = 0; i < pasted.length; i++) {
        next[i] = pasted[i];
      }
      setDigits(next);
      const focusIdx = Math.min(3, pasted.length);
      inputRefs.current[focusIdx]?.focus();
    };

    return (
      <div className="flex flex-col gap-3">
        <p className="text-small text-muted-foreground">Introdu codul de la staff</p>
        <div className="flex justify-center gap-2">
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              autoComplete="one-time-code"
              aria-label={`Cifra ${idx + 1}`}
              value={digit}
              onChange={(e) => handleDigitChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              className="size-12 rounded-md border border-input bg-background text-center text-base font-bold text-foreground outline-none ui-focus:border-ring ui-focus:ring-2 ui-focus:ring-ring"
            />
          ))}
        </div>
        <p className="text-center text-xs text-muted-foreground">
          Cod pentru demo: {STAFF_CODE}
        </p>
        <Button
          type="button"
          variant="default"
          className="w-full"
          disabled={code !== STAFF_CODE}
          onClick={onDone}
        >
          Validează codul
        </Button>
      </div>
    );
  }

  if (validation === "gps") {
    const rounded = Math.round(distanceM);
    const inRange = rounded <= GPS_RADIUS_M;

    return (
      <div className="flex flex-col gap-2 text-center">
        <p className="text-h2 tabular-nums">{num(rounded)} m</p>
        <p className={cn("text-small font-medium", inRange ? "text-success-text" : "text-muted-foreground")}>
          {inRange ? "Ești la destinație" : `Apropie-te la cel mult ${GPS_RADIUS_M} m`}
        </p>
        <Button type="button" variant="default" className="w-full" disabled={!inRange} onClick={onDone}>
          Confirmă sosirea
        </Button>
      </div>
    );
  }

  const allAnswered = answers.every((a) => a !== null);

  const handleQuizSubmit = () => {
    if (!allAnswered) return;
    let correctCount = 0;
    for (let i = 0; i < QUIZ.length; i++) {
      if (answers[i] === QUIZ[i].correct) {
        correctCount += 1;
      }
    }
    if (correctCount >= QUIZ_PASS) {
      setQuizMessage(null);
      onDone();
    } else {
      setQuizMessage(`${correctCount} din ${QUIZ.length} corecte, ai nevoie de cel puțin ${QUIZ_PASS}.`);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {QUIZ.map((item, qIdx) => (
        <div key={item.q} className="flex flex-col gap-1.5">
          <p className="text-sm font-semibold">{item.q}</p>
          <div className="flex flex-col gap-1.5">
            {item.options.map((opt, optIdx) => {
              const selected = answers[qIdx] === optIdx;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setQuizMessage(null);
                    setAnswers((prev) => {
                      const next = [...prev];
                      next[qIdx] = optIdx;
                      return next;
                    });
                  }}
                  className={cn(
                    "flex min-h-11 w-full items-center rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors outline-none ui-focus:ring-2 ui-focus:ring-ring",
                    selected
                      ? "border-foreground bg-foreground text-background"
                      : "border-input bg-background text-foreground ui-hover:bg-muted",
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {quizMessage && <p className="text-small font-medium text-danger-text">{quizMessage}</p>}

      <Button
        type="button"
        variant="default"
        className="w-full"
        disabled={!allAnswered}
        onClick={handleQuizSubmit}
      >
        Trimite răspunsurile
      </Button>
    </div>
  );
}
