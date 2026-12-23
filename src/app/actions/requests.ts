"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const studentSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name"),
  university: z.string().trim().min(2, "Please enter your university"),
  studentIdNumber: z.string().trim().min(4, "Please enter your student ID (NIM)"),
  email: z.string().trim().email("Please enter a valid email"),
  notes: z.string().trim().max(500).optional(),
});

export async function submitStudentRequestAction(input: z.infer<typeof studentSchema>) {
  const parsed = studentSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("student_requests").insert({
    user_id: user?.id ?? null,
    full_name: parsed.data.fullName,
    university: parsed.data.university,
    student_id_number: parsed.data.studentIdNumber,
    email: parsed.data.email,
    notes: parsed.data.notes ?? "",
  });

  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

const bulkSchema = z.object({
  companyName: z.string().trim().min(2, "Please enter your company name"),
  contactName: z.string().trim().min(2, "Please enter a contact name"),
  email: z.string().trim().email("Please enter a valid email"),
  phone: z.string().trim().min(8, "Please enter a valid phone number"),
  itemSummary: z.string().trim().min(3, "Please list the devices you need"),
  quantity: z.number().int().min(3, "Minimum bulk order is 3 units"),
  notes: z.string().trim().max(500).optional(),
});

export async function submitBulkRequestAction(input: z.infer<typeof bulkSchema>) {
  const parsed = bulkSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("bulk_requests").insert({
    user_id: user?.id ?? null,
    company_name: parsed.data.companyName,
    contact_name: parsed.data.contactName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    item_summary: parsed.data.itemSummary,
    quantity: parsed.data.quantity,
    notes: parsed.data.notes ?? "",
  });

  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}
