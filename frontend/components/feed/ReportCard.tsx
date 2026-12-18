'use client';

import { useState, useMemo } from 'react';
import {
  MapPin,
  Building2,
  Share2,
  Check,
  Clock,
  Calendar,
  UserCheck,
  Banknote,
} from 'lucide-react';
import { Report } from '@/types';
import { useI18n } from '@/lib/i18n';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { UpvoteButton } from './UpvoteButton';
import { formatIncidentDateTime } from '@/lib/date-utils';

interface ReportCardProps {
  report: Report;
}

export function ReportCard({ report }: ReportCardProps) {
  const { lang, t, toBanglaNumber } = useI18n();
  const [copied, setCopied] = useState(false);

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return lang === 'bn' ? 'কিছুক্ষণ আগে' : 'just now';
    }

    const minutes = Math.floor(diffInSeconds / 60);
    if (minutes < 60) {
      return lang === 'bn'
        ? `${toBanglaNumber(minutes)} মিনিট ${t.reportedAgo}`
        : `${minutes}m ${t.reportedAgo}`;
    }

    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return lang === 'bn'
        ? `${toBanglaNumber(hours)} ঘণ্টা ${t.reportedAgo}`
        : `${hours}h ${t.reportedAgo}`;
    }

    const days = Math.floor(hours / 24);
    return lang === 'bn'
      ? `${toBanglaNumber(days)} দিন ${t.reportedAgo}`
      : `${days}d ${t.reportedAgo}`;
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/#report-${report.id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Extract forensic metadata embedded in description (incident date, officer)
  const { cleanDescription, incidentDateTime, officerInfo } = useMemo(() => {
    let text = report.description || '';
    let extractedDate: string | null = null;
    let extractedOfficer: string | null = null;

    // Pattern for incident date (matches all Bengali Unicode spellings of সময়কাল / সময়কাল / তারিখ / Incident Date)
    const dateMatch =
      text.match(/\[(?:ঘটনার\s*[\u0980-\u09FF\s\/\-_]+|Incident\s*(?:Date|Time|DateTime)?)\]:\s*([^\n\r\]]+)/i) ||
      text.match(/\[[^\]]*\]:\s*(\d{4}-\d{2}-\d{2}(?:[T\s]\d{2}:\d{2}(?::\d{2})?)?)/i);

    if (dateMatch) {
      extractedDate = dateMatch[1].trim();
      text = text.replace(dateMatch[0], '').trim();
    }

    // Pattern for officer info (matches সংশ্লিষ্ট কর্মকর্তা, কর্মকর্তার তথ্য, Officer Info etc.)
    const officerMatch = text.match(
      /\[(?:[^\u0000-\u007F]*কর্মকর্তা[^\u0000-\u007F\n\r]*|Officer[^\n\r\]]*)\]:\s*([^\n\r\]]+)/i
    );
    if (officerMatch) {
      extractedOfficer = officerMatch[1].trim();
      text = text.replace(officerMatch[0], '').trim();
    }

    return {
      cleanDescription: text,
      incidentDateTime: extractedDate,
      officerInfo: extractedOfficer,
    };
  }, [report.description]);

  const division = report.division || report.upazila?.district?.division;
  const district = report.district || report.upazila?.district;
  const upazila = report.upazila;
  const department = report.department;
  const complaintType = report.complaintType;

  return (
    <Card
      id={`report-${report.id}`}
      hoverEffect
      className="p-5 sm:p-6 flex flex-col justify-between gap-4 group bg-white dark:bg-[#121824] border-slate-200 dark:border-white/10 transition-colors shadow-sm"
    >
      {/* Top Meta: Department, Complaint Type, Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-white/10 pb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Department Badge */}
          {department && (
            <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-50 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100 text-sm font-bold">
              <Building2 className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'bn' ? (department.nameBn || department.nameEn) : (department.nameEn || department.nameBn)}
              </span>
            </div>
          )}

          {/* Specific Complaint Type */}
          {complaintType && (
            <span className="px-3 py-1 rounded text-xs sm:text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10">
              {lang === 'bn' ? (complaintType.nameBn || complaintType.nameEn) : (complaintType.nameEn || complaintType.nameBn)}
            </span>
          )}
        </div>

        {/* Status Badge */}
        <Badge status={report.status} size="md" className="text-xs sm:text-sm font-semibold">
          {report.status === 'PENDING' && (lang === 'bn' ? 'পর্যালোচনাধীন' : 'Pending Review')}
          {report.status === 'UNDER_REVIEW' && (lang === 'bn' ? 'তদন্তাধীন' : 'Under Review')}
          {report.status === 'VERIFIED' && (lang === 'bn' ? 'যাচাইকৃত' : 'Verified')}
          {report.status === 'RESOLVED' && (lang === 'bn' ? 'মীমাংসিত' : 'Resolved')}
          {report.status === 'REJECTED' && (lang === 'bn' ? 'বাতিলকৃত' : 'Rejected')}
        </Badge>
      </div>

      {/* Location Hierarchy + Case ID at the Right */}
      <div className="flex items-center justify-between gap-2 text-sm sm:text-base font-medium">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 flex-wrap">
          <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
          {division && (
            <>
              <span>
                {lang === 'bn' ? (division.nameBn || division.nameEn) : (division.nameEn || division.nameBn)}
              </span>
              <span className="text-slate-400 dark:text-slate-600">›</span>
            </>
          )}
          {district && (
            <>
              <span>
                {lang === 'bn' ? (district.nameBn || district.nameEn) : (district.nameEn || district.nameBn)}
              </span>
              <span className="text-slate-400 dark:text-slate-600">›</span>
            </>
          )}
          {upazila && (
            <span className="text-slate-900 dark:text-slate-100 font-bold">
              {lang === 'bn' ? (upazila.nameBn || upazila.nameEn) : (upazila.nameEn || upazila.nameBn)}
            </span>
          )}
        </div>

        {/* Case Number Badge */}
        <span className="font-mono text-xs sm:text-sm font-bold px-2.5 py-1 rounded bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 tracking-wider shrink-0">
          #{report.id.slice(0, 8).toUpperCase()}
        </span>
      </div>

      {/* Incident Narrative (Clean without bracket tags) */}
      <p className="text-base sm:text-lg text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap break-words font-sans">
        {cleanDescription}
      </p>

      {/* Forensic Metadata Badges (Financial Loss / Date / Officer) */}
      {(report.bribeAmount || incidentDateTime || officerInfo) && (
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {report.bribeAmount && report.bribeAmount > 0 ? (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm sm:text-base font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 font-mono">
              <Banknote className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'bn' ? 'ঘুষ দাবি:' : 'Demanded:'}{' '}
                <strong className="font-extrabold">
                  {lang === 'bn' ? `৳ ${toBanglaNumber(report.bribeAmount.toLocaleString())}` : `৳ ${report.bribeAmount.toLocaleString()}`}
                </strong>
                {report.lossType && (
                  <span className="text-xs ml-1.5 opacity-85 font-sans font-normal">
                    ({report.lossType === 'DIRECT_BRIBE' ? (lang === 'bn' ? 'ঘুষ' : 'Bribe') :
                      report.lossType === 'SPEED_MONEY' ? (lang === 'bn' ? 'স্পিড মানি' : 'Speed Money') :
                      report.lossType === 'EXTORTION' ? (lang === 'bn' ? 'চাঁদাবাজি' : 'Extortion') :
                      report.lossType === 'UNOFFICIAL_FEE' ? (lang === 'bn' ? 'অবৈধ ফি' : 'Fee') :
                      (lang === 'bn' ? 'আর্থিক ক্ষতি' : 'Loss')})
                  </span>
                )}
              </span>
            </div>
          ) : null}

          {incidentDateTime && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium bg-amber-50 dark:bg-amber-500/10 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-500/20">
              <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                {lang === 'bn' ? 'ঘটনার সময়কাল:' : 'Incident Time:'}{' '}
                <strong className="font-bold">
                  {formatIncidentDateTime(incidentDateTime, lang)}
                </strong>
              </span>
            </div>
          )}

          {officerInfo && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/10">
              <UserCheck className="w-4 h-4 text-slate-500 shrink-0" />
              <span>
                {lang === 'bn' ? 'অভিযুক্ত কর্মকর্তা:' : 'Officer:'}{' '}
                <strong className="font-bold">{officerInfo}</strong>
              </span>
            </div>
          )}
        </div>
      )}

      {/* Bottom Footer: Verification Upvote, Time & Share */}
      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-3.5">
          <UpvoteButton
            reportId={report.id}
            initialUpvotes={report.upvotes}
            initialDownvotes={report.downvotes}
          />
          <div className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-mono font-medium">
            <Clock className="w-4 h-4" />
            <span>{formatTimeAgo(report.createdAt)}</span>
          </div>
        </div>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-2 min-h-[38px] min-w-[38px] rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label={t.shareReport}
          title={t.shareReport}
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-500" />
              <span className="text-xs text-emerald-500 font-bold font-mono">{t.copied}</span>
            </>
          ) : (
            <Share2 className="w-4 h-4" />
          )}
        </button>
      </div>
    </Card>
  );
}
