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

  const goPrev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const goNext = () => setIndex((i) => (i + 1) % slides.length);

  return (
    <section className="relative overflow-hidden rounded-3xl bg-[#14171F] p-5 text-white shadow-md sm:p-8 lg:p-10">
      {/* Subtle warm animated ambient accent (NusaTech orange only) */}
      <motion.div
        aria-hidden="true"
        animate={
          shouldReduceMotion
            ? undefined
            : { scale: [1, 1.08, 1], opacity: [0.22, 0.34, 0.22] }
        }
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#F26A10] blur-3xl sm:h-80 sm:w-80"
      />

      <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
        {/* Product Stage — Shows neatly on top on mobile, right on desktop */}
        <div className="order-1 lg:order-2 lg:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, rotate: -1.5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94, rotate: 1.5 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="relative mx-auto aspect-[4/3] w-full max-w-[340px] overflow-hidden rounded-2xl bg-[#F4F5F7] shadow-2xl sm:max-w-md lg:aspect-square"
            >
              <Image
                src={active.image_url}
                alt={active.name}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 40vw"
                className="object-contain p-3 sm:p-5"
              />
            </motion.div>
          </AnimatePresence>

          {/* Clean centered navigation row below image */}
          {slides.length > 1 && (
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Previous featured product"
                onClick={goPrev}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Show ${s.name}`}
                    onClick={() => setIndex(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === index ? "w-7 bg-[#F26A10]" : "w-2 bg-white/30 hover:bg-white/60"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                aria-label="Next featured product"
                onClick={goNext}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Copy & Symmetric CTAs */}
        <div className="order-2 text-left lg:order-1 lg:col-span-7">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F26A10] px-3 py-1 text-xs font-bold text-white">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Featured
            </span>
            <span className="text-xs font-medium text-gray-300">
              {active.brand} · {index + 1} / {slides.length}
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
              <h1 className="mt-3 text-2xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
                {active.name}
              </h1>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-gray-300 sm:text-base">
                {active.short_description} Official Indonesian unit with 1-year warranty.
              </p>

              <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl font-bold text-[#F26A10] sm:text-3xl">
                  {formatIDR(active.price_idr)}
                </span>
                {active.original_price_idr && (
                  <span className="text-sm text-gray-400 line-through sm:text-base">
                    {formatIDR(active.original_price_idr)}
                  </span>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Clean equal-height buttons on mobile & desktop */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
            <Link
              href={`/products/${active.slug}`}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F26A10] px-4 text-sm font-bold text-white transition-transform hover:bg-[#C2500A] active:scale-[0.98] sm:px-6"
            >
              <span>Shop Now</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              href="/finder"
              className="inline-flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-xl border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/20 sm:px-6"
            >
              Phone Finder
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
