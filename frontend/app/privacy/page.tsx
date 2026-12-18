'use client';

import Link from 'next/link';
import { FileText, MapPin, ShieldCheck, Settings2 } from 'lucide-react';
import { Header } from '@/components/common/Header';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { useI18n } from '@/lib/i18n';

export default function PrivacyPage() {
  const { lang } = useI18n();
  const say = (bn: string, en: string) => (lang === 'bn' ? bn : en);
  const title = say('গোপনীয়তা ও তথ্য সুরক্ষা', 'Privacy and data protection');
  const topics = [
    {
      icon: MapPin,
      title: say('অভিযোগের সঙ্গে যা পাঠানো হয়', 'What goes into a report'),
      body: say(
        'এলাকা, দপ্তর, অভিযোগের ধরন ও বিবরণ পাঠানো হয়। তারিখ, পদবি ও টাকার পরিমাণ দিলে সেগুলোও পাঠানো হয়।',
        'Your location selection, office, complaint type and description are submitted together. A date, officer details and payment information are included if you add them.',
      ),
    },
    {
      icon: FileText,
      title: say('অন্যরা যা দেখতে পারেন', 'What others may see'),
      body: say(
        'প্রকাশিত অভিযোগে বিবরণ, এলাকা, দপ্তর, টাকার পরিমাণ, সময় ও ভোট দেখা যেতে পারে। মানচিত্রে এলাকার মোট অভিযোগ দেখা যায়।',
        'Published reports can show your description, area, office, amount, timestamp and votes. The map displays totals by area.',
      ),
    },
    {
      icon: ShieldCheck,
      title: say('পরিচয় গোপন রাখুন', 'Protect your identity'),
      body: say(
        'নাম বা যোগাযোগের তথ্য দেওয়ার প্রয়োজন নেই। বিশেষ কোনো সময়, স্থান বা ঘটনার বিবরণ থেকেও আপনার পরিচয় জানা যেতে পারে।',
        'The form does not ask for your name or contact details. A unique combination of times, places or events could still identify you.',
      ),
    },
    {
      icon: Settings2,
      title: say('ব্রাউজারের পছন্দ', 'Browser preferences'),
      body: say(
        'আপনার ভাষা ও থিমের পছন্দ এই ব্রাউজারে রাখা হয়। সাইটের ডেটা মুছে দিলে পছন্দগুলোও মুছে যাবে।',
        'Language and theme preferences are stored in this browser. Clearing site data resets them.',
      ),
    },
  ];
  return (
    <>
      <Header />
      <BreadcrumbJsonLd items={[{ name: title, url: '/privacy' }]} />
      <main className="wrap reading">
        <div className="pageIntro banner">
          <h1>{title}</h1>
          <p>
            {say(
              'অভিযোগ করার আগে জেনে নিন কোন তথ্য প্রকাশিত হতে পারে।',
              'Check what may become public before you share an experience.',
            )}
          </p>
        </div>
        <div className="readingGrid">
          <ul>
            {topics.map(({ icon: Icon, title, body }) => (
              <li key={title}>
                <Icon size={25} />
                <div>
                  <h2>{title}</h2>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ul>
          <aside>
            <h2>{say('বিবরণে বাদ দিন', 'Leave these out')}</h2>
            {[
              say('নিজের নাম ও ঠিকানা', 'Your own name and address'),
              say('ফোন নম্বর বা ইমেইল', 'Personal phone numbers or email'),
              say('জাতীয় পরিচয়পত্র বা পাসপোর্ট নম্বর', 'National ID or passport numbers'),
              say('ব্যক্তিগত ফাইল বা আবেদনের নম্বর', 'Personal case or application numbers'),
            ].map((v) => (
              <p key={v}>• {v}</p>
            ))}
            <Link href="/how-it-works">{say('অভিযোগ করার নিয়ম', 'How reporting works')} →</Link>
          </aside>
        </div>
      </main>
    </>
  );
}
