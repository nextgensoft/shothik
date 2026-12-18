'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MapPin,
  Building2,
  AlertCircle,
  FileText,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { CreateReportPayload } from '@/types';
import { Button } from '@/components/ui/Button';
import { DateTimePicker } from '@/components/ui/DateTimePicker';

interface CascadingReportFormProps {
  onSuccess?: () => void;
}

export function CascadingReportForm({ onSuccess }: CascadingReportFormProps) {
  const { lang, t, toBanglaNumber } = useI18n();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [divisionId, setDivisionId] = useState<string>('');
  const [districtId, setDistrictId] = useState<string>('');
  const [upazilaId, setUpazilaId] = useState<string>('');
  const [departmentId, setDepartmentId] = useState<string>('');
  const [complaintTypeId, setComplaintTypeId] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [incidentDate, setIncidentDate] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [createdReportId, setCreatedReportId] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  // 1. Fetch Divisions
  const { data: divisions, isLoading: loadingDivisions } = useQuery({
    queryKey: ['divisions'],
    queryFn: () => api.getDivisions(),
    staleTime: Infinity,
  });

  // 2. Fetch Districts (enabled once division is chosen)
  const { data: districts, isLoading: loadingDistricts } = useQuery({
    queryKey: ['districts', divisionId],
    queryFn: () => api.getDistricts(divisionId),
    enabled: !!divisionId,
    staleTime: Infinity,
  });

  // 3. Fetch Upazilas (enabled once district is chosen)
  const { data: upazilas, isLoading: loadingUpazilas } = useQuery({
    queryKey: ['upazilas', districtId],
    queryFn: () => api.getUpazilas(districtId),
    enabled: !!districtId,
    staleTime: Infinity,
  });

  // 4. Fetch Departments
  const { data: departments, isLoading: loadingDepartments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.getDepartments(),
    staleTime: Infinity,
  });

  // 5. Fetch Department Complaint Types (enabled once department is chosen)
  const { data: complaintTypeData, isLoading: loadingComplaintTypes } = useQuery({
    queryKey: ['complaintTypes', departmentId],
    queryFn: () => api.getComplaintTypes(departmentId),
    enabled: !!departmentId,
    staleTime: Infinity,
  });

  // Submit Mutation
  const createMutation = useMutation({
    mutationFn: (payload: CreateReportPayload) => api.createReport(payload),
    onSuccess: (data) => {
      setCreatedReportId(data.id || '');
      setIsSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['heatmap'] });
    },
    onError: (err: Error) => {
      setFormError(err.message || t.error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (description.trim().length < 20) {
      setFormError(t.charMinNotice);
      return;
    }

    let fullDesc = description.trim();
    if (incidentDate.trim()) {
      fullDesc += `\n[ঘটনার সময়কাল]: ${incidentDate.trim()}`;
    }

    createMutation.mutate({
      upazilaId,
      departmentId,
      complaintTypeId,
      description: fullDesc,
    });
  };

  const resetForm = () => {
    setStep(1);
    setDivisionId('');
    setDistrictId('');
    setUpazilaId('');
    setDepartmentId('');
    setComplaintTypeId('');
    setDescription('');
    setCreatedReportId('');
    setIsSubmitted(false);
    setFormError(null);
  };

  // ── Success View ──
  if (isSubmitted) {
    return (
      <div className="py-8 text-center flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center animate-pulse">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.submitSuccessTitle}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
          {t.submitSuccessDesc}
        </p>

        {createdReportId && (
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 font-mono text-xs max-w-xs w-full space-y-1">
            <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
              <span>{lang === 'bn' ? 'কেস ট্র্যাকিং নম্বর' : 'CASE ID'}</span>
              <span className="font-bold text-red-600 dark:text-red-400 text-sm">
                #{createdReportId.slice(0, 8).toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between items-center text-[11px] text-slate-400">
              <span>{lang === 'bn' ? 'স্ট্যাটাস' : 'STATUS'}</span>
              <span className="text-amber-500 font-semibold">{lang === 'bn' ? 'পর্যালোচনাধীন' : 'PENDING'}</span>
            </div>
          </div>
        )}

        <div className="pt-4 flex flex-col sm:flex-row gap-3">
          <Button variant="outline" onClick={resetForm}>
            {t.submitAnother}
          </Button>
          {onSuccess && (
            <Button variant="signal" onClick={onSuccess}>
              {t.close}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* 4-Step Progress Bar */}
      <div className="grid grid-cols-4 gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              step >= i ? 'bg-red-500 shadow-sm shadow-red-500/40' : 'bg-slate-200 dark:bg-slate-800'
            }`}
          />
        ))}
      </div>

      {/* Step Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3.5">
        <div>
          <span className="text-xs sm:text-sm font-mono font-bold text-red-600 dark:text-red-400 uppercase tracking-widest">
            {lang === 'bn' ? `ধাপ ${toBanglaNumber(step)} / ${toBanglaNumber(4)}` : `Step ${step} of 4`}
          </span>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {step === 1 && t.formStep1Title}
            {step === 2 && t.formStep2Title}
            {step === 3 && t.formStep3Title}
            {step === 4 && t.formStep4Title}
          </h3>
        </div>
        <div className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm hidden sm:block">
          {step === 1 && t.formStep1Desc}
          {step === 2 && t.formStep2Desc}
          {step === 3 && t.formStep3Desc}
          {step === 4 && t.formStep4Desc}
        </div>
      </div>

      {formError && (
        <div className="p-3.5 rounded-lg bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* ── STEP 1: Location Cascade ── */}
      {step === 1 && (
        <div className="space-y-4 animate-in fade-in-50 duration-200">
          {/* Division */}
          <div>
            <label htmlFor="cascading-division-select" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              ১. {t.selectDivision}
            </label>
            <div className="relative">
              <select
                id="cascading-division-select"
                name="divisionId"
                aria-label={t.selectDivision}
                title={t.selectDivision}
                value={divisionId}
                onChange={(e) => {
                  setDivisionId(e.target.value);
                  setDistrictId('');
                  setUpazilaId('');
                }}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl text-sm sm:text-base bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 font-sans cursor-pointer touch-manipulation appearance-none pr-10 font-medium"
              >
                <option value="" className="bg-white dark:bg-[#121824] text-slate-900 dark:text-slate-100">{t.selectDivision}</option>
                {Array.isArray(divisions) &&
                  divisions.map((div) => (
                    <option key={div.id} value={div.id} className="bg-white dark:bg-[#121824] text-slate-900 dark:text-slate-100">
                      {lang === 'bn' ? (div.nameBn || div.nameEn) : (div.nameEn || div.nameBn)}
                    </option>
                  ))}
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* District */}
          <div>
            <label htmlFor="cascading-district-select" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              ২. {t.selectDistrict}
            </label>
            <div className="relative">
              <select
                id="cascading-district-select"
                name="districtId"
                aria-label={t.selectDistrict}
                title={t.selectDistrict}
                value={districtId}
                disabled={!divisionId || loadingDistricts}
                onChange={(e) => {
                  setDistrictId(e.target.value);
                  setUpazilaId('');
                }}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl text-sm sm:text-base bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 font-sans disabled:opacity-40 cursor-pointer touch-manipulation appearance-none pr-10 disabled:cursor-not-allowed font-medium"
              >
                <option value="" className="bg-white dark:bg-[#121824] text-slate-900 dark:text-slate-100">{t.selectDistrict}</option>
                {Array.isArray(districts) &&
                  districts.map((dist) => (
                    <option key={dist.id} value={dist.id} className="bg-white dark:bg-[#121824] text-slate-900 dark:text-slate-100">
                      {lang === 'bn' ? (dist.nameBn || dist.nameEn) : (dist.nameEn || dist.nameBn)}
                    </option>
                  ))}
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Upazila / Thana */}
          <div>
            <label htmlFor="cascading-upazila-select" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              ৩. {t.selectUpazila}
            </label>
            <div className="relative">
              <select
                id="cascading-upazila-select"
                name="upazilaId"
                aria-label={t.selectUpazila}
                title={t.selectUpazila}
                value={upazilaId}
                disabled={!districtId || loadingUpazilas}
                onChange={(e) => setUpazilaId(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl text-sm sm:text-base bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 font-sans disabled:opacity-40 cursor-pointer touch-manipulation appearance-none pr-10 disabled:cursor-not-allowed font-medium"
              >
                <option value="" className="bg-white dark:bg-[#121824] text-slate-900 dark:text-slate-100">{t.selectUpazila}</option>
                {Array.isArray(upazilas) &&
                  upazilas.map((upa) => (
                    <option key={upa.id} value={upa.id} className="bg-white dark:bg-[#121824] text-slate-900 dark:text-slate-100">
                      {lang === 'bn' ? (upa.nameBn || upa.nameEn) : (upa.nameEn || upa.nameBn)}
                    </option>
                  ))}
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 2: Department Selection ── */}
      {step === 2 && (
        <div className="space-y-3 animate-in fade-in-50 duration-200">
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            {t.selectDepartment}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[320px] overflow-y-auto pr-1">
            {Array.isArray(departments) &&
              departments.map((dept) => (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => {
                    setDepartmentId(dept.id);
                    setComplaintTypeId('');
                  }}
                  className={`p-3.5 rounded-xl text-left text-sm sm:text-base font-medium border transition-all flex items-center gap-3 cursor-pointer ${
                    departmentId === dept.id
                      ? 'bg-red-500/10 dark:bg-red-500/20 border-red-500 text-red-600 dark:text-white font-semibold shadow-sm ring-1 ring-red-500'
                      : 'bg-slate-50 dark:bg-[#121824] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Building2
                    className={`w-5 h-5 shrink-0 ${
                      departmentId === dept.id ? 'text-red-500' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate font-semibold">
                    {lang === 'bn' ? (dept.nameBn || dept.nameEn) : (dept.nameEn || dept.nameBn)}
                  </span>
                </button>
              ))}
          </div>
        </div>
      )}

      {/* ── STEP 3: Dynamic Complaint Type Selection ── */}
      {step === 3 && (
        <div className="space-y-3 animate-in fade-in-50 duration-200">
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            {t.selectComplaintType}
          </label>
          <div className="grid grid-cols-1 gap-2.5 max-h-[320px] overflow-y-auto pr-1">
            {Array.isArray(complaintTypeData?.complaintTypes) &&
              complaintTypeData.complaintTypes.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setComplaintTypeId(type.id)}
                  className={`p-3.5 rounded-xl text-left text-sm sm:text-base font-medium border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    complaintTypeId === type.id
                      ? 'bg-red-500/10 dark:bg-red-500/20 border-red-500 text-red-600 dark:text-white font-semibold shadow-sm ring-1 ring-red-500'
                      : 'bg-slate-50 dark:bg-[#121824] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="font-semibold">
                    {lang === 'bn' ? (type.nameBn || type.nameEn) : (type.nameEn || type.nameBn)}
                  </span>
                  {type.isUniversal && (
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-white/10 font-bold">
                      {lang === 'bn' ? 'সাধারণ' : 'Universal'}
                    </span>
                  )}
                </button>
              ))}
          </div>
        </div>
      )}

      {/* ── STEP 4: Narrative Description ── */}
      {step === 4 && (
        <div className="space-y-4 animate-in fade-in-50 duration-200">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                {t.descriptionLabel}
              </label>
              <span
                className={`text-xs sm:text-sm font-mono font-bold ${
                  description.length < 20
                    ? 'text-amber-600 dark:text-amber-400'
                    : description.length > 1900
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {toBanglaNumber(description.length)} / {toBanglaNumber(2000)}{' '}
                {t.charCounter}
              </span>
            </div>

            <textarea
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.descriptionPlaceholder}
              maxLength={2000}
              className="w-full p-4 rounded-xl text-sm sm:text-base bg-slate-50 dark:bg-[#121824] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 font-sans leading-relaxed resize-none"
            />
            {description.length < 20 && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1 font-medium">
                <AlertCircle className="w-4 h-4" />
                {t.charMinNotice}
              </p>
            )}
          </div>

          {/* Date of Incident Picker */}
          <div className="pt-2 border-t border-slate-200 dark:border-white/5">
            <DateTimePicker
              label={lang === 'bn' ? 'ঘটনার তারিখ (ঐচ্ছিক)' : 'Date of Incident (Optional)'}
              value={incidentDate}
              onChange={setIncidentDate}
            />
          </div>

          {/* Anonymity Footnote */}
          <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs sm:text-sm font-medium">
            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{t.badgeAnonymousTooltip}</span>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-white/10">
        {step > 1 ? (
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setStep((step - 1) as 1 | 2 | 3 | 4)}
            className="text-sm font-bold"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            {t.formBack}
          </Button>
        ) : (
          <div />
        )}

        {step < 4 ? (
          <Button
            type="button"
            variant="signal"
            size="md"
            disabled={
              (step === 1 && !upazilaId) ||
              (step === 2 && !departmentId) ||
              (step === 3 && !complaintTypeId)
            }
            onClick={() => setStep((step + 1) as 1 | 2 | 3 | 4)}
            className="text-sm font-bold"
          >
            {t.formNext}
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        ) : (
          <Button
            type="button"
            variant="signal"
            size="lg"
            isLoading={createMutation.isPending}
            disabled={description.trim().length < 20 || createMutation.isPending}
            onClick={handleSubmit}
            className="text-base font-bold px-6 py-3"
          >
            <Sparkles className="w-4 h-4 mr-1.5" />
            {createMutation.isPending ? t.submittingButton : t.submitButton}
          </Button>
        )}
      </div>
    </div>
  );
}
