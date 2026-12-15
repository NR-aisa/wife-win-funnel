import Link from "next/link";
import { getConfig } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const config = await getConfig();
  return (
    <main className="policy-wrap">
      <Link href="/" className="backlink">
        ← হোমে ফিরে যাও
      </Link>
      <h1>প্রাইভেসি পলিসি (Privacy Policy)</h1>
      <p>
        আমরা আপনার ব্যক্তিগত তথ্যের গোপনীয়তাকে সর্বোচ্চ গুরুত্ব দিই। কুইজের উত্তর, নাম এবং
        WhatsApp নম্বর শুধুমাত্র আপনার লাইভ সেশনের ট্র্যাক নির্ধারণ, সিট কনফার্মেশন এবং ক্লাসের
        লিংক পাঠানোর জন্য ব্যবহার করা হয়।
      </p>

      <h2>আমরা কী তথ্য সংগ্রহ করি?</h2>
      <ul>
        <li>আপনার নাম ও WhatsApp নম্বর</li>
        <li>কুইজে দেওয়া উত্তর ও পছন্দের ট্র্যাক</li>
        <li>পেমেন্টের মাধ্যম ও Transaction ID (TrxID)</li>
      </ul>

      <h2>যোগাযোগ ও অপ্ট-আউট</h2>
      <p>
        যেকোনো সময় WhatsApp-এ STOP লিখে বা {config.supportWhatsapp} নম্বরে যোগাযোগ করে আপনার
        তথ্য মুছে ফেলার অনুরোধ করতে পারবেন।
      </p>
    </main>
  );
}
