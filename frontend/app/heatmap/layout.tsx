import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'বাংলাদেশ দুর্নীতি মানচিত্র ও হটস্পট | Bangladesh Corruption Heatmap',
  description:
    'বাংলাদেশের ৬৪ জেলা ও ৪৯৫ উপজেলার সরকারি প্রতিষ্ঠানের অনিয়ম, ঘুষ ও নাগরিক অভিযোগের লাইভ ইন্টারেক্টিভ হিটম্যাপ ও ভৌগোলিক খতিয়ান।',
  keywords: [
    'বাংলাদেশ দুর্নীতি মানচিত্র',
    'দুর্নীতি হটস্পট বাংলাদেশ',
    'জেলা ভিত্তিক দুর্নীতি',
    'Bangladesh Corruption Heatmap',
    'Corruption Map Bangladesh',
    'Civic Incident Map',
    'District Corruption Statistics',
  ],
  alternates: {
    canonical: '/heatmap',
  },
  openGraph: {
    title: 'বাংলাদেশ দুর্নীতি মানচিত্র ও হটস্পট পর্যবেক্ষণ | সঠিক — Shothik',
    description:
      '৬৪ জেলার সরকারি দপ্তর ও প্রতিষ্ঠানের নাগরিক অভিযোগ ও দুর্নীতি পরিসংখ্যান পর্যবেক্ষণ করুন লাইভ হিটম্যাপে।',
    url: '/heatmap',
  },
};

export default function HeatmapLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
