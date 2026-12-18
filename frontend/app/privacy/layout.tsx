import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'গোপনীয়তা ও তথ্য সুরক্ষা | Privacy and data protection',
  description: 'অভিযোগে কী তথ্য পাঠানো হয় এবং নিজের পরিচয় কীভাবে গোপন রাখবেন তা জানুন।',
  alternates: {canonical:'/privacy'},
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
