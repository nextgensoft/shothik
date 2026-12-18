import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'অনলাইনে দুর্নীতির বেনামী অভিযোগ ফরম | Anonymous Complaint Form',
  description:
    'বিআরটিএ, ভূমি অফিস, পাসপোর্ট অফিস ও সরকারি প্রতিষ্ঠানে ঘুষ ও হয়রানির বিরুদ্ধে কোনো ব্যক্তিগত তথ্য ছাড়াই সম্পূর্ণ বেনামে অভিযোগ দাখিল করুন।',
  keywords: [
    'অনলাইনে দুর্নীতির অভিযোগ',
    'বেনামী অভিযোগ ফরম',
    'সরকারি অফিসে ঘুষ অভিযোগ দাখিল',
    'অভিযোগ করার নিয়ম',
    'ঘুষের অভিযোগ ফরম',
    'বিআরটিএ অভিযোগ',
    'পাসপোর্ট অফিস অভিযোগ',
    'ভূমি অফিস ঘুষ অভিযোগ',
    'Anonymous Complaint Form Bangladesh',
    'Report Bribe Online Bangladesh',
  ],
  alternates: {
    canonical: '/report',
  },
  openGraph: {
    title: 'অনলাইনে দুর্নীতির বেনামী অভিযোগ দাখিল করুন | সঠিক — Shothik',
    description:
      '১০০% নিরাপদ ও পরিচয়হীন। সরকারি দপ্তর ও প্রতিষ্ঠানে অনিয়ম, ঘুষ ও ভোগান্তির ঘটনা লাইভ পাবলিক খতিয়ানে প্রকাশ করুন।',
    url: '/report',
  },
};

export default function ReportLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
