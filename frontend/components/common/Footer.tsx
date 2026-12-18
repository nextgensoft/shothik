'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/lib/i18n';
import { Logo } from './Logo';

export function Footer() {
  const path = usePathname();
  const { lang, setLang, t } = useI18n();
  if (path.startsWith('/admin')) return null;
  const bn = lang === 'bn';
  const groups = [
    [
      ['/', t.navLiveFeed],
      ['/heatmap', bn ? 'মানচিত্র' : 'Map'],
      ['/statistics', t.navStats],
      ['/directory', t.navDirectory],
      ['/report', bn ? 'অভিযোগ করুন' : 'File a report'],
    ],
    [
      ['/how-it-works', bn ? 'যেভাবে কাজ করে' : 'How it works'],
      ['/feedback', bn ? 'মতামত' : 'Feedback'],
      ['/privacy', bn ? 'গোপনীয়তা' : 'Privacy'],
      ['/legal', bn ? 'আইনি তথ্য' : 'Legal information'],
    ],
  ];
  return (
    <footer className="publicFooter">
      <div className="wrap">
        <div>
          <Link href="/" className="brand">
            <Logo />
            {t.appName}
          </Link>
          <p>
            {bn
              ? 'বাংলাদেশে সরকারি সেবা নেওয়ার অভিজ্ঞতা জানান।'
              : 'Share your experience with public services in Bangladesh.'}
          </p>
          <button onClick={() => setLang(bn ? 'en' : 'bn')}>{bn ? 'English' : 'বাংলা'}</button>
        </div>
        {groups.map((links, i) => (
          <div key={i}>
            <h2>{i === 0 ? (bn ? 'সেবা' : 'Explore') : bn ? 'সহায়তা' : 'Help'}</h2>
            {links.map(([url, label]) => (
              <Link key={url} href={url}>
                {label}
              </Link>
            ))}
          </div>
        ))}
        <div>
          <h2>{t.footerHelplineHeader}</h2>
          {[
            [999, t.helplineNationalEmergency, '৯৯৯'],
            [333, t.helplineGovtServices, '৩৩৩'],
            [106, t.helplineDudok, '১০৬'],
          ].map(([number, label, local]) => (
            <a key={number} href={'tel:' + number}>
              <strong>{bn ? local : number}</strong> {label}
            </a>
          ))}
        </div>
        <small>{t.footerCopyright}</small>
      </div>
    </footer>
  );
}
