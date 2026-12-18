import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'কীভাবে বেনামে সরকারি অফিসে অভিযোগ করবেন | How Shothik Works',
  description:
    'জিরো আইপি লগিং ও ক্রিপ্টোগ্রাফিক সুরক্ষার মাধ্যমে সরকারি দপ্তরের হয়রানির বিরুদ্ধে অভিযোগ জানানোর ৫টি সহজ ধাপ ও নাগরিক গাইড।',
  keywords: [
    'কীভাবে বেনামে অভিযোগ করবেন',
    'সরকারি অফিসে অভিযোগের নিয়ম',
    'দুর্নীতির বিরুদ্ধে করণীয়',
    'ঘুষ চাইলে কি করব',
    'How to report corruption Bangladesh',
    'Anonymous Whistleblowing Guide',
    'Civic Ledger Process',
  ],
  alternates: {
    canonical: '/how-it-works',
  },
  openGraph: {
    title: 'কীভাবে বেনামে সরকারি অফিসে অভিযোগ করবেন | সঠিক — Shothik',
    description:
      '১০০% নিরাপদ ও পরিচয়হীন নাগরিক অভিযোগ দাখিল থেকে লাইভ দুর্নীতি মানচিত্রে রূপান্তরের পূর্ণাঙ্গ প্রক্রিয়া।',
    url: '/how-it-works',
  },
};

export default function HowItWorksLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
