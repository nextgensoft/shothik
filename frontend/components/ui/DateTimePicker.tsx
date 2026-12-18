'use client';

import React from 'react';
import { Calendar, Clock, X, Sun, Sunset, Moon, Sunrise } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface DateTimePickerProps {
  value: string; // ISO datetime string or YYYY-MM-DDTHH:mm
  onChange: (value: string) => void;
  label?: string;
}

export function DateTimePicker({
  value,
  onChange,
  label,
}: DateTimePickerProps) {
  const { lang } = useI18n();

  // Maximum selectable datetime is right now
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const maxDateTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate()
  )}T${pad(now.getHours())}:${pad(now.getMinutes())}`;

  // Date shortcut helper
  const handleDatePreset = (daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    
    // If value already has a time, keep it, else default to current time
    let timePart = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    if (value && value.includes('T')) {
      timePart = value.split('T')[1].slice(0, 5);
    }
    
    const datePart = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    onChange(`${datePart}T${timePart}`);
  };

  // Time-of-day shortcut helper
  const handleTimePreset = (timeString: string) => {
    let datePart = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    if (value && value.includes('T')) {
      datePart = value.split('T')[0];
    } else if (value && value.length === 10) {
      datePart = value;
    }
    onChange(`${datePart}T${timeString}`);
  };

  // Formatted date and time preview
  const formattedPreview = React.useMemo(() => {
    if (!value) return null;
    try {
      const d = new Date(value);
      if (isNaN(d.getTime())) return value;

      const dateStr = d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      const timeStr = d.toLocaleTimeString(lang === 'bn' ? 'bn-BD' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });

      return `${dateStr}, ${timeStr}`;
    } catch {
      return value;
    }
  }, [value, lang]);

  return (
    <div className="space-y-2.5">
      {label && (
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}

      {/* Date & Time Picker Input */}
      <div className="relative flex items-center">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          <Calendar className="w-4 h-4 text-emerald-700" />
        </div>

        <input
          type="datetime-local" aria-label={label}
          max={maxDateTime}
          value={value ? value.slice(0, 16) : ''}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-10 pr-10 py-2.5 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-700 font-sans cursor-pointer transition-colors"
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
            title={lang === 'bn' ? 'তারিখ ও সময় মুছুন' : 'Clear datetime'}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Quick Date Presets Row */}
      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mr-1 flex items-center gap-1">
          <Clock className="w-3 h-3 text-slate-400" />
          {lang === 'bn' ? 'তারিখ বাছাই:' : 'Date:'}
        </span>

        <button
          type="button"
          onClick={() => handleDatePreset(0)}
          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 hover:bg-emerald-700/10 hover:text-emerald-800 dark:hover:text-emerald-300 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-medium transition-colors cursor-pointer"
        >
          {lang === 'bn' ? 'আজ' : 'Today'}
        </button>

        <button
          type="button"
          onClick={() => handleDatePreset(1)}
          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 hover:bg-emerald-700/10 hover:text-emerald-800 dark:hover:text-emerald-300 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-medium transition-colors cursor-pointer"
        >
          {lang === 'bn' ? 'গতকাল' : 'Yesterday'}
        </button>

        <button
          type="button"
          onClick={() => handleDatePreset(3)}
          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 hover:bg-emerald-700/10 hover:text-emerald-800 dark:hover:text-emerald-300 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-medium transition-colors cursor-pointer"
        >
          {lang === 'bn' ? '৩ দিন আগে' : '3 days ago'}
        </button>

        <button
          type="button"
          onClick={() => handleDatePreset(7)}
          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 hover:bg-emerald-700/10 hover:text-emerald-800 dark:hover:text-emerald-300 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-medium transition-colors cursor-pointer"
        >
          {lang === 'bn' ? '১ সপ্তাহ আগে' : '1 week ago'}
        </button>
      </div>

      {/* Quick Time of Day Presets Row */}
      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mr-1 flex items-center gap-1">
          <Clock className="w-3 h-3 text-slate-400" />
          {lang === 'bn' ? 'সময়কাল:' : 'Time of Day:'}
        </span>

        <button
          type="button"
          onClick={() => handleTimePreset('10:00')}
          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-medium transition-colors cursor-pointer flex items-center gap-1"
        >
          <Sunrise className="w-3 h-3 text-amber-500" />
          <span>{lang === 'bn' ? 'সকাল (১০:০০)' : 'Morning (10 AM)'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleTimePreset('14:00')}
          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-medium transition-colors cursor-pointer flex items-center gap-1"
        >
          <Sun className="w-3 h-3 text-amber-500" />
          <span>{lang === 'bn' ? 'দুপুর (০২:০০)' : 'Afternoon (2 PM)'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleTimePreset('16:30')}
          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 hover:bg-orange-500/10 hover:text-orange-600 dark:hover:text-orange-400 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-medium transition-colors cursor-pointer flex items-center gap-1"
        >
          <Sunset className="w-3 h-3 text-orange-500" />
          <span>{lang === 'bn' ? 'বিকাল (০৪:৩০)' : 'Afternoon (4:30 PM)'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleTimePreset('20:00')}
          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 font-medium transition-colors cursor-pointer flex items-center gap-1"
        >
          <Moon className="w-3 h-3 text-indigo-400" />
          <span>{lang === 'bn' ? 'রাত (০৮:০০)' : 'Night (8 PM)'}</span>
        </button>
      </div>

      {/* Selected DateTime Confirmation Pill */}
      {formattedPreview && (
        <div className="text-[11px] text-red-600 dark:text-red-400 bg-emerald-700/10 px-2.5 py-1 rounded-md border border-emerald-700/20 inline-flex items-center gap-1.5 font-medium animate-in fade-in duration-200">
          <Calendar className="w-3 h-3 text-emerald-700" />
          <span>{lang === 'bn' ? `ঘটনার তারিখ ও সময়: ${formattedPreview}` : `Incident Date & Time: ${formattedPreview}`}</span>
        </div>
      )}
    </div>
  );
}
