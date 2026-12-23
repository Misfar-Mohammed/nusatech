"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import type { Product } from "@/types/database";
import { formatIDR } from "@/lib/format";

const QUESTIONS = [
  {
    id: "budget",
    title: "What is your budget?",
    options: [
      { value: "under4", label: "Under Rp 4.000.000", hint: "Great value for daily use" },
      { value: "mid", label: "Rp 4.000.000 – Rp 7.000.000", hint: "Balanced camera and speed" },
      { value: "flagship", label: "Above Rp 7.000.000", hint: "Flagship chip & long-term updates" },
    ],
  },
  {
    id: "priority",
    title: "What matters most to you?",
    options: [
      { value: "camera", label: "Portraits & social media", hint: "Sharp selfie & low-light camera" },
      { value: "battery", label: "All-day battery & durability", hint: "5000 mAh & water resistance" },
      { value: "ecosystem", label: "Smooth iOS & video", hint: "Consistent video & compact size" },
    ],
  },
  {
    id: "size",
    title: "What screen size do you prefer?",
    options: [
      { value: "compact", label: "Compact (around 6.1\")", hint: "Easy to use with one hand" },
      { value: "large", label: "Large (6.5\" – 6.8\")", hint: "More room for reading and video" },
    ],
  },
];

export function FinderClient({ phones }: { phones: Product[] }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const isDone = step >= QUESTIONS.length;

  const rankedPhones = useMemo(() => {
    if (!isDone) return [];
    return [...phones]
      .map((phone) => {
        let score = 0;
        if (answers.budget === "under4" && phone.price_idr < 4000000) score += 3;
        if (answers.budget === "mid" && phone.price_idr >= 4000000 && phone.price_idr <= 7000000) score += 3;
        if (answers.budget === "flagship" && phone.price_idr > 7000000) score += 3;

        if (answers.priority === "camera" && phone.slug.includes("vivo")) score += 2;
        if (answers.priority === "battery" && phone.slug.includes("samsung")) score += 2;
        if (answers.priority === "ecosystem" && phone.slug.includes("iphone")) score += 2;

        if (answers.size === "compact" && phone.slug.includes("iphone")) score += 2;
        if (answers.size === "large" && !phone.slug.includes("iphone")) score += 2;

        return { phone, score };
      })
      .sort((a, b) => b.score - a.score);
  }, [answers, isDone, phones]);

  const currentQuestion = QUESTIONS[step];

  const selectOption = (value: string) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
    setStep((s) => s + 1);
  };

  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Phone Finder</h1>
      <p className="mt-1.5 text-base text-[var(--nusa-muted)]">
        Answer 3 quick questions and we will recommend the best phones for you.
      </p>

      {!isDone ? (
        <div className="mt-8 rounded-3xl border border-[var(--nusa-border)] bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between text-sm font-semibold text-[var(--nusa-orange-dark)]">
            <span>
              Question {step + 1} of {QUESTIONS.length}
            </span>
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex min-h-[40px] items-center gap-1 text-[var(--nusa-muted)] hover:text-[var(--nusa-ink)]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>
            )}
          </div>

          <h2 className="mt-3 text-2xl font-bold text-[var(--nusa-ink)]">
            {currentQuestion.title}
          </h2>

          <div className="mt-6 space-y-3">
            {currentQuestion.options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => selectOption(opt.value)}
                className="flex min-h-[72px] w-full items-center justify-between gap-4 rounded-2xl border border-[var(--nusa-border)] bg-white p-4 text-left transition-colors hover:border-[var(--nusa-orange)] hover:bg-[var(--nusa-soft)]"
              >
                <div>
                  <div className="text-base font-bold text-[var(--nusa-ink)]">{opt.label}</div>
                  <div className="text-sm text-[var(--nusa-muted)]">{opt.hint}</div>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[var(--nusa-ink)]">Your top matches</h2>
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[var(--nusa-border)] bg-white px-4 text-sm font-semibold text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Start over
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {rankedPhones.map(({ phone }, idx) => (
              <div
                key={phone.id}
                className={`flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${
                  idx === 0
                    ? "border-[var(--nusa-orange)] bg-[var(--nusa-soft)]"
                    : "border-[var(--nusa-border)] bg-white"
                }`}
              >
                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-[#F4F5F7]">
                  <Image
                    src={phone.image_url}
                    alt={phone.name}
                    fill
                    sizes="112px"
                    className="object-contain p-2"
                  />
                </div>
                <div className="flex-1">
                  {idx === 0 && (
                    <span className="inline-block rounded-md bg-[var(--nusa-orange-dark)] px-2.5 py-0.5 text-xs font-semibold text-white">
                      Best match
                    </span>
                  )}
                  <h3 className="mt-1 text-xl font-bold text-[var(--nusa-ink)]">{phone.name}</h3>
                  <p className="mt-1 text-sm text-[var(--nusa-muted)]">{phone.short_description}</p>
                  <div className="mt-2 text-lg font-bold text-[var(--nusa-ink)]">
                    {formatIDR(phone.price_idr)}
                  </div>
                </div>
                <Link
                  href={`/products/${phone.slug}`}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[var(--nusa-orange-dark)] px-5 text-sm font-semibold text-white hover:bg-[#a64207]"
                >
                  View phone
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
