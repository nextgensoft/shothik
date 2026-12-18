'use client';

import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, AlertCircle, Edit3 } from 'lucide-react';
import { DirectoryEntry, SuggestEditPayload } from '@/types';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';

interface SuggestEditModalProps {
  entry: DirectoryEntry | null;
  isOpen: boolean;
  onClose: () => void;
}

export function SuggestEditModal({ entry, isOpen, onClose }: SuggestEditModalProps) {
  const { lang, t } = useI18n();
  const queryClient = useQueryClient();

  const [suggestedName, setSuggestedName] = useState('');
  const [suggestedTitle, setSuggestedTitle] = useState('');
  const [suggestedOffice, setSuggestedOffice] = useState('');
  const [suggestedRoomNo, setSuggestedRoomNo] = useState('');
  const [suggestedPhone, setSuggestedPhone] = useState('');
  const [suggestedMobile, setSuggestedMobile] = useState('');
  const [suggestedEmail, setSuggestedEmail] = useState('');
  const [suggestedAddress, setSuggestedAddress] = useState('');
  const [reason, setReason] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (payload: SuggestEditPayload) => {
      if (!entry) throw new Error('No entry selected');
      return api.suggestDirectoryEdit(entry.id, payload);
    },
    onSuccess: () => {
      setIsSuccess(true);
      queryClient.invalidateQueries({ queryKey: ['directory'] });
    },
    onError: (err: Error) => {
      setError(err.message || t.error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    mutation.mutate({
      suggestedName: suggestedName.trim() || undefined,
      suggestedTitle: suggestedTitle.trim() || undefined,
      suggestedOffice: suggestedOffice.trim() || undefined,
      suggestedRoomNo: suggestedRoomNo.trim() || undefined,
      suggestedPhone: suggestedPhone.trim() || undefined,
      suggestedMobile: suggestedMobile.trim() || undefined,
      suggestedEmail: suggestedEmail.trim() || undefined,
      suggestedAddress: suggestedAddress.trim() || undefined,
      reason: reason.trim() || undefined,
    });
  };

  const handleClose = () => {
    setIsSuccess(false);
    setError(null);
    setSuggestedName('');
    setSuggestedTitle('');
    setSuggestedOffice('');
    setSuggestedRoomNo('');
    setSuggestedPhone('');
    setSuggestedMobile('');
    setSuggestedEmail('');
    setSuggestedAddress('');
    setReason('');
    onClose();
  };

  if (!entry) return null;

  return (
    <Sheet open={isOpen} onOpenChange={handleClose}>
      <SheetContent side="center" className="editOffice sm:max-w-2xl">
        <SheetHeader>
          <div className="flex items-center gap-2 text-emerald-400">
            <Edit3 className="w-5 h-5" />
            <SheetTitle>{t.suggestModalTitle}</SheetTitle>
          </div>
          <SheetDescription>{t.suggestModalSubtitle}</SheetDescription>
        </SheetHeader>

        {isSuccess ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-sm text-slate-200">{t.suggestSuccess}</p>
            <Button variant="outline" size="sm" onClick={handleClose}>
              {t.close}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && (
              <div className="p-2.5 rounded-lg bg-red-500/15 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="suggest-0" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-0.5">
                  {t.suggestName}
                </label>
                <input id="suggest-0"
                  type="text"
                  value={suggestedName}
                  onChange={(e) => setSuggestedName(e.target.value)}
                  placeholder={entry.officerName}
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-sans"
                />
              </div>

              <div>
                <label htmlFor="suggest-1" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-0.5">
                  {t.suggestTitle}
                </label>
                <input id="suggest-1"
                  type="text"
                  value={suggestedTitle}
                  onChange={(e) => setSuggestedTitle(e.target.value)}
                  placeholder={entry.officerTitle || entry.title || ''}
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-sans"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="suggest-2" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-0.5">
                  {lang === 'bn' ? 'কার্যালয় / দপ্তর' : 'Office / Building'}
                </label>
                <input id="suggest-2"
                  type="text"
                  value={suggestedOffice}
                  onChange={(e) => setSuggestedOffice(e.target.value)}
                  placeholder={entry.office || (lang === 'bn' ? 'যেমন: ডিসি অফিস' : 'e.g. DC Office')}
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-sans"
                />
              </div>

              <div>
                <label htmlFor="suggest-3" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-0.5">
                  {lang === 'bn' ? 'কক্ষ নম্বর' : 'Room No'}
                </label>
                <input id="suggest-3"
                  type="text"
                  value={suggestedRoomNo}
                  onChange={(e) => setSuggestedRoomNo(e.target.value)}
                  placeholder={entry.roomNo || 'e.g. ১০২'}
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="suggest-4" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-0.5">
                  {lang === 'bn' ? 'ফোন (অফিস)' : 'Office Phone'}
                </label>
                <input id="suggest-4"
                  type="text"
                  value={suggestedPhone}
                  onChange={(e) => setSuggestedPhone(e.target.value)}
                  placeholder={entry.phone || '০২-XXXXXXX'}
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label htmlFor="suggest-5" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-0.5">
                  {lang === 'bn' ? 'মোবাইল' : 'Mobile'}
                </label>
                <input id="suggest-5"
                  type="text"
                  value={suggestedMobile}
                  onChange={(e) => setSuggestedMobile(e.target.value)}
                  placeholder={entry.mobile || '০১XXXXXXXXX'}
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label htmlFor="suggest-6" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-0.5">
                  {lang === 'bn' ? 'ইমেইল' : 'Email'}
                </label>
                <input id="suggest-6"
                  type="email"
                  value={suggestedEmail}
                  onChange={(e) => setSuggestedEmail(e.target.value)}
                  placeholder={entry.email || 'name@domain.gov.bd'}
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label htmlFor="suggest-7" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-0.5">
                {lang === 'bn' ? 'অফিসের ঠিকানা' : 'Office Address'}
              </label>
              <input id="suggest-7"
                type="text"
                value={suggestedAddress}
                onChange={(e) => setSuggestedAddress(e.target.value)}
                placeholder={entry.address || ''}
                className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-sans"
              />
            </div>

            <div>
              <label htmlFor="suggest-8" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-0.5">
                {t.suggestReason}
              </label>
              <textarea id="suggest-8"
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: গত সপ্তাহে নতুন কর্মকর্তা যোগদান করেছেন...' : 'e.g. New officer joined last week...'}
                className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none font-sans"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
              <Button type="button" variant="ghost" size="sm" onClick={handleClose}>
                {t.close}
              </Button>
              <Button type="submit" variant="signal" size="sm" isLoading={mutation.isPending}>
                {t.suggestSubmit}
              </Button>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
