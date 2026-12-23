"use client";

import { motion, useScroll, useSpring, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";

export function MotionShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <>
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="fixed left-0 right-0 top-0 z-50 h-0.5 origin-left bg-[#F26A10]"
        />
      )}
      <motion.div
        key={pathname}
        initial={shouldReduceMotion ? false : { opacity: 0.92, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="flex-1"
      >
        {children}
      </motion.div>
    </>
  );
}
