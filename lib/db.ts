import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { nanoid } from "nanoid";
import { services } from "@/lib/env";
import { demoResume } from "@/lib/demo-data";
import {
  resumeDataSchema,
  type Resume,
  type ResumeData,
} from "@/types/resume";

/**
 * Data layer. With Supabase configured all reads/writes go through the
 * service-role client (authorization is enforced in this layer by userId —
 * RLS additionally protects direct client access). Without credentials it
 * falls back to an in-memory store so the app runs locally.
 */

// ── In-memory fallback store ───────────────────────────────────────────

type MemStore = {
  resumes: Map<string, Resume>;
  views: Map<string, number>;
  scans: Map<string, number>;
  seeded: boolean;
};

const g = globalThis as unknown as { __getHiredStore?: MemStore };

function mem(): MemStore {
  if (!g.__getHiredStore) {
    g.__getHiredStore = {
      resumes: new Map(),
      views: new Map(),
      scans: new Map(),
      seeded: false,
    };
  }
  return g.__getHiredStore;
}

function seedFor(userId: string) {
  const store = mem();
  if (store.seeded) return;
  const demo = demoResume(userId);
  store.resumes.set(demo.id, demo);
  store.seeded = true;
}

// ── Supabase client (service role, server only) ────────────────────────

let supabaseAdmin: SupabaseClient | null = null;

function supabase(): SupabaseClient | null {
  if (!services.supabase || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  if (!supabaseAdmin) {
    supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false } }
    );
  }
  return supabaseAdmin;
}

type ResumeRow = {
  id: string;
  user_id: string;
  title: string;
  portfolio_id: string;
  data: ResumeData;
  created_at: string;
  updated_at: string;
};

function fromRow(row: ResumeRow): Resume {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    portfolioId: row.portfolio_id,
    data: resumeDataSchema.parse(row.data),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ── Public API ─────────────────────────────────────────────────────────

export async function listResumes(userId: string): Promise<Resume[]> {
  const sb = supabase();
  if (sb) {
    const { data, error } = await sb
      .from("resumes")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return (data as ResumeRow[]).map(fromRow);
  }
  seedFor(userId);
  return [...mem().resumes.values()]
    .filter((r) => r.userId === userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getResume(
  id: string,
  userId: string
): Promise<Resume | null> {
  const sb = supabase();
  if (sb) {
    const { data, error } = await sb
      .from("resumes")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    return data ? fromRow(data as ResumeRow) : null;
  }
  seedFor(userId);
  const r = mem().resumes.get(id);
  return r && r.userId === userId ? r : null;
}

export async function getResumeByPortfolioId(
  portfolioId: string
): Promise<Resume | null> {
  const sb = supabase();
  if (sb) {
    const { data, error } = await sb
      .from("resumes")
      .select("*")
      .eq("portfolio_id", portfolioId)
      .maybeSingle();
    if (error) throw error;
    return data ? fromRow(data as ResumeRow) : null;
  }
  const r = [...mem().resumes.values()].find(
    (x) => x.portfolioId === portfolioId
  );
  return r ?? null;
}

export async function createResume(
  userId: string,
  title: string,
  data: ResumeData
): Promise<Resume> {
  const now = new Date().toISOString();
  const resume: Resume = {
    id: nanoid(16),
    userId,
    title,
    portfolioId: nanoid(12),
    data,
    createdAt: now,
    updatedAt: now,
  };
  const sb = supabase();
  if (sb) {
    const { error } = await sb.from("resumes").insert({
      id: resume.id,
      user_id: userId,
      title,
      portfolio_id: resume.portfolioId,
      data,
      created_at: now,
      updated_at: now,
    });
    if (error) throw error;
    return resume;
  }
  seedFor(userId);
  mem().resumes.set(resume.id, resume);
  return resume;
}

export async function updateResume(
  id: string,
  userId: string,
  patch: { title?: string; data?: ResumeData }
): Promise<Resume | null> {
  const now = new Date().toISOString();
  const sb = supabase();
  if (sb) {
    const { data, error } = await sb
      .from("resumes")
      .update({
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.data !== undefined ? { data: patch.data } : {}),
        updated_at: now,
      })
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data ? fromRow(data as ResumeRow) : null;
  }
  const existing = await getResume(id, userId);
  if (!existing) return null;
  const updated: Resume = {
    ...existing,
    ...(patch.title !== undefined ? { title: patch.title } : {}),
    ...(patch.data !== undefined ? { data: patch.data } : {}),
    updatedAt: now,
  };
  mem().resumes.set(id, updated);
  return updated;
}

export async function deleteResume(
  id: string,
  userId: string
): Promise<boolean> {
  const sb = supabase();
  if (sb) {
    const { error, count } = await sb
      .from("resumes")
      .delete({ count: "exact" })
      .eq("id", id)
      .eq("user_id", userId);
    if (error) throw error;
    return (count ?? 0) > 0;
  }
  const existing = await getResume(id, userId);
  if (!existing) return false;
  mem().resumes.delete(id);
  return true;
}

// ── Analytics: portfolio views & QR scans ──────────────────────────────

export async function recordPortfolioEvent(
  portfolioId: string,
  kind: "view" | "qr_scan"
): Promise<void> {
  const sb = supabase();
  if (sb) {
    const { error } = await sb.from("portfolio_events").insert({
      portfolio_id: portfolioId,
      kind,
    });
    if (error) throw error;
    return;
  }
  const store = mem();
  const map = kind === "view" ? store.views : store.scans;
  map.set(portfolioId, (map.get(portfolioId) ?? 0) + 1);
}

export async function getPortfolioStats(
  portfolioId: string
): Promise<{ views: number; qrScans: number }> {
  const sb = supabase();
  if (sb) {
    const { data, error } = await sb
      .from("portfolio_events")
      .select("kind")
      .eq("portfolio_id", portfolioId);
    if (error) throw error;
    const rows = data as { kind: string }[];
    return {
      views: rows.filter((r) => r.kind === "view").length,
      qrScans: rows.filter((r) => r.kind === "qr_scan").length,
    };
  }
  const store = mem();
  return {
    views: store.views.get(portfolioId) ?? 0,
    qrScans: store.scans.get(portfolioId) ?? 0,
  };
}
