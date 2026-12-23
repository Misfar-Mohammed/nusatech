"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { Product } from "@/types/database";
import { formatIDR } from "@/lib/format";

export function AnimatedHeroShowcase({ items }: { items: Product[] }) {
  const shouldReduceMotion = useReducedMotion();
  const slides = items.slice(0, 4);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion || slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, slides.length]);

  if (slides.length === 0) return null;
  const active = slides[index] ?? slides[0];

  return (
    <section className="relative overflow-hidden rounded-3xl bg-[#14171F] p-6 text-white shadow-md sm:p-10">
      {/* Subtle warm animated ambient shape (NusaTech orange only) */}
      <motion.div
        aria-hidden="true"
        animate={
          shouldReduceMotion
            ? undefined
            : { scale: [1, 1.08, 1], opacity: [0.22, 0.34, 0.22] }
        }
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#F26A10] blur-3xl"
      />

      <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F26A10] px-3 py-1 text-xs font-bold text-white">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Featured Lineup
            </span>
            <span className="text-xs font-medium text-gray-300">
              {index + 1} / {slides.length}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
            >
              <h1 className="mt-4 text-3xl font-bold leading-tight text-white sm:text-5xl">
                {active.name}
              </h1>
              <p className="mt-3 max-w-xl text-base text-gray-300">
                {active.short_description} Official Indonesian unit with 1-year warranty.
              </p>

              <div className="mt-5 flex flex-wrap items-baseline gap-3">
                <span className="text-2xl font-bold text-[#F26A10] sm:text-3xl">
                  {formatIDR(active.price_idr)}
                </span>
                {active.original_price_idr && (
                  <span className="text-base text-gray-400 line-through">
                    {formatIDR(active.original_price_idr)}
                  </span>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={`/products/${active.slug}`}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#F26A10] px-6 text-sm font-bold text-white transition-transform hover:bg-[#C2500A] active:scale-[0.98]"
            >
              <span>Shop {active.name}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/finder"
              className="inline-flex min-h-[48px] items-center rounded-xl border border-white/20 bg-white/5 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              Phone Finder
            </Link>

            {slides.length > 1 && (
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous featured product"
                  onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next featured product"
                  onClick={() => setIndex((i) => (i + 1) % slides.length)}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Floating Animated Product Card */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, rotate: -1.5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94, rotate: 1.5 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="relative mx-auto aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl bg-white p-2 shadow-2xl"
            >
              <Image
                src={active.image_url}
                alt={active.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="rounded-xl object-cover"
              />
            </motion.div>
          </AnimatePresence>

          {/* Slide Dots */}
          <div className="mt-4 flex justify-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Show ${s.name}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-8 bg-[#F26A10]" : "w-2 bg-white/30 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
