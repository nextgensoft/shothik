'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { Header } from '@/components/common/Header';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { CascadingReportForm } from '@/components/form/CascadingReportForm';

function ReportFromMap() {
  const params = useSearchParams();
  return (
    <CascadingReportForm initialDistrict={params.get('district')} initialDivision={params.get('division')} />
  );
}

export default function ReportPage() {
  const bn = useI18n().lang === 'bn';
  const title = bn ? 'অভিযোগ করুন' : 'File a report';
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: title, url: '/report' }]} />
      <Header />
      <main className="wrap journey">
        <div>
          <Link href="/" className="eyebrow">
            <ArrowLeft size={16} />
            {bn ? 'ফিডে ফিরুন' : 'Back to feed'}
          </Link>
          <h1>{title}</h1>
          <p>
            {bn
              ? 'ধাপে ধাপে আপনার অভিজ্ঞতা জানান। জমা দেওয়ার আগে সব তথ্য দেখে নিতে পারবেন।'
              : 'Share what happened, one step at a time. You can review and edit everything before sending.'}
          </p>
          <aside>
            <ShieldCheck size={23} />
            <p>
              {bn
                ? 'নাম দেওয়ার প্রয়োজন নেই। অভিযোগটি প্রকাশিত হতে পারে। নিজের পরিচয় প্রকাশ করে এমন তথ্য এড়িয়ে চলুন।'
                : 'No name is required. Your report may be public, so leave out details that could identify you.'}
            </p>
          </aside>
        </div>
        <Suspense
          fallback={
            <div className="wizard" aria-busy="true">
              {title}…
            </div>
          }
        >
          <ReportFromMap />
        </Suspense>
      </main>
    </>
  );
}
