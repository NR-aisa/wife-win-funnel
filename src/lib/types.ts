export type TopicId =
  | "wife"
  | "husband"
  | "course"
  | "aunty"
  | "boss"
  | "unemployed"
  | "client"
  | "marriage";

export type TopicCategory = "all" | "family" | "career" | "money";

export type ScreenId =
  | "landing"
  | "topic-types"
  | "result"
  | "q0"
  | "q1"
  | "echo"
  | "q2"
  | "q3"
  | "q4"
  | "q5"
  | "slider"
  | "agenda"
  | "q6"
  | "soft"
  | "q7"
  | "q8"
  | "contact"
  | "seat"
  | "payment"
  | "thanks";

export type PaymentMethod = "bKash" | "Nagad";
export type PaymentStatus = "none" | "pending_verification" | "verified" | "rejected";
export type LeadScoreTag = "Hot lead" | "Warm lead" | "Entertainment-only";

export interface QuizAnswers {
  winner?: number;
  pressure?: number[];
  occupation?: number;
  coding?: number;
  ai?: number;
  goal?: number;
  laptop?: number;
  hours?: number;
  interest?: number;
}

export interface Lead {
  id: string;
  topicId: TopicId;
  scammerType: number | null;
  answers: QuizAnswers;
  income: number;
  name: string;
  phone: string;
  track: string;
  leadScore: LeadScoreTag;
  leadScoreReason: string;
  currentScreen: ScreenId;
  holdPrice: number;
  holdEnd: number;
  method: PaymentMethod;
  trxId: string;
  paymentStatus: PaymentStatus;
  createdAt: number;
  updatedAt: number;
}

export interface TierRule {
  minSeat: number;
  maxSeat: number;
  price: number;
  label: string;
  rangeBn: string;
}

export interface SeatStatus {
  totalSeats: number;
  enrolled: number;
  pendingCount: number;
  seatsLeft: number;
  currentTierPrice: number;
  nextTierPrice: number | null;
  tierLeft: number;
  tierRangeBn: string;
  tierLabel: string;
  tiers: TierRule[];
}

export interface SiteConfig {
  sessionTitle: string;
  sessionDate: string;
  sessionTime: string;
  recordingPolicy: string;
  chiefArchitectName: string;
  chiefArchitectTitle: string;
  bootcampInfo: string;
  bkashNumber: string;
  nagadNumber: string;
  whatsappGroupLink: string;
  supportWhatsapp: string;
  refundRule: string;
  totalSeats: number;
  baseEnrolledOffset: number;
}

export interface AnalyticsEvent {
  id: string;
  leadId?: string;
  event: string;
  screen?: string;
  meta?: Record<string, string | number | boolean>;
  createdAt: number;
}
