"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icon, TileIcon } from "./Icon";
import {
  buildPopupCopy,
  FINAL_LEAVE_TOAST,
  PopupCopy,
  PopupKind,
  RoastPopupModal,
} from "./RoastPopup";
import { ScammerCard } from "./ScammerCard";
import {
  bn,
  getMicroRoast,
  negativeList,
  normalizePhone,
  optText,
  PROGRESS,
  QNUM,
  QUESTIONS,
  trackInfo,
  validBdPhone,
} from "@/lib/funnel-data";
import { getTopic, TOPIC_CATEGORIES, TOPICS } from "@/lib/topics-data";
import type {
  Lead,
  PaymentMethod,
  QuizAnswers,
  ScreenId,
  SeatStatus,
  SiteConfig,
  TopicCategory,
  TopicId,
} from "@/lib/types";

interface FunnelClientProps {
  initialConfig: Omit<SiteConfig, "totalSeats" | "baseEnrolledOffset">;
  initialSeatStatus: SeatStatus;
}

const POPUP_CAP = 2;
const POPUP_COOLDOWN = 3000;
const IDLE_MS = 30000;
const STORAGE_KEY = "ww_lead_uuid";

export function FunnelClient({ initialConfig, initialSeatStatus }: FunnelClientProps) {
  const [config, setConfig] = useState(initialConfig);
  const [seatStatus, setSeatStatus] = useState(initialSeatStatus);
  const [leadId, setLeadId] = useState<string | null>(null);
  const [screen, setScreen] = useState<ScreenId>("landing");
  const [historyStack, setHistoryStack] = useState<ScreenId[]>([]);

  const [categoryFilter, setCategoryFilter] = useState<TopicCategory>("all");
  const [topicId, setTopicId] = useState<TopicId>("wife");
  const [scammerType, setScammerType] = useState<number | null>(null);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [income, setIncome] = useState<number>(60000);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("bKash");
  const [trxInput, setTrxInput] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<Lead["paymentStatus"]>("none");

  const [holdPrice, setHoldPrice] = useState<number>(initialSeatStatus.currentTierPrice);
  const [holdEnd, setHoldEnd] = useState<number>(0);
  const [holdText, setHoldText] = useState<string>("১০:০০");

  const [echoLooped, setEchoLooped] = useState(false);
  const [contactErr, setContactErr] = useState("");
  const [payErr, setPayErr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [microRoast, setMicroRoast] = useState<string | null>(null);

  const [activePopup, setActivePopup] = useState<PopupCopy | null>(null);
  const popupShownRef = useRef<string[]>([]);
  const popupLastAtRef = useRef<number>(0);
  const streakShownRef = useRef<boolean>(false);
  const popupCallbacksRef = useRef<{
    onContinue?: (() => void) | null;
    onLeave?: (() => void) | null;
  }>({});
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hiddenAtRef = useRef<number>(0);
  const backArmedRef = useRef<boolean>(false);

  const topic = getTopic(topicId);

  const showToast = useCallback((msg: string, ms = 2800) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, ms);
  }, []);

  const showMicroRoast = useCallback((msg: string) => {
    setMicroRoast(msg);
    setTimeout(() => {
      setMicroRoast((cur) => (cur === msg ? null : cur));
    }, 2800);
  }, []);

  const logEvent = useCallback(
    (event: string, scr?: string, meta?: Record<string, string | number | boolean>) => {
      fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event,
          leadId,
          screen: scr || screen,
          meta: { topicId, ...meta },
        }),
      }).catch(() => {});
    },
    [leadId, screen, topicId]
  );

  // Restore resumable lead
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlLead = params.get("lead_uuid");
    const savedLead = urlLead || window.localStorage.getItem(STORAGE_KEY);

    fetch(`/api/funnel/state${savedLead ? `?lead_uuid=${encodeURIComponent(savedLead)}` : ""}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.config) setConfig(data.config);
        if (data.seatStatus) setSeatStatus(data.seatStatus);
        if (data.lead) {
          const l = data.lead as Lead;
          setLeadId(l.id);
          window.localStorage.setItem(STORAGE_KEY, l.id);
          if (l.topicId) setTopicId(l.topicId);
          setScammerType(l.scammerType);
          setAnswers(l.answers || {});
          setIncome(l.income || 60000);
          setName(l.name || "");
          setPhone(l.phone || "");
          setMethod(l.method || "bKash");
          setTrxInput(l.trxId || "");
          setPaymentStatus(l.paymentStatus || "none");
          setHoldPrice(l.holdPrice || data.seatStatus.currentTierPrice);
          setHoldEnd(l.holdEnd || 0);
          if (urlLead && l.currentScreen && l.currentScreen !== "landing") {
            setScreen(l.currentScreen);
          }
        }
      })
      .catch(() => {});
    logEvent("landing_view", "landing");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncLead = useCallback(
    async (patch: {
      topicId?: TopicId;
      scammerType?: number | null;
      answers?: QuizAnswers;
      income?: number;
      name?: string;
      phone?: string;
      currentScreen?: ScreenId;
      method?: PaymentMethod;
    }) => {
      try {
        const res = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: leadId ?? undefined,
            topicId,
            ...patch,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { error: data.error as string };
        }
        if (data.lead) {
          const l = data.lead as Lead;
          setLeadId(l.id);
          window.localStorage.setItem(STORAGE_KEY, l.id);
          setHoldPrice(l.holdPrice);
          setHoldEnd(l.holdEnd);
          const url = new URL(window.location.href);
          url.searchParams.set("lead_uuid", l.id);
          window.history.replaceState({}, "", url.toString());
        }
        if (data.seatStatus) setSeatStatus(data.seatStatus);
        return { lead: data.lead as Lead };
      } catch {
        return { error: "নেটওয়ার্ক সমস্যা হয়েছে, আবার চেষ্টা করো।" };
      }
    },
    [leadId, topicId]
  );

  useEffect(() => {
    const update = () => {
      if (!holdEnd) return;
      const diff = Math.max(0, holdEnd - Date.now());
      const m = Math.floor(diff / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setHoldText(`${bn(String(m).padStart(2, "0"))}:${bn(String(s).padStart(2, "0"))}`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [holdEnd]);

  const isDone = screen === "thanks" || paymentStatus === "verified";

  const popupStage = useCallback((): PopupKind => {
    if (screen === "seat" || screen === "payment") return "price";
    if (
      screen === "landing" ||
      screen === "topic-types" ||
      screen === "result" ||
      screen === "q0" ||
      screen === "q1"
    ) {
      return "early";
    }
    return "mid";
  }, [screen]);

  const triggerPopup = useCallback(
    (
      kind: PopupKind,
      onContinue?: (() => void) | null,
      onLeave?: (() => void) | null,
      skipCooldown = false
    ): boolean => {
      if (isDone || activePopup) return false;
      if (kind !== "report-scam") {
        if (popupShownRef.current.length >= POPUP_CAP) return false;
        if (!skipCooldown && Date.now() - popupLastAtRef.current < POPUP_COOLDOWN) return false;
      }
      const copy = buildPopupCopy(kind, popupShownRef.current, answers, seatStatus, topicId);
      if (!copy) return false;
      if (kind !== "report-scam" && popupShownRef.current.includes(copy.id)) return false;

      if (kind !== "report-scam") {
        popupShownRef.current = [...popupShownRef.current, copy.id];
        popupLastAtRef.current = Date.now();
      }
      popupCallbacksRef.current = { onContinue, onLeave };
      setActivePopup(copy);
      logEvent("popup_shown", screen, { popupId: copy.id, kind });
      return true;
    },
    [activePopup, answers, isDone, logEvent, screen, seatStatus, topicId]
  );

  const leaveToHome = useCallback(() => {
    setScreen("landing");
    setHistoryStack([]);
    window.scrollTo({ top: 0 });
  }, []);

  const attemptExit = useCallback(
    (onLeave?: () => void) => {
      if (triggerPopup(popupStage(), null, onLeave)) return;
      if (onLeave) onLeave();
      showToast(FINAL_LEAVE_TOAST, 4200);
    },
    [popupStage, showToast, triggerPopup]
  );

  const resetIdle = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (isDone) return;
    idleTimerRef.current = setTimeout(() => {
      if (isDone || activePopup) return;
      triggerPopup(popupStage(), null, screen === "landing" ? null : leaveToHome);
    }, IDLE_MS);
  }, [activePopup, isDone, leaveToHome, popupStage, screen, triggerPopup]);

  useEffect(() => {
    resetIdle();
    const onActivity = () => {
      if (!activePopup) resetIdle();
    };
    const onMouseOut = (e: MouseEvent) => {
      if (e.relatedTarget || e.clientY > 8) return;
      if (activePopup || isDone) return;
      triggerPopup(popupStage(), null, screen === "landing" ? null : leaveToHome);
    };
    const onVis = () => {
      if (document.hidden) {
        hiddenAtRef.current = Date.now();
        return;
      }
      if (hiddenAtRef.current && Date.now() - hiddenAtRef.current > 3000 && !activePopup && !isDone) {
        triggerPopup(popupStage(), null, screen === "landing" ? null : leaveToHome);
      }
      hiddenAtRef.current = 0;
      resetIdle();
    };

    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity, { passive: true });
    document.addEventListener("mouseout", onMouseOut);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      document.removeEventListener("mouseout", onMouseOut);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [activePopup, isDone, leaveToHome, popupStage, resetIdle, screen, triggerPopup]);

  const armBack = useCallback(() => {
    if (backArmedRef.current) return;
    try {
      window.history.pushState({ funnel: 1 }, "");
      backArmedRef.current = true;
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onPop = () => {
      backArmedRef.current = false;
      if (screen === "landing" || isDone) return;
      if (activePopup) {
        armBack();
        return;
      }
      if (!triggerPopup(popupStage(), armBack, leaveToHome)) {
        leaveToHome();
        showToast(FINAL_LEAVE_TOAST, 4200);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [activePopup, armBack, isDone, leaveToHome, popupStage, screen, showToast, triggerPopup]);

  const go = useCallback(
    (next: ScreenId, extraPatch?: Parameters<typeof syncLead>[0]) => {
      setHistoryStack((prev) => [...prev, screen]);
      setScreen(next);
      window.scrollTo({ top: 0 });
      resetIdle();
      logEvent("screen_view", next);
      syncLead({ currentScreen: next, ...extraPatch });
    },
    [logEvent, resetIdle, screen, syncLead]
  );

  const flowBack = () => {
    if (!historyStack.length) {
      attemptExit(leaveToHome);
      return;
    }
    const prev = historyStack[historyStack.length - 1];
    setHistoryStack((s) => s.slice(0, -1));
    setScreen(prev);
    window.scrollTo({ top: 0 });
  };

  const handlePickTopic = async (selectedTopicId: TopicId) => {
    setTopicId(selectedTopicId);
    setScammerType(null);
    setAnswers({});
    setHoldEnd(Date.now() + 10 * 60 * 1000);
    setHistoryStack(["landing"]);
    setScreen("topic-types");
    armBack();
    resetIdle();
    window.scrollTo({ top: 0 });
    logEvent("topic_picked", "topic-types", { topicId: selectedTopicId });
    await syncLead({ topicId: selectedTopicId, currentScreen: "topic-types", answers: {} });
  };

  const handlePickType = async (idx: number) => {
    setScammerType(idx);
    setHistoryStack((prev) => [...prev, "topic-types"]);
    setScreen("result");
    resetIdle();
    window.scrollTo({ top: 0 });
    logEvent("type_picked", "result", { type: idx });
    await syncLead({ topicId, scammerType: idx, currentScreen: "result" });
  };

  const maybeNegativePopup = (
    qid: keyof QuizAnswers,
    nextAns: QuizAnswers,
    proceed: () => void
  ): boolean => {
    const negs = negativeList(nextAns);
    if (!streakShownRef.current && negs.length >= 2) {
      if (triggerPopup("streak", proceed, leaveToHome, true)) {
        streakShownRef.current = true;
        return true;
      }
      return false;
    }
    if (negs.length === 1) {
      let specific: PopupKind | null = null;
      if (qid === "ai" && nextAns.ai === 3) specific = "ai-fear";
      else if (qid === "laptop" && nextAns.laptop === 3) specific = "no-laptop";
      else if (qid === "hours" && nextAns.hours === 0) specific = "hours-low";
      else if (qid === "interest" && nextAns.interest === 0) specific = "only-wife";
      if (specific && triggerPopup(specific, proceed, leaveToHome, true)) return true;
    }
    return false;
  };

  const nextAfter = (qid: keyof QuizAnswers, optIdx: number): ScreenId => {
    if (qid === "winner") return "q1";
    if (qid === "occupation") return "q3";
    if (qid === "coding") return "q4";
    if (qid === "ai") return "q5";
    if (qid === "goal") return "slider";
    if (qid === "laptop") return optIdx === 3 ? "soft" : "q7";
    if (qid === "hours") return "q8";
    if (qid === "interest") return "contact";
    return "q0";
  };

  const handlePickOption = (qIdx: number, optIdx: number) => {
    const q = QUESTIONS[qIdx];
    if (q.multi) {
      const cur = Array.isArray(answers.pressure) ? [...answers.pressure] : [];
      const at = cur.indexOf(optIdx);
      if (at > -1) cur.splice(at, 1);
      else if (cur.length < q.multi) cur.push(optIdx);
      else {
        showToast("সর্বোচ্চ ২টা — সবচেয়ে বড় চাপ দুটোই বলো");
        return;
      }
      const nextAns = { ...answers, [q.id]: cur };
      setAnswers(nextAns);
      syncLead({ answers: nextAns });
      return;
    }

    const roast = getMicroRoast(q.id, optIdx);
    if (roast) showMicroRoast(roast);

    const nextAns = { ...answers, [q.id]: optIdx };
    setAnswers(nextAns);
    const nextScreen = nextAfter(q.id, optIdx);
    setTimeout(() => {
      if (maybeNegativePopup(q.id, nextAns, () => go(nextScreen, { answers: nextAns }))) return;
      go(nextScreen, { answers: nextAns });
    }, 240);
  };

  const handleSubmitContact = async () => {
    const trimmedName = name.trim();
    const cleanPhone = normalizePhone(phone);
    if (trimmedName.length < 2) {
      setContactErr("নামটা ঠিক করে লিখো তো!");
      return;
    }
    if (!validBdPhone(cleanPhone)) {
      setContactErr("সঠিক WhatsApp নম্বর দাও (কমপক্ষে ১০ ডিজিট, যেমন: 01XXXXXXXXX)।");
      return;
    }
    setContactErr("");
    setSubmitting(true);
    const res = await syncLead({ name: trimmedName, phone: cleanPhone, currentScreen: "seat" });
    setSubmitting(false);
    if (res.error) {
      setContactErr(res.error);
      return;
    }
    logEvent("contact_submitted", "seat");
    setHistoryStack((prev) => [...prev, "contact"]);
    setScreen("seat");
    window.scrollTo({ top: 0 });
  };

  const handleSubmitPayment = async () => {
    const cleanTrx = trxInput.trim().toUpperCase();
    if (cleanTrx.length < 6) {
      setPayErr("সঠিক Transaction ID (কমপক্ষে ৬ অক্ষর) দাও।");
      return;
    }
    if (!leadId) {
      setPayErr("সেশন পাওয়া যায়নি। দয়া করে আবার চেষ্টা করো।");
      return;
    }
    setPayErr("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, method, trxId: cleanTrx }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPayErr(data.error || "পেমেন্ট সাবমিট করা যায়নি।");
        setSubmitting(false);
        return;
      }
      if (data.seatStatus) setSeatStatus(data.seatStatus);
      setPaymentStatus("pending_verification");
      setTrxInput(cleanTrx);
      logEvent("payment_submitted", "thanks", { method });
      setHistoryStack((prev) => [...prev, "payment"]);
      setScreen("thanks");
      window.scrollTo({ top: 0 });
      showToast("তোমার সিট অনুরোধ জমা হয়েছে!");
    } catch {
      setPayErr("নেটওয়ার্ক সমস্যা হয়েছে, আবার চেষ্টা করো।");
    } finally {
      setSubmitting(false);
    }
  };

  const isUnmarried = answers.winner === 3;
  const activePrice = holdEnd > Date.now() ? holdPrice : seatStatus.currentTierPrice;

  const renderMeter = () => {
    const w = answers.winner;
    if (w === undefined) return null;
    const opt = topic.q0Options[w];
    if (!opt?.score) {
      return (
        <div className="meter">
          <div className="row">
            <span className="w">{topic.meterLeftLabel}</span>
            <span>{topic.meterTieText}</span>
            <span className="y">{topic.meterRightLabel}</span>
          </div>
          <div className="bar">
            <i style={{ width: "50%" }} />
          </div>
          <div className="note">ভালো খবর: স্কোর ০–০ থেকে শুরু মানে প্রথম জয়টা ইনকামেই হতে পারে।</div>
        </div>
      );
    }
    const [opp, you] = opt.score;
    const pct = Math.round((opp / (opp + you)) * 100);
    const note =
      opp > you ? topic.meterLoseNote : opp === you ? topic.meterTieNote : topic.meterWinNote;
    return (
      <div className="meter">
        <div className="row">
          <span className="w">
            {topic.meterLeftLabel} {bn(opp)}
          </span>
          <span style={{ color: "var(--muted)", fontSize: 13 }}>{topic.meterTitle}</span>
          <span className="y">
            {topic.meterRightLabel} {bn(you)}
          </span>
        </div>
        <div className="bar">
          <i style={{ width: `${pct}%` }} />
        </div>
        <div className="note">{note}</div>
      </div>
    );
  };

  const renderRefundBox = () => (
    <div className="refund-box">
      <h3>
        <Icon name="shield" /> টাকা ফেরতের গ্যারান্টি
      </h3>
      <p>{config.refundRule}</p>
    </div>
  );

  const renderReportScamLink = () => (
    <button
      type="button"
      className="later-link"
      style={{ color: "#ff8a80", fontSize: 13.5 }}
      onClick={() =>
        triggerPopup(
          "report-scam",
          () => {
            if (screen === "seat") go("payment");
          },
          leaveToHome,
          true
        )
      }
    >
      এটা কি আসলেই স্ক্যাম? এখানে রিপোর্ট করুন
    </button>
  );

  const renderScreenBody = () => {
    if (screen === "topic-types") {
      return (
        <div className="view-anim">
          <span className="badge-tag" style={{ marginTop: 18 }}>
            {topic.title}
          </span>
          <h2 className="qtitle">{topic.typePrompt}</h2>
          <p className="qsub">{topic.typeSub}</p>
          <div className="type-grid" role="group" aria-label={topic.typePrompt}>
            {topic.archetypes.map((t, i) => (
              <button key={t.name} className="type-card" onClick={() => handlePickType(i)}>
                <TileIcon name={t.icon} tile={t.tile} />
                <span>
                  <b>{t.name}</b>
                  <small>{t.shortDesc}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (screen === "result") {
      const archIdx = scammerType ?? 0;
      const t = topic.archetypes[archIdx] ?? topic.archetypes[0];
      return (
        <div className="echo-card type-result view-anim">
          <TileIcon name={t.icon} tile={t.tile} />
          <span className="badge-tag">তোমার রেজাল্ট • {topic.badge}</span>
          <div className="big">তুমি {t.name}।</div>
          <p>{t.result}</p>
          <p style={{ color: "var(--ink)" }}>
            {t.technique} <b>{config.chiefArchitectName}-এর লাইভ সেশনে শেখানো হবে।</b>
          </p>

          <ScammerCard
            topicId={topicId}
            scammerType={archIdx}
            userName={name}
            licenseNum={leadId ? leadId.slice(0, 4).toUpperCase() : "4208"}
          />

          <button className="btn btn-y flow-cta" onClick={() => go("q0")}>
            কৌশলটা জানতে চাই <Icon name="arrow" style={{ width: 19, height: 19 }} />
          </button>
          <p className="note" style={{ marginTop: 12 }}>
            আর কয়েকটা ছোট প্রশ্ন — কৌশলটা তোমার মতো করে সাজাতে। টাইপ করা লাগবে না, ট্যাপ করলেই পরেরটা।
          </p>
        </div>
      );
    }

    if (screen.startsWith("q")) {
      const qIdx = Number(screen.slice(1));
      const q = QUESTIONS[qIdx];

      let title = qIdx === 0 ? topic.q0Title : q.title;
      let sub = qIdx === 0 ? topic.q0Sub : q.sub;
      const options = qIdx === 0 ? topic.q0Options : q.options;

      if (q.id === "coding" && answers.occupation === 4) {
        title = "তোমার বর্তমান স্ট্যাক কোনটা?";
        sub = "স্ক্যামটা আপগ্রেড করতে হলে আগে জানতে হবে এখন কোথায় আছো।";
      }
      if (q.id === "goal" && answers.occupation === 2) sub = "ছাত্র অবস্থায় কোনটা আগে চাও?";
      if (q.id === "interest" && isUnmarried) {
        sub = "মজার গেমের পাশাপাশি আসল ক্যারিয়ার রোডম্যাপও থাকবে।";
      }
      if (q.id === "hours" && answers.laptop === 3) {
        sub = "ল্যাপটপ না থাকলেও সময়ের হিসাবটা লাগবে — সৎ উত্তর দাও।";
      }

      const sel = answers[q.id];
      const multiCount = Array.isArray(sel) ? sel.length : 0;

      return (
        <div className="view-anim">
          <h2 className="qtitle">{title}</h2>
          <p className="qsub">{sub}</p>
          {qIdx === 1 && renderMeter()}
          <div className="answers" role={q.multi ? "group" : "radiogroup"} aria-label={title}>
            {options.map((o, i) => {
              const isSel = q.multi
                ? Array.isArray(sel) && sel.includes(i)
                : sel === i;
              return (
                <button
                  key={o.t}
                  className={`ans${isSel ? " sel" : ""}`}
                  role={q.multi ? "checkbox" : "radio"}
                  aria-checked={isSel}
                  onClick={() => handlePickOption(qIdx, i)}
                >
                  <TileIcon name={o.icon} tile={o.tile} />
                  <span>
                    {o.t}
                    {o.s && <small>{o.s}</small>}
                  </span>
                  <span className="tick">
                    <Icon name="check" />
                  </span>
                </button>
              );
            })}
          </div>
          {q.multi && (
            <button
              className="btn btn-y flow-cta"
              disabled={multiCount === 0}
              onClick={() => go("echo")}
            >
              {multiCount
                ? `এগিয়ে যাও (${bn(multiCount)}টা বেছে নিয়েছো)`
                : "অন্তত ১টা বেছে নাও"}
            </button>
          )}
        </div>
      );
    }

    if (screen === "echo") {
      const pressures = (answers.pressure || []).map((i) => optText("pressure", i));
      const pText = pressures.join(" আর ");
      let scoreLine = "";
      if (isUnmarried) {
        scoreLine = topic.echoUnmarried.replace("{p}", pText);
      } else {
        const s = topic.q0Options[answers.winner ?? 0]?.score;
        scoreLine =
          s && s[0] > s[1]
            ? topic.echoBehind(Number(bn(s[0])) || s[0], Number(bn(s[1])) || s[1], pText)
            : topic.echoOther(pText);
      }
      return (
        <div className="echo-card view-anim">
          <span className="badge-tag">তোমার উত্তর থেকে</span>
          <div className="big">{scoreLine} — ঠিক ধরেছি?</div>
          <p>
            একটা কথা আগেই বলে রাখি: এই চাপটাই লাইভ সেশনের আসল বিষয়। {topic.title}-এর গেম দিয়ে
            শুরু, কিন্তু গল্পটা ওখানেই শেষ না — আরেকটু এগোলেই বুঝবে।
          </p>
          {renderMeter()}
          <div className="btn-row">
            <button className="btn btn-y" onClick={() => go("q2")}>
              হ্যাঁ, একদম
            </button>
            {echoLooped ? (
              <button className="btn btn-g" onClick={() => go("q2")}>
                ঠিক আছে, এগিয়ে যাই
              </button>
            ) : (
              <button
                className="btn btn-g"
                onClick={() => {
                  setEchoLooped(true);
                  setHistoryStack((s) => s.slice(0, -1));
                  setScreen("q1");
                  showToast("আবার বেছে নাও — সর্বোচ্চ ২টা");
                }}
              >
                না, আরেকটা আছে
              </button>
            )}
          </div>
        </div>
      );
    }

    if (screen === "slider") {
      return (
        <div className="view-anim">
          <h2 className="qtitle">মাসে কত ইনকাম হলে পুরো খেলাটার স্কোর বদলাবে?</h2>
          <p className="qsub">
            এটা তোমার লক্ষ্য — কোনো প্রতিশ্রুতি না। সেশনে রোডম্যাপটা এই লক্ষ্য ধরেই সাজানো হবে।
          </p>
          <div className="slider-box">
            <div className="slider-val">৳{bn((income || 60000).toLocaleString("en-IN"))}</div>
            <div className="note">প্রতি মাসে</div>
            <input
              type="range"
              min={20000}
              max={200000}
              step={10000}
              value={income || 60000}
              aria-label="মাসিক ইনকামের লক্ষ্য"
              onChange={(e) => {
                setIncome(Number(e.target.value));
                resetIdle();
              }}
            />
            <div className="slider-scale">
              <span>৳২০,০০০</span>
              <span>৳২,০০,০০০+</span>
            </div>
          </div>
          <button className="btn btn-y flow-cta" onClick={() => go("agenda", { income })}>
            এটাই লক্ষ্য
          </button>
          <button
            className="backlink"
            style={{ display: "block", margin: "6px auto 0" }}
            onClick={() => {
              setIncome(0);
              go("agenda", { income: 0 });
            }}
          >
            এখন বলতে চাই না
          </button>
        </div>
      );
    }

    if (screen === "agenda") {
      const aiLines = [
        "প্রতিদিন AI ব্যবহার করো — তাহলে জানো, খেলাটা বদলে গেছে।",
        "মাঝে মাঝে AI ব্যবহার করো — পুরো শক্তিটা এখনো দেখোনি।",
        "AI এখনো শুরু করোনি — সেশনে দেখবে কোথা থেকে শুরু করতে হয়।",
        "AI কে ভয় পাও? AI তো পাসের বাসার আন্টি না, ওকে জেতা যায়। সেশনে সরাসরি এই ভয়টারই জবাব থাকবে।",
      ];
      return (
        <div className="view-anim">
          <span className="badge-tag" style={{ marginTop: 18 }}>
            একটা কথা বলা হয়নি…
          </span>
          <h2 className="qtitle">{topic.agendaHeadline}</h2>
          <p className="qsub">{aiLines[answers.ai ?? 0]} লাইভ সেশনে যা যা থাকছে:</p>
          <div className="agenda">
            <div className="ag-item">
              <div className="when">
                PART 1<small>মজার অংশ</small>
              </div>
              <div>
                <h3>{topic.part1Title}</h3>
                <p>{topic.part1Desc}</p>
              </div>
            </div>
            <div className="ag-item">
              <div className="when">
                PART 2<small>আসল কথা</small>
              </div>
              <div>
                <h3>AI যুগে ডেভেলপারদের রোডম্যাপ</h3>
                <p>
                  {config.chiefArchitectName} ({config.chiefArchitectTitle}) সরাসরি বলবেন — AI আসার
                  পর প্রোগ্রামিং শেখা এখনো লাভজনক কিনা, কোন স্কিল টিকবে, কোথা থেকে শুরু করবে।
                </p>
              </div>
            </div>
            <div className="ag-item">
              <div className="when">
                BONUS<small>আমন্ত্রণ</small>
              </div>
              <div>
                <h3>প্রোগ্রামিং বুটক্যাম্পের আমন্ত্রণ</h3>
                <p>
                  তোমার ট্র্যাক অনুযায়ী বুটক্যাম্পের রোডম্যাপ। এটা বোনাস —{" "}
                  <b style={{ color: "var(--ink)" }}>
                    বুটক্যাম্প আলাদা প্রোগ্রাম, যোগ দেওয়া সম্পূর্ণ ঐচ্ছিক।
                  </b>
                </p>
              </div>
            </div>
          </div>
          <button className="btn btn-y flow-cta" onClick={() => go("q6")}>
            আসল খেলাটা দেখাও <Icon name="arrow" style={{ width: 19, height: 19 }} />
          </button>
        </div>
      );
    }

    if (screen === "soft") {
      return (
        <div className="echo-card view-anim">
          <span className="badge-tag">সমস্যা নেই</span>
          <div className="big">ফোন দিয়েই পুরো সেশন দেখা যাবে।</div>
          <p>
            মজা বাদ — ফোন দিয়েই পুরো লাইভ সেশন দেখা যাবে। প্রোগ্রামিং বুটক্যাম্পে যোগ দিলে তখন
            ল্যাপটপ/পিসি লাগবে, সেটা সেশনেই পরিষ্কার করে বলা হবে। এখনই কেনার দরকার নেই, এটা কোনো
            dead end না।
          </p>
          <button className="btn btn-y flow-cta" onClick={() => go("q7")}>
            ঠিক আছে, এগিয়ে যাই
          </button>
        </div>
      );
    }

    if (screen === "contact") {
      return (
        <div className="view-anim">
          <h2 className="qtitle">প্রায় শেষ — সিটটা কার নামে রাখবো?</h2>
          <p className="qsub">নাম আর WhatsApp নম্বর দাও। সিটের হিসাব আর ক্লাসের লিংক এই নম্বরেই যাবে।</p>
          <div className="field">
            <label htmlFor="f-name">তোমার নাম</label>
            <input
              id="f-name"
              type="text"
              placeholder="যেমন: রাফি হাসান"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="f-phone">WhatsApp নম্বর</label>
            <input
              id="f-phone"
              type="tel"
              inputMode="numeric"
              placeholder="01XXXXXXXXX"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="err">{contactErr}</div>
          <button className="btn btn-y flow-cta" disabled={submitting} onClick={handleSubmitContact}>
            {submitting ? "সেভ হচ্ছে…" : "আমার সিট দেখাও"}{" "}
            <Icon name="arrow" style={{ width: 19, height: 19 }} />
          </button>
          <div className="trustline">
            <Icon name="shield" />
            <span>
              সিট কনফার্মেশন আর ক্লাসের লিংক WhatsApp-এ যাবে। স্প্যাম নয় — যেকোনো সময় STOP লিখে
              বন্ধ করা যাবে। সাপোর্ট WhatsApp: <b>{config.supportWhatsapp}</b>
            </span>
          </div>
        </div>
      );
    }

    if (screen === "seat") {
      const t = trackInfo(answers.coding);
      const first = name ? name.split(" ")[0] : "বন্ধু";
      const pressures = (answers.pressure || []).map((i) => optText("pressure", i)).join(" আর ");
      const goal = optText("goal", answers.goal);
      const pct = Math.round((seatStatus.enrolled / seatStatus.totalSeats) * 100);

      return (
        <div className="view-anim">
          <span className="badge-tag" style={{ marginTop: 18 }}>
            আসল কথাটা — পেমেন্টের আগেই সব পরিষ্কার
          </span>
          <h2 className="qtitle">হ্যাঁ, তুমি স্ক্যাম হয়েছো, {first}। কিন্তু ভালো স্ক্যামটা।</h2>
          <p className="qsub">
            শুরুতে বলেছিলাম “{topic.title}” নিয়ে খেলা হবে — সেটা Part 1-এ থাকছেই। সাথে Part 2-এ আসল
            খেলা: AI যুগে প্রোগ্রামিং শিখে ইনকামে জেতা। পেমেন্টের আগে পুরো ছবিটা দেখে নাও, তারপর
            সিদ্ধান্ত তোমার।
          </p>
          <span className="track-badge">{t.en}</span>
          <h3 style={{ fontSize: 22, margin: "12px 0 4px" }}>তোমার ট্র্যাক: {t.name}</h3>
          <p className="qsub">{t.line}</p>
          {renderMeter()}

          <div className="card">
            <h3 style={{ margin: "0 0 8px" }}>৳{bn(activePrice)}-এ তুমি যা পাচ্ছো</h3>
            <ul style={{ color: "var(--muted)", paddingLeft: 18, margin: 0 }}>
              <li>
                <b style={{ color: "var(--ink)" }}>{config.chiefArchitectName}-এর লাইভ সেশন</b> —{" "}
                {config.sessionDate}, {config.sessionTime} ({config.recordingPolicy})
              </li>
              <li>Part 1: {topic.part1Title} (তোমার টাইপ অনুযায়ী)</li>
              <li>Part 2: AI যুগে ডেভেলপারদের রোডম্যাপ, সরাসরি প্রশ্নের সুযোগসহ</li>
              {t.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
              {pressures && (
                <li>
                  তোমার চাপ ({pressures}) আর লক্ষ্য ({goal}) ধরে সরাসরি প্রশ্নের সুযোগ
                </li>
              )}
              <li>Part 3: প্রোগ্রামিং বুটক্যাম্পের রোডম্যাপ ও আমন্ত্রণ</li>
            </ul>
            <p style={{ color: "var(--muted)", margin: "12px 0 0" }}>
              <b style={{ color: "var(--ink)" }}>
                বুটক্যাম্প আলাদা প্রোগ্রাম, যোগ দেওয়া সম্পূর্ণ ঐচ্ছিক
              </b>{" "}
              — কোনো বাধ্যবাধকতা নেই। {config.bootcampInfo}।
            </p>
          </div>

          {renderRefundBox()}

          <div className="seat-grid">
            <div className="seat-stat">
              <b>
                {bn(seatStatus.enrolled)} / {bn(seatStatus.totalSeats)}
              </b>
              <span>ইতিমধ্যে ভর্তি</span>
            </div>
            <div className="seat-stat">
              <b>{bn(seatStatus.seatsLeft)}টি</b>
              <span>মোট সিট বাকি</span>
            </div>
            <div className="seat-stat">
              <b style={{ color: "var(--yellow)" }}>{bn(seatStatus.tierLeft)}টি</b>
              <span>৳{bn(seatStatus.currentTierPrice)} দামে বাকি</span>
            </div>
          </div>
          <div className="seatbar" role="img" aria-label="সিট ভর্তির অগ্রগতি">
            <i style={{ width: `${pct}%` }} />
          </div>

          <div className="summary-card" style={{ marginTop: 16 }}>
            <div className="row">
              <span>তোমার ধাপ</span>
              <b>
                সিট {seatStatus.tierRangeBn} — {seatStatus.tierLabel}
              </b>
            </div>
            <div className="row">
              <span>তোমার দাম (ধরে রাখা)</span>
              <b style={{ color: "var(--yellow)", fontSize: 20 }}>৳{bn(activePrice)}</b>
            </div>
            {seatStatus.nextTierPrice && (
              <div className="row">
                <span>পরের ধাপের দাম</span>
                <b>৳{bn(seatStatus.nextTierPrice)}</b>
              </div>
            )}
            <div className="row">
              <span>দাম ধরে রাখা বাকি</span>
              <b>{holdText}</b>
            </div>
          </div>

          <button
            className="btn btn-y flow-cta"
            style={{ fontSize: 19, padding: 16 }}
            onClick={() => go("payment")}
          >
            সব বুঝে ৳{bn(activePrice)} দিয়ে সিট কনফার্ম করি
          </button>
          <button className="later-link" onClick={() => attemptExit(leaveToHome)}>
            এখন না, পরে করবো
          </button>
          {renderReportScamLink()}
        </div>
      );
    }

    if (screen === "payment") {
      const isBkash = method === "bKash";
      const payNum = isBkash ? config.bkashNumber : config.nagadNumber;
      return (
        <div className="view-anim">
          <h2 className="qtitle">সিট কনফার্ম করো — ৳{bn(activePrice)}</h2>
          <p className="qsub">
            কোনো লুকানো চার্জ নেই। দাম ধরে রাখা বাকি{" "}
            <b style={{ color: "var(--yellow)" }}>{holdText}</b>
          </p>

          <div className="summary-card">
            <div className="row">
              <span>{config.sessionTitle}</span>
              <b>৳{bn(activePrice)}</b>
            </div>
            <div className="row">
              <span>টপিক</span>
              <b>{topic.title}</b>
            </div>
            <div className="row">
              <span>ধাপ</span>
              <b>
                সিট {seatStatus.tierRangeBn} ({seatStatus.tierLabel})
              </b>
            </div>
            <div className="row">
              <span>নাম / WhatsApp</span>
              <b>
                {name} • {phone}
              </b>
            </div>
            <div className="row">
              <span>
                <b>সর্বমোট</b>
              </span>
              <b style={{ fontSize: 20, color: "var(--yellow)" }}>৳{bn(activePrice)}</b>
            </div>
          </div>

          {renderRefundBox()}

          <h3 style={{ margin: "22px 0 2px" }}>পেমেন্ট মেথড বেছে নাও</h3>
          <button
            className="pay-opt"
            role="radio"
            aria-checked={isBkash}
            onClick={() => setMethod("bKash")}
          >
            <span className="pay-logo" style={{ background: "var(--pink)" }}>
              b
            </span>
            <span>
              <b>bKash</b>
              <br />
              <span style={{ color: "var(--muted)", fontSize: 14 }}>
                Send Money করে Transaction ID (TrxID) বসাও
              </span>
            </span>
          </button>
          <button
            className="pay-opt"
            role="radio"
            aria-checked={!isBkash}
            onClick={() => setMethod("Nagad")}
          >
            <span className="pay-logo" style={{ background: "var(--orange)" }}>
              N
            </span>
            <span>
              <b>Nagad</b>
              <br />
              <span style={{ color: "var(--muted)", fontSize: 14 }}>
                Send Money করে Transaction ID (TrxID) বসাও
              </span>
            </span>
          </button>

          <div className="pay-num">
            <div style={{ color: "var(--muted)", fontSize: 13.5 }}>
              নিচের {method} নম্বরে ৳{bn(activePrice)} Send Money করো:
            </div>
            <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 12 }}>
              <b>{payNum}</b>
              <button
                type="button"
                className="btn btn-g"
                style={{ minHeight: 36, padding: "6px 12px", fontSize: 13 }}
                onClick={() => {
                  navigator.clipboard?.writeText(payNum);
                  showToast("নম্বর কপি হয়েছে!");
                }}
              >
                কপি
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="p-trx">{method} Transaction ID (TrxID)</label>
            <input
              id="p-trx"
              type="text"
              placeholder="যেমন: 9HXXXXXXX"
              style={{ textTransform: "uppercase" }}
              value={trxInput}
              onChange={(e) => setTrxInput(e.target.value)}
            />
            <p className="note" style={{ marginTop: 6 }}>
              পেমেন্টের SMS-এ পাওয়া TrxID বসাও, টিম যাচাই করে WhatsApp-এ কনফার্ম করবে।
            </p>
          </div>
          <div className="err">{payErr}</div>

          <button
            className="btn btn-pink"
            style={{ background: isBkash ? "var(--pink)" : "var(--orange)" }}
            disabled={submitting}
            onClick={handleSubmitPayment}
          >
            {submitting ? "যাচাই হচ্ছে…" : `পেমেন্ট সাবমিট করো — ৳${bn(activePrice)}`}
          </button>
          <button className="later-link" onClick={() => attemptExit(leaveToHome)}>
            এখন না, পরে করবো
          </button>
          {renderReportScamLink()}

          <div className="trust">
            <span>
              <Icon name="shield" /> নিরাপদ পেমেন্ট
            </span>
            <span>পেমেন্টের পর WhatsApp গ্রুপের লিংক</span>
            <span>ভালো না লাগলে ৭ দিনে টাকা ফেরত</span>
          </div>
        </div>
      );
    }

    // thanks screen
    const t = trackInfo(answers.coding);
    const archIdx = scammerType ?? 0;
    const arch = topic.archetypes[archIdx] ?? topic.archetypes[0];
    const first = name ? name.split(" ")[0] : "বন্ধু";
    const shareText = encodeURIComponent(
      `তুমি কোন ধরনের scammer? আমি “${topic.title}” ট্র্যাকে ${arch.name} (${arch.licenseTag})। ৳${bn(activePrice)}-এর লাইভ সেশনে গেম + AI রোডম্যাপ থাকছে — ভালো না লাগলে টাকা ফেরত!`
    );
    const shareUrl =
      typeof window !== "undefined" ? encodeURIComponent(window.location.origin) : "";

    return (
      <div className="view-anim">
        <div style={{ textAlign: "center", paddingTop: 14 }}>
          <div className="success-ic">
            <Icon name="check" />
          </div>
          <h2 className="qtitle">সিট বুকিং জমা হয়েছে, {first}!</h2>
          <p className="qsub" style={{ maxWidth: "48ch", marginLeft: "auto", marginRight: "auto" }}>
            তুমি <b>{t.name}</b> ট্র্যাকে, ৳{bn(activePrice)} ধাপে সিট বুক করেছো (TrxID:{" "}
            <b>{trxInput}</b>)। টিম যাচাই করে <b style={{ color: "var(--ink)" }}>{phone}</b>{" "}
            নম্বরে WhatsApp কনফার্মেশন পাঠাবে।
          </p>
        </div>

        <ScammerCard
          topicId={topicId}
          scammerType={archIdx}
          userName={name}
          licenseNum={leadId ? leadId.slice(0, 4).toUpperCase() : "4208"}
        />

        <div style={{ display: "grid", gap: 10, marginTop: 8 }}>
          <div className="step">
            <b className="n">১</b>
            <div>
              <b>WhatsApp গ্রুপে জয়েন করো</b>
              <p>ক্লাসের লিংক, সময়সূচি আর সব আপডেট ওখানেই।</p>
            </div>
          </div>
          <div className="step">
            <b className="n">২</b>
            <div>
              <b>লাইভ সেশনের জন্য তৈরি থাকো</b>
              <p>
                {config.sessionDate}, {config.sessionTime} — {topic.part1Title}, AI রোডম্যাপ,
                বুটক্যাম্প আমন্ত্রণ।
              </p>
            </div>
          </div>
          <div className="step">
            <b className="n">৩</b>
            <div>
              <b>বন্ধুকে চ্যালেঞ্জ দাও</b>
              <p>ও কোন ধরনের scammer, সেটা ও নিজেও জানে না। তোমার লাইসেন্স কার্ডটা শেয়ার করে দাও!</p>
            </div>
          </div>
        </div>

        <a
          className="btn btn-green"
          style={{ marginTop: 18 }}
          href={config.whatsappGroupLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp গ্রুপে জয়েন করো
        </a>
        <div className="share-row">
          <a
            className="btn btn-g"
            target="_blank"
            rel="noopener noreferrer"
            href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
          >
            WhatsApp-এ শেয়ার
          </a>
          <a
            className="btn btn-g"
            target="_blank"
            rel="noopener noreferrer"
            href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}&quote=${shareText}`}
          >
            Facebook-এ শেয়ার
          </a>
        </div>
        <button className="backlink" style={{ display: "block", margin: "14px auto 0" }} onClick={leaveToHome}>
          হোমে ফিরে যাও
        </button>
      </div>
    );
  };

  const pct = PROGRESS[screen] ?? 0;
  const qNum = QNUM[screen];
  let metaLeft = "";
  if (qNum) metaLeft = `প্রশ্ন ${bn(qNum)} / ১০`;
  else if (screen === "topic-types") metaLeft = "তোমার স্টাইল";
  else if (screen === "result") metaLeft = "তোমার টাইপ";
  else if (["echo", "agenda", "soft", "slider"].includes(screen)) metaLeft = "এক মুহূর্ত";
  else if (screen === "contact") metaLeft = "প্রায় শেষ";
  else if (screen === "seat") metaLeft = "আসল কথাটা";
  else if (screen === "payment") metaLeft = "পেমেন্ট";
  else if (screen === "thanks") metaLeft = "সম্পন্ন";

  const visibleTopics =
    categoryFilter === "all"
      ? TOPICS
      : TOPICS.filter((t) => t.category === categoryFilter);

  return (
    <>
      {screen === "landing" ? (
        <div className="wrap view-anim">
          <nav>
            <Link href="/" className="logo">
              বউয়ের সাথে <em>জিতুন</em>
              <small>৳{bn(seatStatus.currentTierPrice)} LIVE SESSION</small>
            </Link>
          </nav>
          <div className="landing">
            <div className="landing-grid">
              <div>
                <span className="pill">
                  <span className="dot" /> সৎ উত্তর দাও — আমরা কিন্তু আসলেই শেখাবো।
                </span>
                <h1>
                  তুমি কোন <span className="hl">‘স্ক্যামিং’</span> শিখে জিততে চাও?
                </h1>
                <p className="sub">
                  নিচের ৮টা টপিকের যেকোনো একটা বেছে নাও —{" "}
                  <b>তোমার চয়েস অনুযায়ী পুরো কুইজ আর জিতার কৌশল বদলে যাবে।</b>
                </p>
              </div>
              <div className="hero-media">
                <Image
                  src="/images/hero-wife-win.jpg"
                  alt="ডার্ক-হিউমর স্ক্যামিং লাইভ সেশন"
                  width={1200}
                  height={800}
                  priority
                  sizes="(max-width: 820px) 100vw, 420px"
                />
              </div>
            </div>

            <div className="cat-tabs" role="tablist" aria-label="টপিক ক্যাটাগরি">
              {TOPIC_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={categoryFilter === c.id}
                  className={`cat-tab${categoryFilter === c.id ? " active" : ""}`}
                  onClick={() => setCategoryFilter(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="topic-grid" role="group" aria-label="টপিক বেছে নাও">
              {visibleTopics.map((t) => (
                <button
                  key={t.id}
                  className="topic-card"
                  onClick={() => handlePickTopic(t.id)}
                >
                  <TileIcon name={t.icon} tile={t.tile} />
                  <div>
                    <div className="topic-meta-row">
                      <span className="topic-badge">{t.badge}</span>
                      <span className="topic-pop">{t.popularity}</span>
                    </div>
                    <b>{t.title}</b>
                    <small>{t.shortHook}</small>
                  </div>
                </button>
              ))}
            </div>

            <div className="landing-foot">
              <span>
                {config.chiefArchitectName}-এর লাইভ সেশন • {config.sessionDate}
              </span>
              <span>
                <b style={{ color: "var(--yellow)" }}>৳{bn(seatStatus.currentTierPrice)}</b> থেকে
                শুরু ({bn(seatStatus.tierLeft)}টি সিট বাকি)
              </span>
              <span className="refund-badge">
                <Icon name="shield" /> সেশন ভালো না লাগলে টাকা ফেরত — লিখিত গ্যারান্টি
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="wrap">
          <div className="flowwrap">
            <div className="flow-top">
              <button className="backlink" onClick={flowBack}>
                <Icon name="back" style={{ width: 17, height: 17 }} />{" "}
                <span>{historyStack.length ? "আগের ধাপ" : "হোমে ফিরে যাও"}</span>
              </button>
              {holdEnd > 0 && screen !== "thanks" && (
                <span className="hold-chip">
                  <Icon name="clock" /> ৳{bn(activePrice)} ধরে রাখা হয়েছে • {holdText}
                </span>
              )}
            </div>
            <div
              className="progress"
              role="progressbar"
              aria-label="অগ্রগতি"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
            >
              <i style={{ width: `${pct}%`, background: topic.accentHex }} />
            </div>
            <div className="qmeta">
              <span>{metaLeft}</span>
              <span>গল্পের {bn(pct)}%</span>
            </div>
            {renderScreenBody()}
          </div>
        </div>
      )}

      <footer className="site-footer">
        <div className="wrap site-footer-inner">
          <span>© ২০২৬ বউয়ের সাথে জিতুন লাইভ সেশন</span>
          <div className="site-footer-links">
            <Link href="/refund-policy">রিফান্ড পলিসি</Link>
            <Link href="/terms">শর্তাবলী</Link>
            <Link href="/privacy">প্রাইভেসি</Link>
            <Link href="/admin">টিম অ্যাডমিন</Link>
          </div>
        </div>
      </footer>

      <RoastPopupModal
        copy={activePopup}
        onStay={() => {
          setActivePopup(null);
          popupCallbacksRef.current = {};
          resetIdle();
        }}
        onContinue={() => {
          const pid = activePopup?.id;
          const fn = popupCallbacksRef.current.onContinue;
          setActivePopup(null);
          popupCallbacksRef.current = {};
          if (pid) logEvent("popup_continued", screen, { popupId: pid });
          resetIdle();
          if (fn) fn();
        }}
        onLeave={() => {
          const pid = activePopup?.id;
          const fn = popupCallbacksRef.current.onLeave;
          setActivePopup(null);
          popupCallbacksRef.current = {};
          if (pid) logEvent("popup_left", screen, { popupId: pid });
          if (fn) fn();
          showToast(FINAL_LEAVE_TOAST, 4200);
        }}
      />

      {microRoast && (
        <div className="micro-roast" role="status">
          <b>রিঅ্যাকশন</b>
          {microRoast}
        </div>
      )}

      {toastMsg && (
        <div className="toast" role="status">
          {toastMsg}
        </div>
      )}
    </>
  );
}
