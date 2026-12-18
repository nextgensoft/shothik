import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'আইনি ভিত্তি ও জনস্বার্থ তথ্য প্রকাশ | Legal Framework & RTI Bangladesh',
  description:
    'বাংলাদেশের সংবিধান, তথ্য অধিকার আইন ২০০৯ ও জনস্বার্থ সংশ্লিষ্ট তথ্য প্রকাশ (সুরক্ষা) আইন ২০১১ এর আলোকে সঠিক প্ল্যাটফর্মের আইনি কাঠামো।',
  keywords: [
    'তথ্য অধিকার আইন ২০০৯',
    'জনস্বার্থ তথ্য প্রকাশ আইন',
    'নাগরিক অধিকার বাংলাদেশ',
    'Right to Information Act Bangladesh',
    'Whistleblower Protection Law Bangladesh',
    'Legal Framework Shothik',
  ],
  alternates: {
    canonical: '/legal',
  },
  openGraph: {
    title: 'আইনি কাঠামো ও জনস্বার্থ তথ্য প্রকাশ | সঠিক — Shothik',
    description:
      'বাংলাদেশের সংবিধান ও প্রযোজ্য আইনের আওতায় পরিচালিত জনস্বার্থে উন্মুক্ত নাগরিক অভিযোগ খতিয়ান।',
    url: '/legal',
  },
};

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
