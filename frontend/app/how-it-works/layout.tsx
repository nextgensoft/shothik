import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'কীভাবে বেনামে সরকারি অফিসে অভিযোগ করবেন | How Shothik Works',
  description:
    'সরকারি সেবা নিতে গিয়ে ঘুষ, অনিয়ম বা হয়রানির অভিজ্ঞতা জানান। অভিযোগে নিজের নাম বা যোগাযোগের তথ্য লিখবেন না।',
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
      'সরকারি সেবা নিতে গিয়ে ঘুষ, অনিয়ম বা হয়রানির অভিজ্ঞতা জানান। অভিযোগে নিজের নাম বা যোগাযোগের তথ্য লিখবেন না।',
    url: '/how-it-works',
  },
};

export default function HowItWorksLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
