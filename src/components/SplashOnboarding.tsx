"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Smartphone, ShieldCheck, Truck, ArrowRight } from "lucide-react";

const SLIDES = [
  {
    title: "Phones & gear built for Indonesia",
    body: "Browse Samsung, vivo, Apple, and NusaTech audio with clear Rupiah pricing and real stock counts.",
    icon: Smartphone,
  },
  {
    title: "Compare specs & find your match",
    body: "Not sure which phone fits your budget? Answer four quick questions in Phone Finder.",
    icon: ShieldCheck,
  },
  {
    title: "Track every step live",
    body: "Pay by cash on delivery or bank transfer, and watch your order status update in real time.",
    icon: Truck,
  },
];

export function SplashOnboarding() {
  const [phase, setPhase] = useState<"hidden" | "splash" | "onboarding">("hidden");
  const [step, setStep] = useState(0);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const seen = localStorage.getItem("nusatech_onboarding_done");
    if (!seen) {
      setPhase("splash");
      const timer = setTimeout(() => {
        setPhase((prev) => (prev === "splash" ? "onboarding" : prev));
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const finish = () => {
    localStorage.setItem("nusatech_onboarding_done", "1");
    setPhase("hidden");
  };

  const handleNext = () => {
    if (step < SLIDES.length - 1) {
      setStep((s) => s + 1);
    } else {
      finish();
    }
  };

  return (
    <AnimatePresence>
      {phase === "splash" && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--nusa-orange)] px-6 text-white"
          role="dialog"
          aria-label="NusaTech loading"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex flex-col items-center text-center"
          >
            <div className="rounded-2xl bg-white p-4 shadow-md">
              <Image
                src="/nusatech-orange-icon.png"
                alt="NusaTech Icon"
                width={64}
                height={64}
                priority
              />
            </div>
            <h1 className="mt-5 text-3xl font-bold text-white">NusaTech</h1>
            <p className="mt-1.5 text-base text-white/95">
              Phones &amp; accessories for Indonesia
            </p>
            <button
              type="button"
              onClick={() => setPhase("onboarding")}
              className="mt-8 min-h-[48px] rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[var(--nusa-orange-dark)]"
            >
              Get Started
            </button>
          </motion.div>
        </motion.div>
      )}

      {phase === "onboarding" && (
        <motion.div
          key="onboarding"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to NusaTech"
        >
          <div className="flex w-full max-w-md flex-col rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <Image
                src="/nusatech-orange-transparent.svg"
                alt="NusaTech"
                width={116}
                height={30}
              />
              <button
                type="button"
                onClick={finish}
                className="min-h-[48px] min-w-[48px] rounded-lg px-3 text-sm font-semibold text-[var(--nusa-muted)] hover:bg-[var(--nusa-soft)] hover:text-[var(--nusa-ink)]"
              >
                Skip
              </button>
            </div>

            <div className="my-8 flex flex-col items-start">
              {(() => {
                const SlideIcon = SLIDES[step].icon;
                return (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)]">
                    <SlideIcon className="h-8 w-8" aria-hidden="true" />
                  </div>
                );
              })()}
              <h2 className="mt-5 text-2xl font-bold text-[var(--nusa-ink)]">
                {SLIDES[step].title}
              </h2>
              <p className="mt-2 text-base text-[var(--nusa-muted)]">
                {SLIDES[step].body}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2" aria-label={`Step ${step + 1} of ${SLIDES.length}`}>
                {SLIDES.map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 rounded-full transition-all ${
                      i === step ? "w-6 bg-[var(--nusa-orange)]" : "w-2 bg-[var(--nusa-border)]"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-sm font-semibold text-white hover:bg-[#a64207]"
              >
                <span>{step < SLIDES.length - 1 ? "Next" : "Start Shopping"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
