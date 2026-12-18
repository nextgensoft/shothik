'use client';

import { useState } from 'react';
import {
  Phone,
  Smartphone,
  Mail,
  Copy,
  Check,
  UserCheck,
  Building2,
  MapPin,
  Edit3,
  Briefcase,
  DoorOpen,
} from 'lucide-react';
import { DirectoryEntry } from '@/types';
import { useI18n } from '@/lib/i18n';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface DirectoryCardProps {
  entry: DirectoryEntry;
  onSuggestEdit: (entry: DirectoryEntry) => void;
}

export function DirectoryCard({ entry, onSuggestEdit }: DirectoryCardProps) {
  const { lang, t } = useI18n();
  const [copiedType, setCopiedType] = useState<'phone' | 'mobile' | 'email' | null>(null);

  const copyToClipboard = (text: string, type: 'phone' | 'mobile' | 'email') => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    }
  };

  return (
    <Card hoverEffect className="p-5 sm:p-6 flex flex-col justify-between gap-4 group">
      <div className="space-y-3.5">
        {/* Header: Department & Upazila */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
          <div className="flex items-center gap-1.5 text-sm text-emerald-800 dark:text-emerald-300 font-bold truncate">
            <Building2 className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {entry.department
                ? lang === 'bn'
                  ? entry.department.nameBn
                  : entry.department.nameEn
                : 'Government Sector'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {entry.isVerified && <span className="inline-flex items-center gap-1 text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <Check className="w-3 h-3" />
              <span>{lang === 'bn' ? 'যাচাইকৃত' : 'Verified'}</span>
            </span>}

            {entry.upazila && (
              <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 font-semibold">
                <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>{lang === 'bn' ? entry.upazila.nameBn : entry.upazila.nameEn}</span>
              </div>
            )}
          </div>
        </div>

        {/* Officer Name & Title */}
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300 shrink-0 mt-0.5">
            <UserCheck className="w-6 h-6 text-emerald-500" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white group-hover:text-emerald-700 transition-colors leading-snug">
              {entry.officerName}
            </h4>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 font-medium mt-0.5 leading-relaxed font-sans">
              {entry.officerTitle || entry.title}
            </p>
          </div>
        </div>

        {/* Office & Room Badges */}
        {(entry.office || entry.roomNo) && (
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-white/5 p-2.5 rounded-lg border border-slate-200 dark:border-white/5">
            {entry.office && (
              <div className="flex items-center gap-1.5 truncate font-medium">
                <Briefcase className="w-4 h-4 text-indigo-500 shrink-0" />
                <span className="truncate">{entry.office}</span>
              </div>
            )}
            {entry.roomNo && (
              <div className="flex items-center gap-1 text-xs font-mono text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-white/10 shrink-0 ml-auto font-bold">
                <DoorOpen className="w-3.5 h-3.5 text-amber-500" />
                <span>{lang === 'bn' ? `কক্ষ: ${entry.roomNo}` : `Room: ${entry.roomNo}`}</span>
              </div>
            )}
          </div>
        )}

        {/* Email Address */}
        {entry.email && (
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm bg-slate-50 dark:bg-white/5 px-3 py-2 rounded-lg border border-slate-200 dark:border-white/5">
            <div className="flex items-center gap-2 truncate text-slate-700 dark:text-slate-300">
              <Mail className="w-4 h-4 text-red-500 shrink-0" />
              <span className="font-mono text-xs sm:text-sm truncate">{entry.email}</span>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(entry.email!, 'email')}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-500 dark:text-slate-400 transition-colors shrink-0"
              title="Copy Email"
            >
              {copiedType === 'email' ? (
                <Check className="w-4 h-4 text-emerald-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Footer: Phone Number & Mobile Contacts */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3.5 border-t border-slate-200 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-2">
          {/* Office Phone */}
          {entry.phone && (
            <button
              type="button"
              onClick={() => copyToClipboard(entry.phone!, 'phone')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all active:scale-95 cursor-pointer"
              title={t.copyPhone}
            >
              {copiedType === 'phone' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Phone className="w-3.5 h-3.5" />
                  <span>{entry.phone}</span>
                  <Copy className="w-3 h-3 ml-0.5 opacity-60" />
                </>
              )}
            </button>
          )}

          {/* Mobile Number */}
          {entry.mobile && (
            <button
              type="button"
              onClick={() => copyToClipboard(entry.mobile!, 'mobile')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all active:scale-95 cursor-pointer"
              title="Copy Mobile"
            >
              {copiedType === 'mobile' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{entry.mobile}</span>
                  <Copy className="w-3 h-3 ml-0.5 opacity-60" />
                </>
              )}
            </button>
          )}

          {!entry.phone && !entry.mobile && (
            <span className="text-xs sm:text-sm text-slate-400 dark:text-slate-500 font-mono italic">
              {lang === 'bn' ? 'নম্বর সংরক্ষিত নেই' : 'No phone listed'}
            </span>
          )}
        </div>

        {/* Suggest Transfer / Edit Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onSuggestEdit(entry)}
          className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 gap-1.5 p-2 ml-auto"
          title={t.suggestEdit}
        >
          <Edit3 className="w-4 h-4" />
          <span className="hidden sm:inline">{t.suggestEdit}</span>
        </Button>
      </div>
    </Card>
  );
}

