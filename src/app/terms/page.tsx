import Link from "next/link";
import { getConfig } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const config = await getConfig();
  return (
    <main className="policy-wrap">
      <Link href="/" className="backlink">
        ← হোমে ফিরে যাও
      </Link>
      <h1>শর্তাবলী (Terms &amp; Conditions)</h1>
      <p>
        এই ওয়েবসাইটের “স্ক্যামার” বা “বউয়ের সাথে জিতুন” থিমটি সম্পূর্ণ ডার্ক-হিউমর ও
        বিনোদনমূলক ফ্রেমিং হিসেবে ব্যবহৃত হয়েছে। এখানে কোনো ধরনের প্রতারণা বা অবৈধ কার্যক্রম
        শেখানো হয় না।
      </p>

      <h2>লাইভ সেশন ও বুটক্যাম্প</h2>
      <ul>
        <li>আপনার বুকিং ({config.sessionTitle}) শুধুমাত্র নির্দিষ্ট লাইভ সেশনের জন্য প্রযোজ্য।</li>
        <li>সেশনের শেষে প্রোগ্রামিং বুটক্যাম্পের আমন্ত্রণ থাকবে, তবে বুটক্যাম্পে যোগ দেওয়া সম্পূর্ণ ঐচ্ছিক।</li>
        <li>একটি WhatsApp নম্বর দিয়ে একটি সিট বুক করা যাবে।</li>
      </ul>

      <h2>পেমেন্ট ও ভেরিফিকেশন</h2>
      <p>
        bKash বা Nagad-এ Send Money করার পর সঠিক TrxID জমা দিতে হবে। টিম যাচাই করার পর সিট
        চূড়ান্ত হবে এবং WhatsApp-এ ক্লাসের লিংক পাঠানো হবে।
      </p>
    </main>
  );
}
