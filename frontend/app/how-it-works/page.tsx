'use client';

import Link from 'next/link';
import { ArrowRight, MapPin, Building2, FilePenLine, ListChecks, Map } from 'lucide-react';
import { Header } from '@/components/common/Header';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { useI18n } from '@/lib/i18n';

export default function HowItWorksPage() {
  const { lang, toBanglaNumber } = useI18n();
  const say = (bn: string, en: string) => (lang === 'bn' ? bn : en);
  const title = say('সঠিক যেভাবে কাজ করে', 'How Shothik works');
  const steps = [
    {
      icon: MapPin,
      title: say('স্থান বেছে নিন', 'Choose a location'),
      body: say(
        'যেখানে সেবা নিতে গিয়েছিলেন সেই বিভাগ, জেলা ও উপজেলা নির্বাচন করুন।',
        'Select the division, district and upazila where you sought a service.',
      ),
    },
    {
      icon: Building2,
      title: say('দপ্তর চিহ্নিত করুন', 'Find the office'),
      body: say(
        'দপ্তর বেছে নিয়ে আপনার অভিজ্ঞতার সঙ্গে সবচেয়ে মেলে এমন অভিযোগের ধরন নির্বাচন করুন।',
        'Choose the government office and the complaint type that best describes your experience.',
      ),
    },
    {
      icon: FilePenLine,
      title: say('ঘটনা লিখুন', 'Describe what happened'),
      body: say(
        'যা ঘটেছে তা নিজের ভাষায় লিখুন। চাইলে তারিখ, কর্মকর্তার পদবি ও টাকার পরিমাণ দিতে পারেন।',
        'Write what you experienced in your own words. You can include the date, officer’s title and any payment requested.',
      ),
    },
    {
      icon: ListChecks,
      title: say('দেখে জমা দিন', 'Review and send'),
      body: say(
        'নিজের পরিচয় প্রকাশ করে এমন তথ্য সরিয়ে দিন। জমা দেওয়ার পর অভিযোগ নম্বরটি সংরক্ষণ করুন।',
        'Remove identifying details, check your entries and submit. Keep the reference number from the confirmation screen.',
      ),
    },
    {
      icon: Map,
      title: say('প্রকাশিত অভিযোগ দেখুন', 'Explore published reports'),
      body: say(
        'ফিডে প্রকাশিত অভিযোগ পড়ুন বা মানচিত্রে একটি জেলা বেছে নিন। ভোট দিয়ে অন্যদের অভিজ্ঞতায় সাড়া দিতে পারেন।',
        'Read published reports in the feed or choose a district on the map. You can vote on reports to share your response.',
      ),
    },
  ];
  const questions = [
    [
      say('ঘুষ চাইলে কী লিখব?', 'What if someone asks for a bribe?'),
      say(
        'কী সেবা চেয়েছিলেন, কী বলা হয়েছে ও কত টাকা চাওয়া হয়েছে লিখুন।',
        'Describe the service you requested, what was said and how much was requested.',
      ),
    ],
    [
      say('আমার নাম দিতে হবে?', 'Do I have to give my name?'),
      say(
        'না। বিবরণেও নিজের নাম বা পরিচয় লিখবেন না।',
        'No. Check that your description also leaves out details that could identify you.',
      ),
    ],
    [
      say('কোন দপ্তর বেছে নেব?', 'Which office should I choose?'),
      say(
        'যে দপ্তরে সেবা নিতে গিয়েছিলেন সেটি বেছে নিন। প্রয়োজনে ডিরেক্টরি দেখুন।',
        'Choose the office responsible for your service. The directory can help you identify it.',
      ),
    ],
    [
      say('আইনি তথ্য কোথায় পাব?', 'Where can I read about disclosure rules?'),
      say(
        'আইনি তথ্য পাতায় জনস্বার্থে তথ্য প্রকাশ সম্পর্কে পড়ুন।',
        'See the legal information page for background on public interest disclosures.',
      ),
    ],
  ];
  return (
    <>
      <Header />
      <BreadcrumbJsonLd items={[{ name: title, url: '/how-it-works' }]} />
      <main className="wrap reading">
        <div className="pageIntro banner">
          <h1>{title}</h1>
          <p>
            {say(
              'অভিযোগ জমা দেওয়া থেকে শুরু করে প্রকাশিত তথ্য দেখা পর্যন্ত।',
              'From your first report to exploring the public map.',
            )}
          </p>
        </div>
        <div className="readingGrid">
          <ol>
            {steps.map(({ icon: Icon, title, body }, i) => (
              <li key={i}>
                <Icon size={25} />
                <div>
                  <h2>
                    {toBanglaNumber(i + 1)}. {title}
                  </h2>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <aside>
            <h2>{say('সাধারণ প্রশ্ন', 'Common questions')}</h2>
            {questions.map(([q, a], i) => (
              <details key={i}>
                <summary>{q}</summary>
                <p>{a}</p>
                {i > 0 && (
                  <Link href={['', '/privacy', '/directory', '/legal'][i]}>
                    {say('আরও জানুন', 'Learn more')} ↗
                  </Link>
                )}
              </details>
            ))}
            <Link className="cta" href="/report">
              {say('অভিযোগ করুন', 'File a report')}
              <ArrowRight size={16} />
            </Link>
          </aside>
        </div>
      </main>
    </>
  );
}
