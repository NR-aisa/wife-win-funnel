import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Pool } from "pg";
import { computeLeadScore, trackInfo } from "./funnel-data";
import { calculateSeatStatus } from "./seats";
import type {
  AnalyticsEvent,
  Lead,
  PaymentMethod,
  PaymentStatus,
  QuizAnswers,
  ScreenId,
  SeatStatus,
  SiteConfig,
  TopicId,
} from "./types";

const DEFAULT_CONFIG: SiteConfig = {
  sessionTitle: "বউয়ের সাথে জিতুন — লাইভ সেশন",
  sessionDate: "শুক্রবার, ২০ ডিসেম্বর ২০২৬",
  sessionTime: "রাত ৯:০০টা (বাংলাদেশ সময়)",
  recordingPolicy: "লাইভ উপস্থিত থাকা বাধ্যতামূলক; প্রয়োজনে ৪৮ ঘণ্টার রিপ্লে অ্যাক্সেস",
  chiefArchitectName: "Chief Architect",
  chiefArchitectTitle: "সিনিয়র সফটওয়্যার আর্কিটেক্ট ও মেন্টর",
  bootcampInfo: "বুটক্যাম্পের ফি, দৈর্ঘ্য ও শুরুর তারিখ লাইভ সেশনে বিস্তারিত জানানো হবে",
  bkashNumber: "01700-000000",
  nagadNumber: "01700-000000",
  whatsappGroupLink: "https://chat.whatsapp.com/invite-link-from-admin",
  supportWhatsapp: "01700-000000",
  refundRule:
    "সেশন শেষের ৭ দিনের মধ্যে, কোনো প্রশ্ন ছাড়া, একই bKash/Nagad নম্বরে পুরো টাকা ফেরত। একটা WhatsApp মেসেজই যথেষ্ট — ৪৮ ঘণ্টার মধ্যে ফেরত পাঠানো হবে।",
  totalSeats: 250,
  baseEnrolledOffset: 37,
};

interface StoreData {
  config: SiteConfig;
  leads: Record<string, Lead>;
  events: AnalyticsEvent[];
}

declare global {
  var __wifeWinStore: StoreData | undefined;
  var __wifeWinPgPool: Pool | undefined;
  var __wifeWinPgInit: Promise<void> | undefined;
}

function getDbUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL;
}

function getFileStorePath(): string {
  const baseDir = process.env.VERCEL ? "/tmp" : path.join(process.cwd(), ".data");
  return path.join(baseDir, "wife-win-funnel-store.json");
}

function loadFileStore(): StoreData {
  if (global.__wifeWinStore) return global.__wifeWinStore;
  const filePath = getFileStorePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as StoreData;
      global.__wifeWinStore = {
        config: { ...DEFAULT_CONFIG, ...parsed.config },
        leads: parsed.leads || {},
        events: parsed.events || [],
      };
      return global.__wifeWinStore;
    }
  } catch {
    // Fall back to fresh store
  }
  global.__wifeWinStore = {
    config: { ...DEFAULT_CONFIG },
    leads: {},
    events: [],
  };
  return global.__wifeWinStore;
}

function saveFileStore(data: StoreData): void {
  global.__wifeWinStore = data;
  try {
    const filePath = getFileStorePath();
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data), "utf8");
  } catch {
    // Ignore read-only filesystem edge cases
  }
}

async function getPgPool(): Promise<Pool> {
  if (!global.__wifeWinPgPool) {
    global.__wifeWinPgPool = new Pool({
      connectionString: getDbUrl(),
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined,
    });
  }
  if (!global.__wifeWinPgInit) {
    global.__wifeWinPgInit = (async () => {
      const pool = global.__wifeWinPgPool!;
      await pool.query(`
        CREATE TABLE IF NOT EXISTS site_config (
          id INT PRIMARY KEY DEFAULT 1,
          data JSONB NOT NULL,
          updated_at BIGINT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS leads (
          id TEXT PRIMARY KEY,
          phone TEXT,
          trx_id TEXT,
          payment_status TEXT NOT NULL DEFAULT 'none',
          lead_score TEXT NOT NULL DEFAULT 'Warm lead',
          data JSONB NOT NULL,
          created_at BIGINT NOT NULL,
          updated_at BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone);
        CREATE INDEX IF NOT EXISTS idx_leads_trx ON leads(trx_id);
        CREATE TABLE IF NOT EXISTS analytics_events (
          id TEXT PRIMARY KEY,
          lead_id TEXT,
          event TEXT NOT NULL,
          screen TEXT,
          meta JSONB,
          created_at BIGINT NOT NULL
        );
      `);
    })();
  }
  await global.__wifeWinPgInit;
  return global.__wifeWinPgPool;
}

