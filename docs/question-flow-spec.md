# Wife-win ৳99 — interactive question flow spec (build-ready draft)

Prepared 2026-12-15 from the corrected funnel idea + Algonova pattern study.
Status: draft for review. Tier seat counts, live date, Chief Architect
name/photo and payment route are still unconfirmed — marked [CONFIRM].
Update later 2026-12-15: the built preview now starts with the
“তুমি কোন ধরনের scammer?” gradual-reveal landing and exit/negative-answer
popups (research sections 10–11), which supersede the bridge-screen entry
below. The question screens, branching, echo, scoring and edge cases in
this spec remain the build reference for the WordPress version.

## Principle (Algonova skeleton, our upgrades)

Keep: one question per screen, big tap cards, auto-advance, progress %,
hard qualifier late, WhatsApp contact last.
Fix what made theirs static: echo answers back with humor, real branching,
a personalized result card before payment, proof between blocks, soft
landing instead of dead ends, trust line at the WhatsApp field.

## Screens

0. **Bridge** (after clicking "৳99-এ সিট বুক করুন")
   - "সিট বুক করার আগে ৬০ সেকেন্ডে ৮টা প্রশ্ন — আপনার জন্য লাইভ
     সেশনটা সাজাতে। আপনার দাম এই সময়ে ধরে রাখা হয়েছে।"
   - Starts price-hold timer [CONFIRM: 10 min?]. Progress 0%.

1. **বউয়ের সাথে তর্কে সাধারণত কে জেতে?**
   বউ / আমি / ড্র / এখনো বিয়ে করিনি
   - Wife-vs-you meter appears: বউ ৩–০, আমি ২–১, ড্র ১–১,
     unmarried = "ম্যাচ এখনো শুরু হয়নি".
   - Branch: unmarried → later copy swaps wife jokes for
     "বাসায় / অফিসে তর্কে কে জেতে?" tone; still sellable.

2. **আসল চাপটা কোথায় বেশি?** (multi-select, max 2)
   ইনকাম / চাকরি / ফ্রিল্যান্সিং ক্লায়েন্ট / AI এসে কাজ খেয়ে ফেলবে
   - Echo interstitial: "বউয়ের কাছে [৩–০] পিছিয়ে, তার উপর
     [ইনকামের] চাপ — ঠিক ধরেছি?" [হ্যাঁ, একদম] [না, আরেকটা আছে]
   - "না" loops back to Q2 once, then continues (no trap).

3. **আপনি এখন কী করেন?**
   চাকরি / ব্যবসা / ছাত্র / ফ্রিল্যান্সার / ডেভেলপার
   - Branch: ডেভেলপার → Q4/Q5 developer wording; ছাত্র →
     goal options lead with চাকরি/ফ্রিল্যান্সিং.

4. **প্রোগ্রামিং আগে করেছেন?**
   একদম না / HTML-CSS অল্প / JavaScript-React / WordPress / অন্য
   - Sets track: একদম না → Beginner; HTML/WordPress →
     Career Switcher; JS/React → Developer Upgrade.

5. **AI টুল ব্যবহার করেন?**
   প্রতিদিন / মাঝে মাঝে / শুনেছি, ব্যবহার করিনি / ভয় লাগে
   - Proof interstitial: one Chief Architect line on AI-era
     development [CONFIRM: real quote + photo]. No invented result.

6. **ল্যাপটপ/পিসি আছে?** (hard qualifier, late — Algonova lesson)
   আছে / শেয়ার করি / কিনবো / নেই
   - নেই → soft landing, not dead end: "ল্যাপটপ ছাড়াও লাইভ
     সেশনে আসা যাবে। বুটক্যাম্পের জন্য পরে লাগবে।" Tag
     entertainment-only, continue to seat screen.

7. **প্রতিদিন কত ঘণ্টা শিখতে পারবেন?**
   ১ ঘণ্টার কম / ১–২ / ৩–৪ / ৫+
   - <১ → nurture tag, no bootcamp push in follow-up.

8. **৬ মাস পর নিজেকে কোথায় দেখতে চান?**
   ভালো চাকরি / ফ্রিল্যান্সিং ইনকাম / নিজের প্রোডাক্ট / প্রমোশন
   - Optional income-goal slider after tap [creative moment]:
     "মাসে কত ইনকাম হলে বউয়ের সাথে তর্কে স্কোর বদলাবে?"
     Slider ৳20k–৳200k. Stored as goal, never promised.

9. **লাইভ সেশনে কোনটা বেশি শুনতে চান?**
   বউয়ের সাথে জেতার গেম / AI যুগে ডেভেলপারদের ভবিষ্যৎ / দুটোই
   - Honesty bridge. "শুধু গেম" → entertainment tag.

10. **Result card** (the payoff Algonova never gives)
    - "আপনার ট্র্যাক: [Beginner / Career Switcher / Developer Upgrade]"
    - Meter final score + one-line echo of pressure + goal.
    - Real numbers only: enrolled X, seats left Y, current tier
      price, next tier price, seats left at this price.
    - Honest line: "লাইভ সেশনে বউ-জেতার গেমের পাশাপাশি AI যুগে
      প্রোগ্রামিং বুটক্যাম্পের রোডম্যাপ থাকবে। বুটক্যাম্প আলাদা,
      যোগ দেওয়া ঐচ্ছিক।"

11. **নাম + WhatsApp** (contact last)
    - Trust microcopy: "সিট কনফার্মেশন আর ক্লাসের লিংক WhatsApp-এ
      যাবে। স্প্যাম নয়।" + support number [CONFIRM].
    - BD number validation with inline check; duplicate number =
      resume existing seat, not a second seat.

12. **Payment** — bKash first [CONFIRM merchant vs manual TrxID].
    Price shown = held tier from screen 0, even if tier filled
    meanwhile. Thank-you → WhatsApp group join [CONFIRM link].

## Scoring (team follow-up order)

- Hot: laptop আছে + ৩h+ + job/freelance/product goal + AI interest.
- Warm: laptop আছে/শেয়ার + ১–২h.
- Entertainment only: no laptop, or <১h, or "শুধু গেম".
Follow up hot first on WhatsApp; entertainment gets session
reminder only.

## Data captured per lead

Answers Q1–Q9, track, score tag, income goal, name, WhatsApp,
tier + price held, payment status, screen reached (drop-off),
resume token. Admin list sorted hot → warm → entertainment.

## Edge cases

- Leaves mid-flow: resume link returns to same screen, answers
  retained, price hold honored until timer ends, then current tier.
- Back button keeps previous answer highlighted (Algonova flaw fixed).
- Progress bar stays through contact + payment.
- Seat counter = paid orders only, never page views.
- Tier table [CONFIRM]: research recommends 1–50 ৳99,
  51–150 ৳199, 151–200 ৳399, 201–250 ৳499.

## Still needs a decision before build

1. First tier 10 or 50; total seats.
2. Live date/time, duration, recording yes/no.
3. Chief Architect public name/photo/quote.
4. bKash merchant or manual TrxID; WhatsApp group link.
5. Refund rule if session cancelled / buyer misses it.
