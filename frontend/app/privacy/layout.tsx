import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'গোপনীয়তা নীতি ও জিরো আইপি লগিং গ্যারান্টি | Privacy & Zero-Log Policy',
  description:
    'জিরো আইপি লগিং, নো-কুকি ট্র্যাকিং এবং ক্লায়েন্ট-সাইড মেটাডাটা স্ক্রাবিং। কীভাবে সঠিক প্ল্যাটফর্ম নাগরিকের পূর্ণাঙ্গ নিরাপত্তা নিশ্চিত করে।',
  keywords: [
    'জিরো আইপি লগিং',
    'বেনামী অভিযোগ নিরাপত্তা',
    'গোপনীয়তা নীতি',
    'Zero IP Logging Policy',
    'Anonymous Privacy Bangladesh',
    'Whistleblower Security',
  ],
  alternates: {
    canonical: '/privacy',
  },
  openGraph: {
    title: 'গোপনীয়তা নীতি ও জিরো লগিং গ্যারান্টি | সঠিক — Shothik',
    description:
      '১০০% পরিচয়হীন ও নিরাপদ। কোনো আইপি অ্যাড্রেস বা ব্যক্তিগত তথ্য সংরক্ষণ না করার প্রযুক্তিগত অঙ্গীকার।',
    url: '/privacy',
  },
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
