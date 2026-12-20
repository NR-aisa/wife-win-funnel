"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { bn } from "@/lib/funnel-data";
import { getTopic, TOPICS } from "@/lib/topics-data";
import type { Lead, PaymentStatus, SeatStatus, SiteConfig } from "@/lib/types";

interface AnalyticsSummary {
  totalEvents: number;
  counts: Record<string, number>;
  popupStats: Record<string, { shown: number; continued: number; left: number }>;
}

export function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [authErr, setAuthErr] = useState("");
  const [tab, setTab] = useState<"leads" | "config" | "analytics">("leads");

  const [leads, setLeads] = useState<Lead[]>([]);
  const [seatStatus, setSeatStatus] = useState<SeatStatus | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [config, setConfig] = useState<SiteConfig | null>(null);

  const [scoreFilter, setScoreFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [topicFilter, setTopicFilter] = useState<string>("all");
  const [toast, setToast] = useState<string | null>(null);
  const [savingConfig, setSavingConfig] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const loadData = useCallback(async () => {
    const [leadsRes, cfgRes] = await Promise.all([
      fetch("/api/admin/leads"),
      fetch("/api/admin/config"),
    ]);
    if (leadsRes.status === 401 || cfgRes.status === 401) {
      setAuthenticated(false);
      return;
    }
    const leadsData = await leadsRes.json();
    const cfgData = await cfgRes.json();
    setLeads(leadsData.leads || []);
    setSeatStatus(leadsData.seatStatus || null);
    setAnalytics(leadsData.analytics || null);
    setConfig(cfgData.config || null);
    setAuthenticated(true);
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated) {
          loadData();
        } else {
          setAuthenticated(false);
        }
      })
      .catch(() => setAuthenticated(false));
  }, [loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setAuthErr("ভুল পাসওয়ার্ড");
      return;
    }
    setPassword("");
    await loadData();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const updateLeadStatus = async (leadId: string, paymentStatus: PaymentStatus) => {
    const res = await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, paymentStatus }),
    });
    if (!res.ok) {
      showToast("আপডেট করা যায়নি");
      return;
    }
    const data = await res.json();
    setLeads((prev) => prev.map((l) => (l.id === leadId ? data.lead : l)));
    if (data.seatStatus) setSeatStatus(data.seatStatus);
    showToast(paymentStatus === "verified" ? "TrxID অ্যাপ্রুভ হয়েছে" : "স্ট্যাটাস আপডেট হয়েছে");
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setSavingConfig(true);
    const res = await fetch("/api/admin/config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    setSavingConfig(false);
    if (!res.ok) {
      showToast("কনফিগ সেভ হয়নি");
      return;
    }
    const data = await res.json();
    setConfig(data.config);
    if (data.seatStatus) setSeatStatus(data.seatStatus);
    showToast("সাইট কনফিগ সেভ হয়েছে!");
  };

  if (authenticated === null) {
    return (
      <main className="wrap" style={{ padding: "60px 20px", textAlign: "center" }}>
        <p style={{ color: "var(--muted)" }}>লোড হচ্ছে…</p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="wrap" style={{ maxWidth: 420, padding: "60px 20px" }}>
        <Link href="/" className="backlink">
          ← ফানেলে ফিরে যাও
        </Link>
        <div className="card" style={{ marginTop: 14 }}>
          <h1 style={{ fontSize: 28, margin: "0 0 6px" }}>টিম অ্যাডমিন লগইন</h1>
          <p className="note" style={{ margin: "0 0 16px" }}>
            লিড CRM, TrxID ভেরিফিকেশন এবং লাইভ সেশন কনফিগ ম্যানেজ করতে পাসওয়ার্ড দিন।
          </p>
          <form onSubmit={handleLogin}>
            <div className="field">
              <label htmlFor="admin-pass">অ্যাডমিন পাসওয়ার্ড</label>
              <input
                id="admin-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoFocus
              />
            </div>
            <div className="err">{authErr}</div>
            <button type="submit" className="btn btn-y flow-cta">
              লগইন করো
            </button>
          </form>
        </div>
      </main>
    );
  }

  const filteredLeads = leads.filter((l) => {
    if (scoreFilter !== "all" && l.leadScore !== scoreFilter) return false;
    if (statusFilter !== "all" && l.paymentStatus !== statusFilter) return false;
    if (topicFilter !== "all" && (l.topicId || "wife") !== topicFilter) return false;
    return true;
  });

  const hotCount = leads.filter((l) => l.leadScore === "Hot lead").length;
  const pendingCount = leads.filter((l) => l.paymentStatus === "pending_verification").length;

  return (
    <main className="wrap" style={{ padding: "24px 20px 64px" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <Link href="/" className="backlink">
            ← লাইভ সাইট দেখো
          </Link>
          <h1 style={{ fontSize: 32, margin: "4px 0 0" }}>Wife-Win Funnel Admin</h1>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-g" onClick={loadData}>
            রিফ্রেশ
          </button>
          <button className="btn btn-g" onClick={handleLogout}>
            লগআউট
          </button>
        </div>
      </div>

      {seatStatus && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 12,
            marginBottom: 22,
          }}
        >
          <div className="seat-stat">
            <b>
              {bn(seatStatus.enrolled)} / {bn(seatStatus.totalSeats)}
            </b>
            <span>ভেরিফায়েড সিট</span>
          </div>
          <div className="seat-stat">
            <b style={{ color: "var(--yellow)" }}>৳{bn(seatStatus.currentTierPrice)}</b>
            <span>বর্তমান ধাপ ({seatStatus.tierLeft}টি বাকি)</span>
          </div>
          <div className="seat-stat">
            <b style={{ color: "var(--pink2)" }}>{bn(pendingCount)}</b>
            <span>অপেক্ষমাণ TrxID</span>
          </div>
          <div className="seat-stat">
            <b style={{ color: "var(--green)" }}>{bn(hotCount)}</b>
            <span>Hot Bootcamp Leads</span>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
        <button
          className={`btn ${tab === "leads" ? "btn-y" : "btn-g"}`}
          onClick={() => setTab("leads")}
        >
          লিড ও TrxID ({leads.length})
        </button>
        <button
          className={`btn ${tab === "config" ? "btn-y" : "btn-g"}`}
          onClick={() => setTab("config")}
        >
          সাইট কনফিগ
        </button>
        <button
          className={`btn ${tab === "analytics" ? "btn-y" : "btn-g"}`}
          onClick={() => setTab("analytics")}
        >
          অ্যানালিটিক্স
        </button>
      </div>

      {tab === "leads" && (
        <div className="card">
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
            <div className="field" style={{ marginTop: 0, minWidth: 180 }}>
              <label htmlFor="f-score">লিড স্কোর</label>
              <select
                id="f-score"
                value={scoreFilter}
                onChange={(e) => setScoreFilter(e.target.value)}
              >
                <option value="all">সব স্কোর</option>
                <option value="Hot lead">Hot lead</option>
                <option value="Warm lead">Warm lead</option>
                <option value="Entertainment-only">Entertainment-only</option>
              </select>
            </div>
            <div className="field" style={{ marginTop: 0, minWidth: 200 }}>
              <label htmlFor="f-status">পেমেন্ট স্ট্যাটাস</label>
              <select
                id="f-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">সব স্ট্যাটাস</option>
                <option value="pending_verification">Pending Verification</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
                <option value="none">Not Paid Yet</option>
              </select>
            </div>
            <div className="field" style={{ marginTop: 0, minWidth: 220 }}>
              <label htmlFor="f-topic">টপিক</label>
              <select
                id="f-topic"
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
              >
                <option value="all">সব টপিক (৮)</option>
                {TOPICS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredLeads.length === 0 ? (
            <p style={{ color: "var(--muted)" }}>এখনো কোনো ম্যাচিং লিড নেই।</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--line)", textAlign: "left" }}>
                    <th style={{ padding: "10px 8px" }}>নাম ও WhatsApp</th>
                    <th style={{ padding: "10px 8px" }}>স্কোর ও ট্র্যাক</th>
                    <th style={{ padding: "10px 8px" }}>টাইপ / ধাপ</th>
                    <th style={{ padding: "10px 8px" }}>পেমেন্ট / TrxID</th>
                    <th style={{ padding: "10px 8px" }}>অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.map((l) => {
                    const scoreCls =
                      l.leadScore === "Hot lead"
                        ? "score-hot"
                        : l.leadScore === "Warm lead"
                          ? "score-warm"
                          : "score-ent";
                    const waLink = l.phone
                      ? `https://wa.me/88${l.phone.replace(/^0/, "0")}`
                      : null;
                    return (
                      <tr key={l.id} style={{ borderBottom: "1px solid var(--line)" }}>
                        <td style={{ padding: "10px 8px" }}>
                          <b>{l.name || "—"}</b>
                          <div className="note">{l.phone || "ফোন দেয়নি"}</div>
                          {waLink && (
                            <a
                              href={waLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: "var(--green)", fontSize: 12.5 }}
                            >
                              WhatsApp-এ মেসেজ →
                            </a>
                          )}
                        </td>
                        <td style={{ padding: "10px 8px" }}>
                          <span className={`score-tag ${scoreCls}`}>{l.leadScore}</span>
                          <div className="note" style={{ marginTop: 4 }}>
                            {l.track}
                          </div>
                        </td>
                        <td style={{ padding: "10px 8px" }}>
                          <div style={{ fontSize: 12, color: "var(--yellow)", fontWeight: 700 }}>
                            {getTopic(l.topicId).title}
                          </div>
                          <div>
                            {l.scammerType !== null
                              ? getTopic(l.topicId).archetypes[l.scammerType]?.name ?? "—"
                              : "—"}
                          </div>
                          <div className="note">স্ক্রিন: {l.currentScreen}</div>
                        </td>
                        <td style={{ padding: "10px 8px" }}>
                          <div>
                            {l.trxId ? (
                              <>
                                <b>{l.method}</b> • <code>{l.trxId}</code> (৳{l.holdPrice})
                              </>
                            ) : (
                              <span className="note">পেমেন্ট করেনি</span>
                            )}
                          </div>
                          <div className="note">স্ট্যাটাস: {l.paymentStatus}</div>
                        </td>
                        <td style={{ padding: "10px 8px" }}>
                          {l.trxId && (
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              <button
                                className="btn btn-green"
                                style={{
                                  width: "auto",
                                  minHeight: 34,
                                  padding: "6px 10px",
                                  fontSize: 12.5,
                                }}
                                onClick={() => updateLeadStatus(l.id, "verified")}
                              >
                                Approve
                              </button>
                              <button
                                className="btn btn-g"
                                style={{ minHeight: 34, padding: "6px 10px", fontSize: 12.5 }}
                                onClick={() => updateLeadStatus(l.id, "rejected")}
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "config" && config && (
        <form className="card" onSubmit={handleSaveConfig}>
          <h2 style={{ marginTop: 0 }}>লাইভ সেশন ও পেমেন্ট কনফিগারেশন</h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: 14,
            }}
          >
            <div className="field">
              <label>সেশনের নাম</label>
              <input
                value={config.sessionTitle}
                onChange={(e) => setConfig({ ...config, sessionTitle: e.target.value })}
              />
            </div>
            <div className="field">
              <label>লাইভ সেশনের তারিখ</label>
              <input
                value={config.sessionDate}
                onChange={(e) => setConfig({ ...config, sessionDate: e.target.value })}
              />
            </div>
            <div className="field">
              <label>সময়</label>
              <input
                value={config.sessionTime}
                onChange={(e) => setConfig({ ...config, sessionTime: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Chief Architect নাম</label>
              <input
                value={config.chiefArchitectName}
                onChange={(e) => setConfig({ ...config, chiefArchitectName: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Chief Architect পদবি</label>
              <input
                value={config.chiefArchitectTitle}
                onChange={(e) => setConfig({ ...config, chiefArchitectTitle: e.target.value })}
              />
            </div>
            <div className="field">
              <label>bKash নম্বর</label>
              <input
                value={config.bkashNumber}
                onChange={(e) => setConfig({ ...config, bkashNumber: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Nagad নম্বর</label>
              <input
                value={config.nagadNumber}
                onChange={(e) => setConfig({ ...config, nagadNumber: e.target.value })}
              />
            </div>
            <div className="field">
              <label>সাপোর্ট WhatsApp নম্বর</label>
              <input
                value={config.supportWhatsapp}
                onChange={(e) => setConfig({ ...config, supportWhatsapp: e.target.value })}
              />
            </div>
            <div className="field">
              <label>WhatsApp গ্রুপ লিংক</label>
              <input
                value={config.whatsappGroupLink}
                onChange={(e) => setConfig({ ...config, whatsappGroupLink: e.target.value })}
              />
            </div>
            <div className="field">
              <label>মোট সিট</label>
              <input
                type="number"
                value={config.totalSeats}
                onChange={(e) => setConfig({ ...config, totalSeats: Number(e.target.value) })}
              />
            </div>
            <div className="field">
              <label>বেস এনরোল্ড অফসেট</label>
              <input
                type="number"
                value={config.baseEnrolledOffset}
                onChange={(e) =>
                  setConfig({ ...config, baseEnrolledOffset: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div className="field">
            <label>রেকর্ডিং নীতি</label>
            <input
              value={config.recordingPolicy}
              onChange={(e) => setConfig({ ...config, recordingPolicy: e.target.value })}
            />
          </div>
          <div className="field">
            <label>বুটক্যাম্প নোট</label>
            <input
              value={config.bootcampInfo}
              onChange={(e) => setConfig({ ...config, bootcampInfo: e.target.value })}
            />
          </div>
          <div className="field">
            <label>রিফান্ড গ্যারান্টি টেক্সট</label>
            <textarea
              rows={3}
              value={config.refundRule}
              onChange={(e) => setConfig({ ...config, refundRule: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-y flow-cta" disabled={savingConfig}>
            {savingConfig ? "সেভ হচ্ছে…" : "কনফিগারেশন সেভ করো"}
          </button>
        </form>
      )}

      {tab === "analytics" && analytics && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>ফানেল ও পপআপ পারফরম্যান্স</h2>
          <p className="note">মোট রেকর্ডকৃত ইভেন্ট: {analytics.totalEvents}</p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: 10,
              margin: "16px 0 24px",
            }}
          >
            {Object.entries(analytics.counts).map(([ev, cnt]) => (
              <div key={ev} className="seat-stat">
                <b>{cnt}</b>
                <span>{ev}</span>
              </div>
            ))}
          </div>

          <h3 style={{ marginTop: 24 }}>টপিক অনুযায়ী পারফরম্যান্স</h3>
          <div style={{ overflowX: "auto", marginBottom: 24 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--line)", textAlign: "left" }}>
                  <th style={{ padding: "8px" }}>টপিক</th>
                  <th style={{ padding: "8px" }}>মোট লিড</th>
                  <th style={{ padding: "8px" }}>Hot Leads</th>
                  <th style={{ padding: "8px" }}>Verified / Pending</th>
                </tr>
              </thead>
              <tbody>
                {TOPICS.map((t) => {
                  const tLeads = leads.filter((l) => (l.topicId || "wife") === t.id);
                  const tHot = tLeads.filter((l) => l.leadScore === "Hot lead").length;
                  const tPaid = tLeads.filter(
                    (l) => l.paymentStatus === "verified" || l.paymentStatus === "pending_verification"
                  ).length;
                  return (
                    <tr key={t.id} style={{ borderBottom: "1px solid var(--line)" }}>
                      <td style={{ padding: "8px" }}>
                        <b>{t.title}</b>
                      </td>
                      <td style={{ padding: "8px" }}>{tLeads.length}</td>
                      <td style={{ padding: "8px" }}>{tHot}</td>
                      <td style={{ padding: "8px" }}>{tPaid}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h3>রোস্ট পপআপ কার্যকারিতা</h3>
          {Object.keys(analytics.popupStats).length === 0 ? (
            <p className="note">এখনো কোনো পপআপ ডেটা জমা হয়নি।</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--line)", textAlign: "left" }}>
                  <th style={{ padding: "8px" }}>Popup ID</th>
                  <th style={{ padding: "8px" }}>Shown</th>
                  <th style={{ padding: "8px" }}>Continued</th>
                  <th style={{ padding: "8px" }}>Left</th>
                  <th style={{ padding: "8px" }}>Continue Rate</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(analytics.popupStats).map(([pid, st]) => {
                  const rate = st.shown ? Math.round((st.continued / st.shown) * 100) : 0;
                  return (
                    <tr key={pid} style={{ borderBottom: "1px solid var(--line)" }}>
                      <td style={{ padding: "8px" }}>
                        <code>{pid}</code>
                      </td>
                      <td style={{ padding: "8px" }}>{st.shown}</td>
                      <td style={{ padding: "8px" }}>{st.continued}</td>
                      <td style={{ padding: "8px" }}>{st.left}</td>
                      <td style={{ padding: "8px" }}>
                        <b>{rate}%</b>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
