import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'সরকারি দপ্তর ও কর্মকর্তা অভিযোগ ডিরেক্টরি | Bangladesh Civic Directory',
  description:
    'বাংলাদেশের সরকারি কর্মকর্তা, দপ্তর ও পাবলিক সার্ভিস সম্পর্কিত তথ্য এবং সংশ্লিষ্ট দপ্তরে অভিযোগ দাখিলের সরাসরি নাগরিক ডিরেক্টরি।',
  keywords: [
    'সরকারি দপ্তর ডিরেক্টরি',
    'সরকারি কর্মকর্তা তালিকা',
    'দপ্তর ভিত্তিক দুর্নীতি অভিযোগ',
    'Bangladesh Government Directory',
    'Public Service Directory Bangladesh',
    'Civic Officials Contacts',
  ],
  alternates: {
    canonical: '/directory',
  },
  openGraph: {
    title: 'সরকারি দপ্তর ও কর্মকর্তা অভিযোগ ডিরেক্টরি | সঠিক — Shothik',
    description:
      'বাংলাদেশের সরকারি দপ্তর ও কর্মকর্তাদের তালিকা, যোগাযোগ এবং সরাসরি নাগরিক অভিযোগ ডিরেক্টরি।',
    url: '/directory',
  },
};

export default function DirectoryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