export async function getConfig(): Promise<SiteConfig> {
  if (getDbUrl()) {
    const pool = await getPgPool();
    const res = await pool.query("SELECT data FROM site_config WHERE id = 1");
    if (res.rows[0]?.data) {
      return { ...DEFAULT_CONFIG, ...res.rows[0].data };
    }
    await pool.query(
      "INSERT INTO site_config (id, data, updated_at) VALUES (1, $1, $2) ON CONFLICT (id) DO NOTHING",
      [JSON.stringify(DEFAULT_CONFIG), Date.now()]
    );
    return { ...DEFAULT_CONFIG };
  }
  return { ...loadFileStore().config };
}

export async function updateConfig(patch: Partial<SiteConfig>): Promise<SiteConfig> {
  const current = await getConfig();
  const next: SiteConfig = { ...current, ...patch };
  if (getDbUrl()) {
    const pool = await getPgPool();
    await pool.query(
      `INSERT INTO site_config (id, data, updated_at) VALUES (1, $1, $2)
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
      [JSON.stringify(next), Date.now()]
    );
    return next;
  }
  const store = loadFileStore();
  store.config = next;
  saveFileStore(store);
  return next;
}

export async function getAllLeads(): Promise<Lead[]> {
  if (getDbUrl()) {
    const pool = await getPgPool();
    const res = await pool.query("SELECT data FROM leads ORDER BY updated_at DESC");
    return res.rows.map((r) => r.data as Lead);
  }
  const store = loadFileStore();
  return Object.values(store.leads).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getSeatStatus(): Promise<SeatStatus> {
  const [config, leads] = await Promise.all([getConfig(), getAllLeads()]);
  const verifiedCount = leads.filter((l) => l.paymentStatus === "verified").length;
  const pendingCount = leads.filter((l) => l.paymentStatus === "pending_verification").length;
  return calculateSeatStatus(verifiedCount, pendingCount, config);
}

export async function getLeadById(id: string): Promise<Lead | null> {
  if (!id) return null;
  if (getDbUrl()) {
    const pool = await getPgPool();
    const res = await pool.query("SELECT data FROM leads WHERE id = $1", [id]);
    return (res.rows[0]?.data as Lead) ?? null;
  }
  const store = loadFileStore();
  return store.leads[id] ?? null;
}

export async function getLeadByPhone(phone: string): Promise<Lead | null> {
  const clean = phone.replace(/[\s-]/g, "");
  if (!clean) return null;
  if (getDbUrl()) {
    const pool = await getPgPool();
    const res = await pool.query(
      "SELECT data FROM leads WHERE phone = $1 ORDER BY updated_at DESC LIMIT 1",
      [clean]
    );
    return (res.rows[0]?.data as Lead) ?? null;
  }
  const store = loadFileStore();
  return (
    Object.values(store.leads).find(
      (l) => l.phone === clean && l.paymentStatus !== "rejected"
    ) ?? null
  );
}

async function saveLeadRecord(lead: Lead): Promise<Lead> {
  if (getDbUrl()) {
    const pool = await getPgPool();
    await pool.query(
      `INSERT INTO leads (id, phone, trx_id, payment_status, lead_score, data, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO UPDATE SET
         phone = EXCLUDED.phone,
         trx_id = EXCLUDED.trx_id,
         payment_status = EXCLUDED.payment_status,
         lead_score = EXCLUDED.lead_score,
         data = EXCLUDED.data,
         updated_at = EXCLUDED.updated_at`,
      [
        lead.id,
        lead.phone || null,
        lead.trxId || null,
        lead.paymentStatus,
        lead.leadScore,
        JSON.stringify(lead),
        lead.createdAt,
        lead.updatedAt,
      ]
    );
    return lead;
  }
  const store = loadFileStore();
  store.leads[lead.id] = lead;
  saveFileStore(store);
  return lead;
}

export interface UpsertLeadInput {
  id?: string;
  topicId?: TopicId;
  scammerType?: number | null;
  answers?: QuizAnswers;
  income?: number;
  name?: string;
  phone?: string;
  currentScreen?: ScreenId;
  method?: PaymentMethod;
}

export async function upsertLead(input: UpsertLeadInput): Promise<{
  lead: Lead;
  duplicatePhoneError?: string;
}> {
  const now = Date.now();
  const existing = input.id ? await getLeadById(input.id) : null;
  const seatStatus = await getSeatStatus();

  const cleanPhone = input.phone !== undefined ? input.phone.replace(/[\s-]/g, "") : existing?.phone ?? "";
  if (cleanPhone) {
    const phoneOwner = await getLeadByPhone(cleanPhone);
    if (
      phoneOwner &&
      phoneOwner.id !== existing?.id &&
      (phoneOwner.paymentStatus === "verified" || phoneOwner.paymentStatus === "pending_verification")
    ) {
      return {
        lead: phoneOwner,
        duplicatePhoneError: "এই WhatsApp নম্বরে ইতিমধ্যে একটি সিট বুক করা আছে।",
      };
    }
  }

  const mergedAnswers: QuizAnswers = {
    ...(existing?.answers ?? {}),
    ...(input.answers ?? {}),
  };
  const track = trackInfo(mergedAnswers.coding).name;
  const score = computeLeadScore(mergedAnswers);

  const holdStillValid = existing && existing.holdEnd > now;
  const holdPrice = holdStillValid ? existing.holdPrice : seatStatus.currentTierPrice;
  const holdEnd = holdStillValid ? existing.holdEnd : now + 10 * 60 * 1000;

  const lead: Lead = {
    id: existing?.id ?? crypto.randomUUID(),
    topicId: input.topicId ?? existing?.topicId ?? "wife",
    scammerType: input.scammerType !== undefined ? input.scammerType : existing?.scammerType ?? null,
    answers: mergedAnswers,
    income: input.income !== undefined ? input.income : existing?.income ?? 60000,
    name: input.name !== undefined ? input.name.trim() : existing?.name ?? "",
    phone: cleanPhone,
    track,
    leadScore: score.tag,
    leadScoreReason: score.why,
    currentScreen: input.currentScreen ?? existing?.currentScreen ?? "result",
    holdPrice,
    holdEnd,
    method: input.method ?? existing?.method ?? "bKash",
    trxId: existing?.trxId ?? "",
    paymentStatus: existing?.paymentStatus ?? "none",
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  await saveLeadRecord(lead);
  return { lead };
}

export async function submitPaymentForLead(
  leadId: string,
  method: PaymentMethod,
  trxId: string
): Promise<{ lead?: Lead; error?: string }> {
  const lead = await getLeadById(leadId);
  if (!lead) return { error: "লিড সেশন পাওয়া যায়নি। আবার চেষ্টা করো।" };

  const cleanTrx = trxId.trim().toUpperCase();
  if (cleanTrx.length < 6) {
    return { error: "সঠিক Transaction ID (কমপক্ষে ৬ অক্ষর) দাও।" };
  }

  const allLeads = await getAllLeads();
  const duplicateTrx = allLeads.find(
    (l) => l.id !== leadId && l.trxId === cleanTrx && l.paymentStatus !== "rejected"
  );
  if (duplicateTrx) {
    return { error: "এই Transaction ID ইতিমধ্যে ব্যবহার করা হয়েছে।" };
  }

  const seatStatus = await getSeatStatus();
  const effectivePrice = lead.holdEnd > Date.now() ? lead.holdPrice : seatStatus.currentTierPrice;

  lead.method = method;
  lead.trxId = cleanTrx;
  lead.holdPrice = effectivePrice;
  lead.paymentStatus = "pending_verification";
  lead.currentScreen = "thanks";
  lead.updatedAt = Date.now();

  await saveLeadRecord(lead);
  return { lead };
}

export async function updatePaymentStatus(
  leadId: string,
  status: PaymentStatus
): Promise<Lead | null> {
  const lead = await getLeadById(leadId);
  if (!lead) return null;
  lead.paymentStatus = status;
  lead.updatedAt = Date.now();
  await saveLeadRecord(lead);
  return lead;
}

export async function logAnalyticsEvent(
  event: string,
  leadId?: string,
  screen?: string,
  meta?: Record<string, string | number | boolean>
): Promise<void> {
  const item: AnalyticsEvent = {
    id: crypto.randomUUID(),
    leadId,
    event,
    screen,
    meta,
    createdAt: Date.now(),
  };

  if (getDbUrl()) {
    const pool = await getPgPool();
    await pool.query(
      "INSERT INTO analytics_events (id, lead_id, event, screen, meta, created_at) VALUES ($1, $2, $3, $4, $5, $6)",
      [item.id, leadId ?? null, event, screen ?? null, meta ? JSON.stringify(meta) : null, item.createdAt]
    );
    return;
  }

  const store = loadFileStore();
  store.events.push(item);
  if (store.events.length > 5000) {
    store.events = store.events.slice(-5000);
  }
  saveFileStore(store);
}

export async function getAnalyticsSummary() {
  let events: AnalyticsEvent[] = [];
  if (getDbUrl()) {
    const pool = await getPgPool();
    const res = await pool.query(
      "SELECT id, lead_id as \"leadId\", event, screen, meta, created_at as \"createdAt\" FROM analytics_events ORDER BY created_at DESC LIMIT 2000"
    );
    events = res.rows;
  } else {
    events = loadFileStore().events;
  }

  const counts: Record<string, number> = {};
  const popupStats: Record<string, { shown: number; continued: number; left: number }> = {};

  for (const ev of events) {
    counts[ev.event] = (counts[ev.event] || 0) + 1;
    if (ev.event.startsWith("popup_") && ev.meta?.popupId) {
      const pid = String(ev.meta.popupId);
      if (!popupStats[pid]) popupStats[pid] = { shown: 0, continued: 0, left: 0 };
      if (ev.event === "popup_shown") popupStats[pid].shown += 1;
      if (ev.event === "popup_continued") popupStats[pid].continued += 1;
      if (ev.event === "popup_left") popupStats[pid].left += 1;
    }
  }

  return { totalEvents: events.length, counts, popupStats };
}
