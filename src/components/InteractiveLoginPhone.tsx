"use client";

import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import Image from "next/image";

interface InteractiveLoginPhoneProps {
  email: string;
  isTypingEmail: boolean;
  isTypingPassword: boolean;
  showPassword: boolean;
  hasError: boolean;
  isSuccess: boolean;
  displayName?: string;
}

export function InteractiveLoginPhone({
  email,
  isTypingEmail,
  isTypingPassword,
  showPassword,
  hasError,
  isSuccess,
  displayName,
}: InteractiveLoginPhoneProps) {
  const shouldReduceMotion = useReducedMotion();
  const rawName = displayName?.trim() || email.split("@")[0]?.trim() || "";
  const formattedName = rawName
    ? rawName.replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : "";

  const isAwake = isTypingEmail || isTypingPassword || email.length > 0 || isSuccess;
  // Shutter state: closed when typing password & hidden, slightly open when showPassword is on, open otherwise
  const shutterScale = isTypingPassword ? (showPassword ? 0.45 : 1) : 0;

  return (
    <div className="relative flex flex-col items-center justify-center">
      <motion.div
        animate={
          hasError && !shouldReduceMotion
            ? { x: [0, -10, 10, -7, 7, -3, 3, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.42, ease: "easeInOut" }}
        className="w-full max-w-[190px] sm:max-w-[230px] lg:max-w-[270px]"
      >
        <svg
          viewBox="0 0 320 620"
          className="h-auto w-full drop-shadow-xl"
          role="img"
          aria-label="Interactive NusaTech phone preview"
        >
          {/* Outer Phone Body */}
          <rect
            x="10"
            y="10"
            width="300"
            height="600"
            rx="44"
            fill="#14171F"
            stroke="#2B303D"
            strokeWidth="3"
          />
          {/* Side buttons */}
          <rect x="6" y="130" width="4" height="44" rx="2" fill="#2B303D" />
          <rect x="6" y="188" width="4" height="44" rx="2" fill="#2B303D" />
          <rect x="310" y="155" width="4" height="66" rx="2" fill="#2B303D" />

          {/* Screen Background */}
          <motion.rect
            x="22"
            y="24"
            width="276"
            height="572"
            rx="34"
            animate={{
              fill: isAwake ? "#FFF3E9" : "#1D212B",
            }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.35 }}
          />

          {/* Top Orange Curved Header inside Phone (inspired by login-animation.mp4) */}
          <motion.path
            d="M22 58 C22 39 37 24 56 24 L264 24 C283 24 298 39 298 58 L298 165 Q160 198 22 165 Z"
            animate={{
              opacity: isAwake ? 1 : 0.12,
              fill: isAwake ? "#F26A10" : "#2B303D",
            }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.35 }}
          />

          {/* Dynamic Island / Camera Cutout */}
          <rect x="108" y="36" width="104" height="28" rx="14" fill="#14171F" />

          {/* Camera Lens Ring */}
          <circle cx="188" cy="50" r="9.5" fill="#262C3A" stroke="#3F4657" strokeWidth="1.5" />
          {/* Inner Lens */}
          <circle cx="188" cy="50" r="5" fill="#0D1117" />
          <circle cx="189.5" cy="48.5" r="1.5" fill="#F26A10" opacity={isAwake ? 0.85 : 0.2} />

          {/* Camera Shutter Blades (closes when typing password, opens slightly on show password) */}
          <motion.circle
            cx="188"
            cy="50"
            r="9"
            fill="#F26A10"
            animate={{
              scale: shutterScale,
              opacity: shutterScale > 0 ? 1 : 0,
            }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: "easeOut" }}
            style={{ transformOrigin: "188px 50px" }}
          />
          {/* Tiny center aperture slit when "Show password" is active */}
          <motion.circle
            cx="188"
            cy="50"
            r="3.2"
            fill="#14171F"
            animate={{
              opacity: isTypingPassword && showPassword ? 1 : 0,
              scale: isTypingPassword && showPassword ? 1 : 0,
            }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
            style={{ transformOrigin: "188px 50px" }}
          />

          {/* Screen Content: Asleep vs Awake */}
          {!isAwake ? (
            <g>
              <text
                x="160"
                y="305"
                textAnchor="middle"
                fill="#9CA3AF"
                fontSize="16"
                fontWeight="600"
                fontFamily="sans-serif"
              >
                Tap Email to Wake
              </text>
              <text
                x="160"
                y="330"
                textAnchor="middle"
                fill="#6B7280"
                fontSize="12"
                fontFamily="sans-serif"
              >
                NusaTech Store Indonesia
              </text>
            </g>
          ) : (
            <g>
              <text
                x="160"
                y="108"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="20"
                fontWeight="700"
                fontFamily="sans-serif"
              >
                NusaTech
              </text>
              <text
                x="160"
                y="130"
                textAnchor="middle"
                fill="#FFF3E9"
                fontSize="12"
                fontFamily="sans-serif"
              >
                {isTypingPassword
                  ? showPassword
                    ? "Camera peeking slightly"
                    : "Camera shutter closed"
                  : "Ready for your account"}
              </text>

              {/* Greeting Card on Screen */}
              <rect x="42" y="212" width="236" height="118" rx="18" fill="#FFFFFF" stroke="#E7E2DC" />
              <text
                x="60"
                y="246"
                fill="#5A5F6D"
                fontSize="12"
                fontWeight="600"
                fontFamily="sans-serif"
              >
                Signing in as
              </text>
              <text
                x="60"
                y="278"
                fill="#14171F"
                fontSize="18"
                fontWeight="700"
                fontFamily="sans-serif"
              >
                {formattedName ? formattedName.slice(0, 18) : "Customer"}
              </text>
              <text
                x="60"
                y="304"
                fill="#C2500A"
                fontSize="11.5"
                fontFamily="sans-serif"
              >
                {email ? email.slice(0, 28) : "Enter your email address"}
              </text>

              {/* Status pill */}
              <rect
                x="42"
                y="350"
                width="236"
                height="48"
                rx="14"
                fill={hasError ? "#FEE2E2" : "#FFFFFF"}
                stroke={hasError ? "#EF4444" : "#E7E2DC"}
              />
              <text
                x="160"
                y="379"
                textAnchor="middle"
                fill={hasError ? "#B91C1C" : "#14171F"}
                fontSize="12.5"
                fontWeight="600"
                fontFamily="sans-serif"
              >
                {hasError
                  ? "Check your email or password"
                  : isTypingPassword
                    ? showPassword
                      ? "Password visible"
                      : "Password protected"
                    : "Verified connection"}
              </text>
            </g>
          )}

          {/* Home Indicator */}
          <rect x="115" y="576" width="90" height="5" rx="2.5" fill={isAwake ? "#14171F" : "#4B5563"} opacity="0.5" />
        </svg>
      </motion.div>

      {/* Welcome Back Drop-Down Notification */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: "easeOut" }}
            className="absolute top-6 z-10 flex items-center gap-3 rounded-2xl border border-[#F26A10] bg-white px-4 py-3 shadow-lg"
            role="status"
          >
            <Image
              src="/nusatech-orange-icon.png"
              alt=""
              width={28}
              height={28}
              className="rounded-md"
            />
            <div>
              <p className="text-sm font-bold text-[var(--nusa-ink)]">Welcome back!</p>
              <p className="text-xs text-[var(--nusa-muted)]">Opening NusaTech...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
