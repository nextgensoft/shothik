'use client';

import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Lock,
  EyeOff,
  Database,
  Key,
  Server,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Fingerprint,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { Header } from '@/components/common/Header';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';

export default function PrivacyPage() {
  const { lang } = useI18n();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 pb-20 md:pb-8 transition-colors">
      <BreadcrumbJsonLd
        items={[
          {
            name: lang === 'bn' ? 'গোপনীয়তা ও নিরাপত্তা নীতি' : 'Privacy & Security Policy',
            url: '/privacy',
          },
        ]}
      />
      <Header />

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors bg-white dark:bg-[#121824] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>{lang === 'bn' ? 'হোমপেজে ফিরে যান' : 'Back to Home'}</span>
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-mono font-bold border border-emerald-500/20">
            <ShieldCheck className="w-4 h-4" />
            <span>{lang === 'bn' ? 'জিরো-নলেজ নিরাপত্তা' : 'Zero-Knowledge Security'}</span>
          </div>
        </div>

        {/* Hero Section */}
        <div className="rounded-2xl sm:rounded-3xl bg-[#0B0F17] bg-linear-to-br from-emerald-950 via-slate-900 to-[#0B0F17] text-white p-6 sm:p-12 border border-emerald-500/20 shadow-2xl relative overflow-hidden space-y-4">
          <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-center gap-3 text-emerald-400 font-mono text-xs sm:text-sm uppercase tracking-widest font-bold">
            <EyeOff className="w-5 h-5 text-emerald-400" />
            <span>{lang === 'bn' ? 'শতভাগ বেনামী ও ক্রিপ্টোগ্রাফিক সুরক্ষা' : 'Mathematical Privacy Architecture'}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-siliguri max-w-4xl leading-tight">
            {lang === 'bn'
              ? 'আপনার পরিচয় সম্পূর্ণ গোপন: আমাদের ডেটাবেস ও নিরাপত্তা নীতি'
              : 'Zero-Knowledge Privacy & Whistleblower Data Protection'}
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed font-sans">
            {lang === 'bn'
              ? 'সঠিক প্ল্যাটফর্মে আমরা বিশ্বাস করি নাগরিকের জীবনের নিরাপত্তা সবচেয়ে অগ্রাধিকারযোগ্য। আপনি যখন কোনো অনিয়মের তথ্য দেন, প্রযুক্তিগতভাবে আপনার পরিচয় বের করা অসম্ভব করার জন্যই আর্কিটেকচারটি তৈরি।'
              : 'At Shothik, whistleblower protection is engineered by design. We mathematically ensure that no digital footprint or personally identifiable information (PII) can ever be linked to an incident report.'}
          </p>
        </div>

        {/* 4 Pillars of Zero-Knowledge Shield */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center">
              <EyeOff className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'bn' ? '১. শূন্য আইপি ট্র্যাকিং (No IP Logs)' : '1. Zero IP Logging'}
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
              {lang === 'bn'
                ? 'আমাদের সার্ভারে বা ডেটাবেসে ব্যবহারকারীর আইপি অ্যাড্রেস (IP Address) কখনো সেভ হয় না। এজ প্রক্সি লেয়ারেই ক্লায়েন্ট আইপি ফেলে দেওয়া হয়।'
                : 'Server logs and database tables are architected to strip client IP addresses at the edge. No IP is stored with report records.'}
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Fingerprint className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'bn' ? '২. কোনো কুকি বা ট্র্যাকার নেই' : '2. No Cookies or Trackers'}
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
              {lang === 'bn'
                ? 'কোনো থার্ড-পার্টি বিজ্ঞাপন, ফেসবুক পিক্সেল বা ডিভাইস ফিঙ্গারপ্রিন্টিং স্ক্রিপ্ট নেই। সম্পূর্ণ বিজ্ঞাপন ও ট্র্যাকারমুক্ত উন্মুক্ত সফটওয়্যার।'
                : 'We run zero behavioral tracking scripts, third-party analytics pixels, or advertising identifiers. Completely cookie-less architecture.'}
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
              <Key className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'bn' ? '৩. ক্ষণস্থায়ী সল্টেড হ্যাশিং' : '3. Ephemeral Salted HMAC'}
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
              {lang === 'bn'
                ? 'স্প্যাম বা ভুয়া ভোট প্রতিরোধে ক্ষণস্থায়ী SHA-256 হ্যাশ তৈরি হয় যা প্রতি ঘণ্টায় স্বয়ংক্রিয়ভাবে মুছে যায় এবং রিভার্স করা অসম্ভব।'
                : 'Anti-spam rate limits use one-way salted SHA-256 hashes that cycle hourly in volatile memory, preventing voter deanonymization.'}
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'bn' ? '৪. পূর্ণ ট্রানজিট এনক্রিপশন' : '4. End-to-End TLS 1.3'}
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
              {lang === 'bn'
                ? 'ক্লাউডফ্লেয়ার টানেল ও লেটেস্ট TLS 1.3 প্রোটোকল ব্যবহার করে সমস্ত ডেটা ট্রাফিক ক্লায়েন্ট থেকে সার্ভার পর্যন্ত এনক্রিপ্টেড থাকে।'
                : 'All traffic is routed through encrypted Cloudflare edge tunnels with mandatory HSTS and modern TLS 1.3 cryptographic suites.'}
            </p>
          </div>

        </div>

        {/* Database Architecture Breakdown */}
        <div className="p-6 sm:p-12 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-6 shadow-sm">
          <div className="flex items-center gap-3 text-cyan-600 dark:text-cyan-400 font-bold">
            <Database className="w-7 h-7" />
            <h2 className="text-2xl sm:text-3xl text-slate-900 dark:text-white font-extrabold">
              {lang === 'bn' ? 'ডেটাবেসে কী সংরক্ষিত হয় এবং কী হয় না?' : 'What Is Stored vs What Is Never Stored in PostgreSQL?'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* What is NOT stored */}
            <div className="p-6 rounded-2xl bg-red-500/5 border border-red-500/20 space-y-4">
              <h3 className="text-base sm:text-lg font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
                <EyeOff className="w-5 h-5" />
                {lang === 'bn' ? 'কখনোই সংরক্ষিত হয় না (Never Stored):' : 'Never Collected or Stored:'}
              </h3>
              <ul className="space-y-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 font-sans">
                <li className="flex items-start gap-2.5">
                  <span className="text-red-500 font-bold text-base">✕</span>
                  <span>{lang === 'bn' ? 'আপনার নাম, ইমেইল বা ফোন নম্বর' : 'Your name, email address, or phone number'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-red-500 font-bold text-base">✕</span>
                  <span>{lang === 'bn' ? 'আইপি অ্যাড্রেস বা ইন্টারনেট সার্ভিস প্রোভাইডার তথ্য' : 'IP address, ISP metadata, or network telemetry'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-red-500 font-bold text-base">✕</span>
                  <span>{lang === 'bn' ? 'ডিভাইসের নাম, ম্যাক অ্যাড্রেস বা জিপিএস কোঅর্ডিনেট' : 'Device hardware ID, MAC address, or precise GPS coordinates'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-red-500 font-bold text-base">✕</span>
                  <span>{lang === 'bn' ? 'ব্রাউজারের হিস্ট্রি বা ব্যবহারকারী ট্র্যাকিং টোকেন' : 'Browsing history or cross-site tracking identifiers'}</span>
                </li>
              </ul>
            </div>

            {/* What IS stored */}
            <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-4">
              <h3 className="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                {lang === 'bn' ? 'কেবল সংরক্ষিত হয় (Strictly Stored):' : 'Only Structured Incident Data:'}
              </h3>
              <ul className="space-y-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 font-sans">
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-500 font-bold text-base">✓</span>
                  <span>{lang === 'bn' ? 'প্রশাসনিক এলাকা (বিভাগ, জেলা ও থানা/উপজেলা আইডি)' : 'Administrative location IDs (Division, District, Upazila)'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-500 font-bold text-base">✓</span>
                  <span>{lang === 'bn' ? 'সংশ্লিষ্ট সরকারি দপ্তর ও অভিযোগের শ্রেণি' : 'Target government department & categorized complaint type'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-500 font-bold text-base">✓</span>
                  <span>{lang === 'bn' ? 'ঘটনার বিবরণ (ফ্রি-টেক্সট যা আপনি নিজে লেখেন)' : 'Incident narrative description (provided by user)'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-500 font-bold text-base">✓</span>
                  <span>{lang === 'bn' ? 'পাবলিক লেজারের টাইমস্ট্যাম্প ও সমর্থন কাউন্ট' : 'Public ledger timestamp and community upvote counts'}</span>
                </li>
              </ul>
            </div>

          </div>
        </div>

      </main>
    </div>
  );
}
