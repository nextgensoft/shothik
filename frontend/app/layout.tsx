import type { Metadata, Viewport } from 'next';
import { Inter, Hind_Siliguri, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { Footer } from '@/components/common/Footer';
import { EmergencyBroadcastBanner } from '@/components/common/EmergencyBroadcastBanner';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const hindSiliguri = Hind_Siliguri({
  weight: ['400', '500', '600', '700'],
  subsets: ['bengali'],
  variable: '--font-hind-siliguri',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://shothik.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'সঠিক — Shothik | বেনামী নাগরিক অভিযোগ ও দুর্নীতি প্রতিরোধ প্ল্যাটফর্ম',
    template: '%s | সঠিক (Shothik)',
  },
  description:
    'বাংলাদেশের প্রথম সম্পূর্ণ বেনামী, এনক্রিপ্ট করা নাগরিক অভিযোগ ও পাবলিক খতিয়ান প্ল্যাটফর্ম। সরকারি দপ্তরের ঘুষ, অনিয়ম ও হয়রানি প্রতিরোধে জনগণের নিরাপদ হাতিয়ার। জিরো আইপি লগিং।',
  applicationName: 'Shothik',
  authors: [{ name: 'Shothik Civic Platform', url: siteUrl }],
  generator: 'Next.js',
  keywords: [
    'সঠিক',
    'Shothik',
    'shothik.com',
    'অনলাইনে দুর্নীতির অভিযোগ',
    'সরকারি অফিসের বিরুদ্ধে অভিযোগ',
    'ঘুষের বিরুদ্ধে অভিযোগ',
    'বেনামী অভিযোগ বাংলাদেশ',
    'দুদক অভিযোগ দেওয়ার নিয়ম',
    'নাগরিক অভিযোগ পোর্টাল',
    'বিআরটিএ দালাল ও ঘুষ অভিযোগ',
    'পাসপোর্ট অফিস হয়রানি অভিযোগ',
    'ভূমি অফিস ঘুষ ও অনিয়ম',
    'পুলিশ হয়রানি অভিযোগ',
    'Bangladesh Corruption Heatmap',
    'Civic Issue Reporting Bangladesh',
    'Anonymous Whistleblower Bangladesh',
    'How to report bribe in Bangladesh',
    'Right to Information Bangladesh',
    'জনস্বার্থ তথ্য প্রকাশ',
  ],
  referrer: 'origin-when-cross-origin',
  creator: 'Shothik Civic Accountability Platform',
  publisher: 'Shothik Civic Accountability Platform',
  alternates: {
    canonical: '/',
    languages: {
      'bn-BD': '/',
      'en-US': '/',
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    alternateLocale: ['en_US'],
    url: '/',
    siteName: 'সঠিক — Shothik',
    title: 'সঠিক — বাংলাদেশের প্রথম সম্পূর্ণ বেনামী নাগরিক অভিযোগ ও দুর্নীতি প্রতিরোধ প্ল্যাটফর্ম',
    description:
      '১০০% নিরাপদ ও পরিচয়হীন। সরকারি দপ্তর ও প্রতিষ্ঠানে অনিয়ম, ঘুষ ও ভোগান্তির ঘটনা সরাসরি লাইভ পাবলিক খতিয়ানে প্রকাশ করুন। জিরো আইপি লগিং।',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: 'সঠিক — বেনামী নাগরিক অভিযোগ ও দুর্নীতি প্রতিরোধ প্ল্যাটফর্ম',
      },
      {
        url: '/og-image.svg',
        width: 1200,
        height: 630,
        type: 'image/svg+xml',
        alt: 'সঠিক — বেনামী নাগরিক অভিযোগ ও দুর্নীতি প্রতিরোধ প্ল্যাটফর্ম',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'সঠিক — Shothik | বেনামী নাগরিক অভিযোগ ও দুর্নীতি প্রতিরোধ প্ল্যাটফর্ম',
    description:
      'জিরো আইপি লগিং, সম্পূর্ণ বেনামী ও এনক্রিপ্ট করা নাগরিক অভিযোগ খতিয়ান ও দুর্নীতি হিটম্যাপ।',
    images: ['/og-image.png'],
  },
  other: {
    google: 'notranslate',
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'সঠিক — Shothik',
      alternateName: ['Shothik.dev', 'Shothik Bangladesh', 'সঠিক অভিযোগ পোর্টাল'],
      description: 'বাংলাদেশের প্রথম সম্পূর্ণ বেনামী নাগরিক অভিযোগ, দুর্নীতি পর্যবেক্ষণ ও স্বচ্ছতা প্ল্যাটফর্ম',
      inLanguage: ['bn-BD', 'en-US'],
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/?search={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'WebApplication',
      '@id': `${siteUrl}/#app`,
      name: 'Shothik Civic Accountability Ledger',
      alternateName: 'সঠিক নাগরিক খতিয়ান',
      applicationCategory: 'CivicAccountability',
      operatingSystem: 'All',
      url: siteUrl,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'BDT',
      },
      provider: {
        '@type': 'Organization',
        name: 'Shothik Civic Platform',
        url: siteUrl,
        logo: `${siteUrl}/icon.svg`,
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'হোম (Home)',
          item: `${siteUrl}`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'দুর্নীতি হিটম্যাপ (Heatmap)',
          item: `${siteUrl}/heatmap`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'জাতীয় পরিসংখ্যান ও এনালিটিক্স (Statistics)',
          item: `${siteUrl}/statistics`,
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: 'সরকারি দপ্তর তালিকা (Directory)',
          item: `${siteUrl}/directory`,
        },
        {
          '@type': 'ListItem',
          position: 5,
          name: 'বেনামী অভিযোগ দাখিল (Report Corruption)',
          item: `${siteUrl}/report`,
        },
        {
          '@type': 'ListItem',
          position: 6,
          name: 'কীভাবে কাজ করে (How it Works)',
          item: `${siteUrl}/how-it-works`,
        },
        {
          '@type': 'ListItem',
          position: 7,
          name: 'আইনি কাঠামো ও সুরক্ষা (Legal Compliance)',
          item: `${siteUrl}/legal`,
        },
        {
          '@type': 'ListItem',
          position: 8,
          name: 'গোপনীয়তা ও নিরাপত্তা নীতি (Privacy Policy)',
          item: `${siteUrl}/privacy`,
        },
        {
          '@type': 'ListItem',
          position: 9,
          name: 'পরামর্শ ও প্রতিক্রিয়া (Feedback)',
          item: `${siteUrl}/feedback`,
        },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${siteUrl}/#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'সরকারি অফিসে ঘুষ দাবি বা হয়রানি করলে কীভাবে অভিযোগ করবেন?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'সঠিক (Shothik) প্ল্যাটফর্মে কোনো প্রকার ব্যক্তিগত পরিচয় বা ফোন নম্বর প্রদান না করেই সম্পূর্ণ বেনামে এবং নিরাপদে অভিযোগ দাখিল করা যায়। বিভাগ, জেলা, থানা ও সংশ্লিষ্ট দপ্তর নির্বাচন করে ঘটনার বিবরণ লিখে দাখিল করলেই তা জনস্বার্থে উন্মুক্ত খতিয়ানে যুক্ত হয়।',
          },
        },
        {
          '@type': 'Question',
          name: 'সঠিক প্ল্যাটফর্মে অভিযোগ করলে কি আমার পরিচয় গোপন থাকবে?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'হ্যাঁ, সম্পূর্ণ গোপন থাকবে। সঠিক প্ল্যাটফর্মে জিরো আইপি লগিং (Zero IP Logging) নীতি কঠোরভাবে অনুসৃত হয়। সার্ভারে কোনো ব্যবহারকারীর আইপি অ্যাড্রেস, ডিভাইসের তথ্য বা ব্যক্তিগত পরিচয় সংরক্ষণ করা হয় না।',
          },
        },
        {
          '@type': 'Question',
          name: 'কী কী সরকারি দপ্তরের অনিয়ম বা ঘুষের বিরুদ্ধে অভিযোগ জানানো যায়?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'বিআরটিএ (BRTA), পাসপোর্ট অধিদপ্তর, ভূমি অফিস ও এসি ল্যান্ড, থানা ও পুলিশ প্রশাসন, সরকারি হাসপাতাল ও স্বাস্থ্য সেবা, পল্লী বিদ্যুৎ ও ওয়াসা সহ বাংলাদেশের যেকোনো সরকারি প্রতিষ্ঠান ও সেবা খাতের অনিয়মের বিরুদ্ধে অভিযোগ করা যায়।',
          },
        },
        {
          '@type': 'Question',
          name: 'How to file an anonymous corruption or bribery complaint in Bangladesh?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Citizens can report bribery, harassment, and institutional irregularities anonymously on Shothik without creating an account or providing phone numbers. Reports are cryptographically scrubbed of IP addresses and displayed on a public civic transparency ledger.',
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      translate="no"
      className={`notranslate ${inter.variable} ${hindSiliguri.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="google" content="notranslate" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased min-h-screen flex flex-col selection:bg-red-500 selection:text-white">
        <Providers>
          <EmergencyBroadcastBanner />
          <div className="flex-1 flex flex-col">
            {children}
          </div>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
