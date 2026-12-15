import type { SeatStatus, SiteConfig, TierRule } from "./types";

export const TIER_RULES: TierRule[] = [
  { minSeat: 1, maxSeat: 50, price: 99, label: "প্রথম ৫০ জন", rangeBn: "১–৫০" },
  { minSeat: 51, maxSeat: 150, price: 199, label: "পরবর্তী ১০০ জন", rangeBn: "৫১–১৫০" },
  { minSeat: 151, maxSeat: 200, price: 399, label: "তৃতীয় ধাপ", rangeBn: "১৫১–২০০" },
  { minSeat: 201, maxSeat: 250, price: 499, label: "শেষ ৫০ জন", rangeBn: "২০১–২৫০" },
];

export function calculateSeatStatus(
  verifiedCount: number,
  pendingCount: number,
  config: SiteConfig
): SeatStatus {
  const totalSeats = config.totalSeats || 250;
  const enrolled = Math.min(totalSeats, config.baseEnrolledOffset + verifiedCount);
  const nextSeatNumber = Math.min(totalSeats, enrolled + 1);
  const seatsLeft = Math.max(0, totalSeats - enrolled);

  let activeTierIndex = TIER_RULES.findIndex(
    (t) => nextSeatNumber >= t.minSeat && nextSeatNumber <= t.maxSeat
  );
  if (activeTierIndex === -1) activeTierIndex = TIER_RULES.length - 1;

  const activeTier = TIER_RULES[activeTierIndex];
  const nextTier = TIER_RULES[activeTierIndex + 1] ?? null;
  const tierLeft = Math.max(0, Math.min(totalSeats, activeTier.maxSeat) - enrolled);

  return {
    totalSeats,
    enrolled,
    pendingCount,
    seatsLeft,
    currentTierPrice: activeTier.price,
    nextTierPrice: nextTier ? nextTier.price : null,
    tierLeft,
    tierRangeBn: activeTier.rangeBn,
    tierLabel: activeTier.label,
    tiers: TIER_RULES,
  };
}
