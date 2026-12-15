import Link from "next/link";
import { getConfig } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function RefundPolicyPage() {
  const config = await getConfig();
  return (
    <main className="policy-wrap">
      <Link href="/" className="backlink">
        ← হোমে ফিরে যাও
      </Link>
      <h1>টাকা ফেরতের গ্যারান্টি (Refund Policy)</h1>
      <p>{config.refundRule}</p>

      <h2>কীভাবে রিফান্ড চাইবেন?</h2>
      <ul>
        <li>আমাদের সাপোর্ট WhatsApp নম্বরে ({config.supportWhatsapp}) আপনার পেমেন্টের Transaction ID (TrxID) এবং নাম পাঠান।</li>
        <li>কোনো জটিল ফর্ম বা কারণ দর্শানোর প্রয়োজন নেই।</li>
        <li>অনুরোধ পাওয়ার ৪৮ ঘণ্টার মধ্যে একই bKash বা Nagad নম্বরে পুরো টাকা ফেরত পাঠানো হবে।</li>
      </ul>

      <h2>গুরুত্বপূর্ণ শর্ত</h2>
      <ul>
        <li>রিফান্ড আবেদন লাইভ সেশন শেষ হওয়ার ৭ দিনের মধ্যে করতে হবে।</li>
        <li>বুটক্যাম্পে আলাদাভাবে ভর্তি হওয়ার আগে পর্যন্ত এই গ্যারান্টি প্রযোজ্য।</li>
      </ul>
    </main>
  );
}
