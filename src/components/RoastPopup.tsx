"use client";

import React, { useEffect, useRef } from "react";
import { Icon } from "./Icon";
import { bn, negativeList } from "@/lib/funnel-data";
import { getTopic } from "@/lib/topics-data";
import type { QuizAnswers, SeatStatus, TopicId } from "@/lib/types";

export type PopupKind =
  | "early"
  | "mid"
  | "price"
  | "streak"
  | "no-laptop"
  | "ai-fear"
  | "hours-low"
  | "only-wife"
  | "report-scam";

export interface PopupCopy {
  id: string;
  icon: string;
  tile: string;
  title: string;
  sub: string;
  cont: string;
  leave: string;
}

export const FINAL_LEAVE_TOAST = "ঠিক আছে যাও। আজও স্কোর অপরিবর্তিত থাকলো!";

export function buildPopupCopy(
  kind: PopupKind,
  shownIds: string[],
  answers: QuizAnswers,
  seatStatus: SeatStatus,
  topicId: TopicId = "wife"
): PopupCopy | null {
  const topic = getTopic(topicId);
  const winnerIdx = answers.winner;
  const winnerScore =
    winnerIdx !== undefined && winnerIdx !== 3
      ? topic.q0Options[winnerIdx]?.score ?? null
      : null;

  if (kind === "report-scam") {
    return {
      id: "report-scam",
      icon: "shield",
      tile: "t-y",
      title: "বাহ! আমাদের স্ক্যাম ধরতে এসে নিজেই ৳" + bn(seatStatus.currentTierPrice) + "-এর ফানেলের ভেতর ঢুকে গেছেন!",
      sub: "টপিক যা-ই হোক, সেশনের Part 1-এ ডার্ক-হিউমর গেম আর Part 2-এ আসল AI ও প্রোগ্রামিং রোডম্যাপ থাকবেই। আর ভালো না লাগলে ৭ দিনে ১০০% টাকা ফেরত — লিখিত গ্যারান্টি। এখন বলুন, রিপোর্ট করবেন নাকি সিট নেবেন?",
      cont: `সিটটাই নিই (৳${bn(seatStatus.currentTierPrice)})`,
      leave: "আসলেই বেরিয়ে যাই",
    };
  }

  if (kind === "early") {
    if (!shownIds.includes("exit-muri")) {
      return {
        id: "exit-muri",
        icon: "store",
        tile: "t-o",
        title: topic.exitEarlyTitle,
        sub: topic.exitEarlySub,
        cont: "না, স্ক্যামার হয়েই থাকবো",
        leave: topic.exitEarlyLeave,
      };
    }
    return {
      id: "exit-early-alt",
      icon: "flame",
      tile: "t-p",
      title: "এত তাড়াতাড়ি হার মানলে জিতবে কেমনে?",
      sub: "গল্পটা তো শুরুই হয়নি। একটা প্রশ্নের উত্তর দাও, তারপর সিদ্ধান্ত নাও।",
      cont: "ঠিক আছে, থাকছি",
      leave: "না, বেরিয়ে যাই",
    };
  }

  if (kind === "mid") {
    if (winnerScore && winnerScore[0] > winnerScore[1] && !shownIds.includes("exit-mid-score")) {
      return {
        id: "exit-mid-score",
        icon: "trophy",
        tile: "t-p",
        title: `${topic.meterLeftLabel} ${bn(winnerScore[0])}–${bn(winnerScore[1])} তে এগিয়ে, আর তুমি মাঠ ছেড়ে পালাচ্ছো?`,
        sub: "স্কোর বদলানোর গল্পটা অর্ধেক শুনে যাচ্ছো। বাকিটা শুনতে আর কয়েকটা ট্যাপই লাগবে।",
        cont: "না, মাঠে থাকছি",
        leave: "পালাচ্ছি — বেরিয়ে যাই",
      };
    }
    return {
      id: "exit-mid-alt",
      icon: "moon",
      tile: "t-y",
      title: "স্ক্যামাররা মাঝপথে পালায় না, তারা reveal পর্যন্ত থাকে।",
      sub: "আসল কথাটা এখনো বলাই হয়নি। আরেকটু থাকো — তারপর নিজেই বুঝবে কেন আটকে রেখেছিলাম।",
      cont: "reveal পর্যন্ত থাকছি",
      leave: "না, বেরিয়ে যাই",
    };
  }

  if (kind === "price") {
    const nextText = seatStatus.nextTierPrice
      ? ` এই ধাপের সিট শেষ হলে দাম ৳${bn(seatStatus.nextTierPrice)}।`
      : "";
    return {
      id: "exit-price",
      icon: "wallet",
      tile: "t-y",
      title: `${bn(seatStatus.currentTierPrice)} টাকায় ভয়? মুড়ির ঠোঙা কিনতেও এর বেশি লাগে।`,
      sub: `আর ভালো না লাগলে টাকা ফেরত — লিখিত। সেশন শেষের ৭ দিনের মধ্যে, কোনো প্রশ্ন ছাড়া, একই bKash/Nagad নম্বরে।${nextText}`,
      cont: "ঠিক আছে, সিটটা নিই",
      leave: "তবু বেরিয়ে যাই",
    };
  }

  if (kind === "streak") {
    const negs = negativeList(answers);
    return {
      id: "negative-streak",
      icon: "moon",
      tile: "t-o",
      title: "ল্যাপটপ নাই, সময় নাই, ইচ্ছাও নাই — তুমি তো পুরা retired scammer!",
      sub: `তোমার উত্তরগুলো বলছে: ${negs.length ? negs.join(", ") : "সবকিছুতেই না"}। তবু শোনো — লাইভ সেশনে ফোন দিয়েই আসা যায়, আর ভালো না লাগলে টাকা ফেরত। retired হওয়ার আগে একবার শুনে যাও।`,
      cont: "না, retired না — এগিয়ে যাই",
      leave: "হ্যাঁ, retired — বেরিয়ে যাই",
    };
  }

  if (kind === "no-laptop") {
    return {
      id: "no-laptop",
      icon: "laptop",
      tile: "t-o",
      title: "ল্যাপটপ নাই? ফোন দিয়ে স্ক্যাম শিখবে নাকি?",
      sub: "মজা বাদ — ফোন দিয়েই লাইভ সেশনে আসা যাবে। বুটক্যাম্পে গেলে তখন ল্যাপটপ লাগবে, এখন না। এটা কোনো dead end না।",
      cont: "ফোন দিয়েই আসবো",
      leave: "না, বেরিয়ে যাই",
    };
  }

  if (kind === "ai-fear") {
    return {
      id: "ai-fear",
      icon: "robot",
      tile: "t-p",
      title: "AI কে ভয় পাও? AI তো পাসের বাসার আন্টি না, ওকে জেতা যায়।",
      sub: "সেশনে সরাসরি এই ভয়টারই জবাব থাকবে — কোন কাজ AI নেবে, কোনটা তোমারই থাকবে।",
      cont: "জবাবটা শুনতে চাই",
      leave: "না, বেরিয়ে যাই",
    };
  }

  if (kind === "hours-low") {
    return {
      id: "hours-low",
      icon: "clock",
      tile: "t-o",
      title: "দিনে ১ ঘণ্টাও নাই? মুড়ি বিক্রির ব্যবসা কি এতই জমজমাট?",
      sub: "ঠিক আছে, রোডম্যাপটা তোমার সময় ধরেই সাজানো হবে — কম সময়ে কোনটা আগে শিখলে লাভ, সেটাই সেশনে বলা হবে।",
      cont: "কম সময়েই এগিয়ে যাই",
      leave: "না, বেরিয়ে যাই",
    };
  }

  if (kind === "only-wife") {
    return {
      id: "only-wife-game",
      icon: "wallet",
      tile: "t-p",
      title: "শুধু মজা করলেই হবে? পকেট খালি থাকলে কেউ দাম দেবে না।",
      sub: `গেমটা থাকছেই, কিন্তু সেশনের আসল অংশটা ইনকামের খেলা। দুটোই শুনে যাও — দাম একই ৳${bn(seatStatus.currentTierPrice)}, ভালো না লাগলে ফেরত।`,
      cont: "দুটোই শুনবো",
      leave: "না, বেরিয়ে যাই",
    };
  }

  return null;
}

export function RoastPopupModal({
  copy,
  onStay,
  onContinue,
  onLeave,
}: {
  copy: PopupCopy | null;
  onStay: () => void;
  onContinue: () => void;
  onLeave: () => void;
}) {
  const continueRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!copy) return;
    const t = setTimeout(() => continueRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onStay();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [copy, onStay]);

  if (!copy) return null;

  return (
    <div
      className="popup-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onStay();
      }}
    >
      <div className="popup-card" role="dialog" aria-modal="true" aria-labelledby="popup-title">
        <button className="popup-close" onClick={onStay} aria-label="বন্ধ করো, এখানেই থাকছি">
          ✕
        </button>
        <div className={`popup-tile ${copy.tile}`}>
          <Icon name={copy.icon} />
        </div>
        <h2 id="popup-title">{copy.title}</h2>
        <p>{copy.sub}</p>
        <button ref={continueRef} className="btn btn-y" onClick={onContinue}>
          {copy.cont}
        </button>
        <button className="btn btn-g" onClick={onLeave}>
          {copy.leave}
        </button>
      </div>
    </div>
  );
}
