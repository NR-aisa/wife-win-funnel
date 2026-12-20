import type { LeadScoreTag, QuizAnswers, ScreenId } from "./types";

export const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

export function bn(n: number | string): string {
  return String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

export interface ScammerTypeInfo {
  name: string;
  shortDesc: string;
  icon: string;
  tile: string;
  result: string;
  technique: string;
}

export const TYPES: ScammerTypeInfo[] = [
  {
    name: "আবেগী স্ক্যামার",
    shortDesc: "বউ রাগ করলেই “সরি” বলে ফেলো — তারপর নিজেই বুঝো না কেন বললে",
    icon: "heart",
    tile: "t-p",
    result:
      "তুমি তর্কে হারো আবেগে — বউয়ের মুখ দেখলেই যুক্তি গলে যায়, “সরি” নিজে নিজে বেরিয়ে আসে।",
    technique:
      "তোমার টাইপের জন্য কৌশলটা আলাদা: আবেগ থামিয়ে timing ধরতে হবে — কোন মুহূর্তে কী বললে স্কোর বদলায়।",
  },
  {
    name: "যুক্তিবাদী স্ক্যামার",
    shortDesc: "তর্কে ডেটা আর লজিক সাজাও — তবু শেষে হারো, লজিকসহ",
    icon: "scale",
    tile: "t-y",
    result:
      "তুমি তর্কে হারো লজিকসহ — সব যুক্তি ঠিক, তবু রায় তোমার বিপক্ষে। কারণ বাসার আদালতে লজিকই একমাত্র আইন না।",
    technique:
      "তোমার টাইপের জন্য কৌশলটা আলাদা: যুক্তি সাজানোর আগে মাঠটা বুঝতে হবে — কোন খেলায় আসলে পয়েন্ট ওঠে।",
  },
  {
    name: "নীরব ঘাতক",
    shortDesc: "চুপ করে থাকো, মনে মনে জেতো — বাইরে স্কোর অন্য কথা বলে",
    icon: "moon",
    tile: "t-g",
    result:
      "তুমি তর্কে হারো চুপ করে থেকে — মনে মনে সব জবাব রেডি, মুখে একটাও আসে না। নীরবতা এখানে শক্তি না, surrender।",
    technique:
      "তোমার টাইপের জন্য কৌশলটা আলাদা: কম কথা, কিন্তু ঠিক কথাটা ঠিক সময়ে — নীরবতাকে অস্ত্র বানানোর উপায়।",
  },
  {
    name: "নাটকীয় স্ক্যামার",
    shortDesc: "একটা কথা থেকে পুরো সিনেমা — ইন্টারভ্যাল পর্যন্ত টেকো না",
    icon: "spark",
    tile: "t-o",
    result:
      "তুমি তর্কে হারো নাটকে — ছোট কথা বড় সিনেমা হয়, তারপর নিজের সিনেমাতেই নিজে হারো।",
    technique:
      "তোমার টাইপের জন্য কৌশলটা আলাদা: নাটক কমিয়ে পাঞ্চলাইন বাড়াতে হবে — এক লাইনে ম্যাচ ঘোরানোর কৌশল।",
  },
];

export interface QuestionOption {
  t: string;
  s?: string;
  icon: string;
  tile: string;
  score?: [number, number] | null;
}

export interface QuestionDef {
  id: keyof QuizAnswers;
  title: string;
  sub: string;
  multi?: number;
  options: QuestionOption[];
}

export const QUESTIONS: QuestionDef[] = [
  {
    id: "winner",
    title: "বউয়ের সাথে তর্কে সাধারণত কে জেতে?",
    sub: "সত্যি বলো — এখানে কেউ বিচার করবে না।",
    options: [
      { t: "বউ", s: "প্রায় প্রতিবারই", icon: "trophy", tile: "t-p", score: [3, 0] },
      { t: "আমি", s: "আমিই শেষ কথা", icon: "spark", tile: "t-y", score: [1, 2] },
      { t: "ড্র", s: "দুজনেই জেতে, দুজনেই হারে", icon: "scale", tile: "t-g", score: [1, 1] },
      { t: "এখনো বিয়ে করিনি", s: "ম্যাচ এখনো শুরু হয়নি", icon: "heart", tile: "t-o", score: null },
    ],
  },
  {
    id: "pressure",
    title: "আসল চাপটা কোথায় বেশি?",
    sub: "সর্বোচ্চ ২টা বেছে নাও — যেগুলো রাতে ঘুমাতে দেয় না।",
    multi: 2,
    options: [
      { t: "ইনকাম", s: "মাস শেষে টাকা থাকে না", icon: "wallet", tile: "t-y" },
      { t: "চাকরি", s: "নিরাপত্তা আর প্রমোশন", icon: "briefcase", tile: "t-p" },
      { t: "ফ্রিল্যান্সিং ক্লায়েন্ট", s: "কাজ পাওয়াই কঠিন", icon: "globe", tile: "t-g" },
      { t: "AI এসে কাজ খেয়ে ফেলবে", s: "ভবিষ্যৎ নিয়ে ভয়", icon: "robot", tile: "t-o" },
    ],
  },
  {
    id: "occupation",
    title: "তুমি এখন কী করো?",
    sub: "সেশনটা তোমার অবস্থা অনুযায়ী সাজাতে।",
    options: [
      { t: "চাকরি", icon: "briefcase", tile: "t-y" },
      { t: "ব্যবসা", icon: "store", tile: "t-p" },
      { t: "ছাত্র", icon: "book", tile: "t-g" },
      { t: "ফ্রিল্যান্সার", icon: "globe", tile: "t-o" },
      { t: "ডেভেলপার", icon: "code", tile: "t-y" },
    ],
  },
  {
    id: "coding",
    title: "প্রোগ্রামিং আগে করেছো?",
    sub: "মিথ্যা বললে লাভ নেই — ট্র্যাকটা তোমারই।",
    options: [
      { t: "একদম না", s: "শূন্য থেকে শুরু", icon: "spark", tile: "t-y" },
      { t: "HTML-CSS অল্প", s: "টুকটাক জানি", icon: "code", tile: "t-p" },
      { t: "JavaScript / React", s: "কোড লিখি নিয়মিত", icon: "rocket", tile: "t-g" },
      { t: "WordPress", s: "সাইট বানাই", icon: "globe", tile: "t-o" },
      { t: "অন্য ভাষা", s: "Python / PHP / অন্য কিছু", icon: "laptop", tile: "t-y" },
    ],
  },
  {
    id: "ai",
    title: "স্ক্যামাররা এখন AI দিয়ে স্ক্যাম করে। তুমি?",
    sub: "ChatGPT, Claude — যেকোনোটা। পিছিয়ে থাকবে কেন?",
    options: [
      { t: "প্রতিদিন ব্যবহার করি", s: "কাজের অংশ হয়ে গেছে", icon: "robot", tile: "t-y" },
      { t: "মাঝে মাঝে", s: "দরকার পড়লে", icon: "spark", tile: "t-p" },
      { t: "শুনেছি, ব্যবহার করিনি", s: "শুরু করা হয়নি", icon: "chat", tile: "t-g" },
      { t: "ভয় লাগে", s: "আমার কাজটাই যাবে নাকি", icon: "shield", tile: "t-o" },
    ],
  },
  {
    id: "goal",
    title: "৬ মাস পর নিজেকে কোথায় দেখতে চাও?",
    sub: "একটা বেছে নাও — সবচেয়ে বড়টা।",
    options: [
      { t: "ভালো চাকরি", icon: "briefcase", tile: "t-y" },
      { t: "ফ্রিল্যান্সিং ইনকাম", icon: "globe", tile: "t-p" },
      { t: "নিজের প্রোডাক্ট", icon: "rocket", tile: "t-g" },
      { t: "বর্তমান কাজে প্রমোশন", icon: "target", tile: "t-o" },
    ],
  },
  {
    id: "laptop",
    title: "ল্যাপটপ / পিসি আছে?",
    sub: "প্র্যাকটিসের জন্য জানা দরকার।",
    options: [
      { t: "আছে", s: "নিজের", icon: "laptop", tile: "t-y" },
      { t: "শেয়ার করে ব্যবহার করি", s: "বাসা/অফিসেরটা", icon: "users", tile: "t-p" },
      { t: "কিনবো", s: "পরিকল্পনা আছে", icon: "wallet", tile: "t-g" },
      { t: "নেই", s: "এখনো নেই", icon: "chat", tile: "t-o" },
    ],
  },
  {
    id: "hours",
    title: "প্রতিদিন কত ঘণ্টা শিখতে পারবে?",
    sub: "সৎ উত্তর দাও — রোডম্যাপটা সেভাবেই বানানো হবে।",
    options: [
      { t: "১ ঘণ্টার কম", icon: "clock", tile: "t-o" },
      { t: "১–২ ঘণ্টা", icon: "clock", tile: "t-y" },
      { t: "৩–৪ ঘণ্টা", icon: "rocket", tile: "t-p" },
      { t: "৫+ ঘণ্টা", s: "পুরোদমে", icon: "target", tile: "t-g" },
    ],
  },
  {
    id: "interest",
    title: "লাইভ সেশনে কোনটা বেশি শুনতে চাও?",
    sub: "দুটোই থাকবে — তোমার আগ্রহটা জানতে চাই।",
    options: [
      { t: "বউয়ের সাথে জেতার গেম", s: "মজাটাই আগে", icon: "trophy", tile: "t-p" },
      { t: "AI যুগে ডেভেলপারদের ভবিষ্যৎ", s: "আসল কথাটা", icon: "robot", tile: "t-y" },
      { t: "দুটোই", s: "হাসিও, রোডম্যাপও", icon: "spark", tile: "t-g" },
    ],
  },
];

export const PROGRESS: Record<ScreenId, number> = {
  landing: 0,
  "topic-types": 5,
  result: 10,
  q0: 16,
  q1: 21,
  echo: 25,
  q2: 32,
  q3: 40,
  q4: 46,
  q5: 52,
  slider: 58,
  agenda: 75,
  q6: 80,
  soft: 83,
  q7: 87,
  q8: 91,
  contact: 95,
  seat: 100,
  payment: 100,
  thanks: 100,
};

export const QNUM: Partial<Record<ScreenId, number>> = {
  q0: 2,
  q1: 3,
  q2: 4,
  q3: 5,
  q4: 6,
  q5: 7,
  q6: 8,
  q7: 9,
  q8: 10,
};

export function optText(qid: keyof QuizAnswers, idx?: number): string {
  if (idx === undefined) return "—";
  const q = QUESTIONS.find((x) => x.id === qid);
  return q?.options[idx]?.t ?? "—";
}

export interface TrackInfo {
  name: string;
  en: string;
  line: string;
  bullets: string[];
}

export function trackInfo(coding?: number): TrackInfo {
  if (coding === 0 || coding === undefined) {
    return {
      name: "Beginner",
      en: "BEGINNER TRACK",
      line: "শূন্য থেকে শুরু — সেশনে তোমার জন্য থাকবে একদম গোড়া থেকে রোডম্যাপ: কোন ভাষা, কোন ক্রমে, কতদিনে।",
      bullets: [
        "প্রোগ্রামিং শুরুর সঠিক ক্রম — ভুল জায়গা থেকে শুরু করে সময় নষ্ট নয়",
        "AI টুল দিয়ে শেখা ত্বরান্বিত করার উপায়",
        "বুটক্যাম্পে Beginner ট্র্যাকে কী কী থাকবে",
      ],
    };
  }
  if (coding === 2 || coding === 4) {
    return {
      name: "Developer Upgrade",
      en: "DEVELOPER UPGRADE",
      line: "তুমি ইতিমধ্যে কোড লেখো — সেশনে তোমার জন্য থাকবে AI যুগে টিকে থাকা আর রেট বাড়ানোর কৌশল।",
      bullets: [
        "AI-সহ ডেভেলপমেন্ট ওয়ার্কফ্লো — কোন কাজ AI-কে, কোনটা নিজের",
        "আর্কিটেকচার ও সিস্টেম ডিজাইনে আপগ্রেডের পথ",
        "বুটক্যাম্পে Developer Upgrade ট্র্যাকের বিস্তারিত",
      ],
    };
  }
  return {
    name: "Career Switcher",
    en: "CAREER SWITCHER",
    line: "কিছুটা ভিত্তি আছে — সেশনে দেখবে এই ভিত্তি থেকে পূর্ণাঙ্গ ডেভেলপার হওয়ার সবচেয়ে ছোট রাস্তা।",
    bullets: [
      "HTML-CSS/WordPress থেকে JavaScript-এ যাওয়ার রোডম্যাপ",
      "ফ্রিল্যান্সিং/চাকরির জন্য পোর্টফোলিও সাজানোর দিকনির্দেশনা",
      "বুটক্যাম্পে Career Switcher ট্র্যাকে কী কী থাকবে",
    ],
  };
}

export function computeLeadScore(answers: QuizAnswers): {
  tag: LeadScoreTag;
  why: string;
} {
  const { laptop, hours, interest, ai } = answers;
  if (laptop === 3 || hours === 0 || interest === 0) {
    return {
      tag: "Entertainment-only",
      why: "ল্যাপটপ নেই / সময় কম / শুধু গেমে আগ্রহ — সেশন রিমাইন্ডারই যথেষ্ট, বুটক্যাম্প পুশ নয়।",
    };
  }
  if (laptop === 0 && (hours ?? 0) >= 2 && (ai === 0 || ai === 1 || interest === 2)) {
    return {
      tag: "Hot lead",
      why: "ল্যাপটপ আছে + দিনে ৩+ ঘণ্টা + AI/রোডম্যাপে আগ্রহ — WhatsApp-এ সবার আগে ফলো-আপ।",
    };
  }
  return {
    tag: "Warm lead",
    why: "ল্যাপটপ আছে/শেয়ার/কিনবে + দিনে ১–২ ঘণ্টা — সেশনের পর নার্চার ফলো-আপ।",
  };
}

export function negativeList(answers: QuizAnswers): string[] {
  const list: string[] = [];
  if (answers.ai === 3) list.push("AI-তে ভয়");
  else if (answers.ai === 2) list.push("AI শুরুই করোনি");
  if (answers.laptop === 3) list.push("ল্যাপটপ নাই");
  if (answers.hours === 0) list.push("দিনে ১ ঘণ্টাও নাই");
  if (answers.interest === 0) list.push("শুধু বউ-জেতার গেমেই আগ্রহ");
  return list;
}

export function normalizePhone(p: string): string {
  const ascii = (p || "").replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
  let clean = ascii.replace(/[\s\-()]/g, "");
  if (clean.startsWith("+880")) clean = "0" + clean.slice(4);
  else if (clean.startsWith("880")) clean = "0" + clean.slice(3);
  return clean;
}

export function validBdPhone(p: string): boolean {
  const clean = normalizePhone(p);
  return /^\+?\d{10,15}$/.test(clean);
}

export function getMicroRoast(qid: keyof QuizAnswers, optIdx: number): string | null {
  if (qid === "winner" && optIdx === 0) return "হারতে হারতে অভ্যাস হয়ে গেছে, তাই না?";
  if (qid === "winner" && optIdx === 1) return "কনফিডেন্স ভালো! দেখি কতক্ষণ টেকে।";
  if (qid === "coding" && optIdx === 0) return "একদম ফ্রেশ! শূন্য থেকে শুরু করা সবচেয়ে মজার।";
  if (qid === "ai" && optIdx === 3) return "AI-কে ভয়? ও তো আর পাসের বাসার আন্টি না!";
  if (qid === "ai" && optIdx === 0) return "প্রো ইউজার! এবার AI-কে দিয়ে ইনকাম করানোর পালা।";
  if (qid === "laptop" && optIdx === 3) return "ফোনে রিলস দেখে দেখে ক্যারিয়ার হবে না — চলো দেখা যাক।";
  if (qid === "hours" && optIdx === 0) return "১ ঘণ্টার কম? রিলস স্ক্রল করতে তো দিনে ৩ ঘণ্টা ঠিকই বের হয়!";
  if (qid === "hours" && optIdx === 3) return "৫+ ঘণ্টা! এই ডেডিকেশন থাকলে ৬ মাসে গেম চেঞ্জ হবে।";
  if (qid === "interest" && optIdx === 0) return "শুধু মজা খুঁজছো? আসল খেলাটা দেখলে মত বদলাবে!";
  return null;
}
