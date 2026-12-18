import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'মতামত ও পরামর্শ | Citizen Feedback & Suggestions',
  description:
    'সঠিক প্ল্যাটফর্মের মানোন্নয়ন ও নাগরিক সেবার সম্প্রসারণে আপনার মূল্যবান পরামর্শ বা মতামত জানান।',
  keywords: [
    'নাগরিক মতামত',
    'প্ল্যাটফর্ম পরামর্শ',
    'Citizen Feedback',
    'Platform Suggestions',
  ],
  alternates: {
    canonical: '/feedback',
  },
  openGraph: {
    title: 'মতামত ও পরামর্শ প্রদান করুন | সঠিক — Shothik',
    description:
      'সঠিক প্ল্যাটফর্মের সার্বিক উন্নয়নে ও নাগরিক স্বচ্ছতা জোরদারে আপনার সুচিন্তিত মতামত দিন।',
    url: '/feedback',
  },
};

export default function FeedbackLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
