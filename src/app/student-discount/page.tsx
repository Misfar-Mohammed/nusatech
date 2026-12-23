"use client";

import { useState } from "react";
import { GraduationCap, CheckCircle2, Loader2 } from "lucide-react";
import { submitStudentRequestAction } from "@/app/actions/requests";

export default function StudentDiscountPage() {
  const [fullName, setFullName] = useState("");
  const [university, setUniversity] = useState("");
  const [studentIdNumber, setStudentIdNumber] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    const res = await submitStudentRequestAction({
      fullName,
      university,
      studentIdNumber,
      email,
      notes,
    });
    setLoading(false);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)]">
          <GraduationCap className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Student Discount</h1>
          <p className="text-sm text-[var(--nusa-muted)]">
            University students in Indonesia get special pricing on phones and accessories.
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            Request received!
          </div>
          <p className="mt-2 text-sm">
            Our team will verify your university ID and reply to <strong>{email}</strong>.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-4 rounded-2xl border border-[var(--nusa-border)] bg-white p-6"
        >
          {errorMsg && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {errorMsg}
            </div>
          )}
          <div>
            <label htmlFor="st-name" className="block text-sm font-semibold">Full name</label>
            <input
              id="st-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
            />
          </div>
          <div>
            <label htmlFor="st-uni" className="block text-sm font-semibold">University name</label>
            <input
              id="st-uni"
              required
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              placeholder="e.g. Universitas Indonesia"
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="st-nim" className="block text-sm font-semibold">Student ID (NIM)</label>
              <input
                id="st-nim"
                required
                value={studentIdNumber}
                onChange={(e) => setStudentIdNumber(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
              />
            </div>
            <div>
              <label htmlFor="st-email" className="block text-sm font-semibold">University or personal email</label>
              <input
                id="st-email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] px-4 text-base"
              />
            </div>
          </div>
          <div>
            <label htmlFor="st-notes" className="block text-sm font-semibold">Which phone are you interested in? (Optional)</label>
            <textarea
              id="st-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--nusa-border)] p-3 text-base"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-base font-semibold text-white hover:bg-[#a64207]"
          >
            {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
            <span>Submit Student Request</span>
          </button>
        </form>
      )}
    </div>
  );
}
