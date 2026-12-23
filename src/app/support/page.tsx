"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { submitSupportMessageAction } from "@/app/actions/extras";

interface Ticket {
  id: string;
  subject: string;
  message: string;
  admin_reply: string | null;
  status: string;
  created_at: string;
}

export default function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("support_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setTickets(data as Ticket[]);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    const res = await submitSupportMessageAction(subject, message);
    setLoading(false);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setTickets((prev) => [res.ticket as Ticket, ...prev]);
    setSubject("");
    setMessage("");
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--nusa-soft)] text-[var(--nusa-orange-dark)]">
          <MessageSquare className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Customer Support</h1>
          <p className="text-sm text-[var(--nusa-muted)]">
            Send a message to the NusaTech team and view replies here.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-2xl border border-[#EAECEF] bg-white p-6">
        {errorMsg && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {errorMsg}
          </div>
        )}
        <div>
          <label htmlFor="sp-sub" className="block text-sm font-semibold">Subject</label>
          <input
            id="sp-sub"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Question about Galaxy A55 delivery"
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#EAECEF] px-4 text-base"
          />
        </div>
        <div>
          <label htmlFor="sp-msg" className="block text-sm font-semibold">Message</label>
          <textarea
            id="sp-msg"
            required
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#EAECEF] p-3.5 text-base"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[var(--nusa-orange-dark)] px-6 text-sm font-semibold text-white hover:bg-[#a64207]"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>Send Message</span>
        </button>
      </form>

      <div className="mt-8 space-y-4">
        <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Your messages ({tickets.length})</h2>
        {tickets.map((t) => (
          <div key={t.id} className="rounded-2xl border border-[#EAECEF] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[var(--nusa-ink)]">{t.subject}</span>
              <span className="rounded-full bg-[var(--nusa-soft)] px-2.5 py-0.5 text-xs font-semibold capitalize text-[var(--nusa-orange-dark)]">
                {t.status}
              </span>
            </div>
            <p className="mt-2 text-sm text-[var(--nusa-muted)]">{t.message}</p>
            {t.admin_reply && (
              <div className="mt-3 rounded-xl bg-[#F7F8FA] p-3 text-sm text-[var(--nusa-ink)]">
                <strong className="text-[var(--nusa-orange-dark)]">NusaTech Reply:</strong>{" "}
                {t.admin_reply}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
