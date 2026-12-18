'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ShieldCheck,
  ArrowLeft,
  Lock,
  EyeOff,
  Radio,
  MapPin,
  Building2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Layers,
  FileText,
  Clock,
  Send,
  HelpCircle,
  Check,
  ChevronRight,
  ChevronDown,
  Banknote,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { api } from '@/lib/api';
import { Header } from '@/components/common/Header';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DateTimePicker } from '@/components/ui/DateTimePicker';

export default function ReportPage() {
  const { lang, t, toBanglaNumber } = useI18n();
  const router = useRouter();
  const queryClient = useQueryClient();

  // Form State
  const [divisionId, setDivisionId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [complaintTypeId, setComplaintTypeId] = useState('');
  const [bribeAmount, setBribeAmount] = useState<string>('');
  const [lossType, setLossType] = useState<string>('DIRECT_BRIBE');
  const [description, setDescription] = useState('');
  const [officerInfo, setOfficerInfo] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedReport, setSubmittedReport] = useState<any>(null);

  // 0. Fetch Public System Config
  const { data: systemConfig } = useQuery({
    queryKey: ['public-system-config'],
    queryFn: () => api.getSystemConfig(),
    staleTime: 30000,
  });

  const isSubmissionsPaused = systemConfig?.featureFlags?.publicSubmissions === false;

  // 1. Fetch Divisions
  const { data: divisions = [], isLoading: loadingDivisions } = useQuery({
    queryKey: ['locations', 'divisions'],
    queryFn: api.getDivisions,
    staleTime: Infinity,
  });

  // 2. Fetch Districts (cascading from Division)
  const { data: districts = [], isLoading: loadingDistricts } = useQuery({
    queryKey: ['locations', 'districts', divisionId],
    queryFn: () => api.getDistricts(divisionId),
    enabled: Boolean(divisionId),
    staleTime: Infinity,
  });

  // 3. Fetch Upazilas (cascading from District)
  const { data: upazilas = [], isLoading: loadingUpazilas } = useQuery({
    queryKey: ['locations', 'upazilas', districtId],
    queryFn: () => api.getUpazilas(districtId),
    enabled: Boolean(districtId),
    staleTime: Infinity,
  });

  // 4. Fetch Departments
  const { data: departments = [], isLoading: loadingDepartments } = useQuery({
    queryKey: ['departments'],
    queryFn: api.getDepartments,
    staleTime: Infinity,
  });

  // 5. Fetch Dynamic Complaint Types for selected Department
  const { data: complaintTypeData, isLoading: loadingComplaintTypes } = useQuery({
    queryKey: ['departments', departmentId, 'complaintTypes'],
    queryFn: () => api.getComplaintTypes(departmentId),
    enabled: Boolean(departmentId),
    staleTime: Infinity,
  });

  const complaintTypes = complaintTypeData?.complaintTypes || [];

  // Selected names for live forensic ledger summary
  const selectedDivision = useMemo(
    () => divisions.find((d) => d.id === divisionId),
    [divisions, divisionId]
  );
  const selectedDistrict = useMemo(
    () => districts.find((d) => d.id === districtId),
    [districts, districtId]
  );
  const selectedUpazila = useMemo(
    () => upazilas.find((u) => u.id === upazilaId),
    [upazilas, upazilaId]
  );
  const selectedDepartment = useMemo(
    () => departments.find((d) => d.id === departmentId),
    [departments, departmentId]
  );
  const selectedComplaintType = useMemo(
    () => complaintTypes.find((c) => c.id === complaintTypeId),
    [complaintTypes, complaintTypeId]
  );

  // Completion calculation
  const isLocationComplete = Boolean(divisionId && districtId && upazilaId);
  const isDepartmentComplete = Boolean(departmentId);
  const isComplaintTypeComplete = Boolean(complaintTypeId);
  const isNarrativeValid = description.trim().length >= 20;
  const isFormValid =
    isLocationComplete &&
    isDepartmentComplete &&
    isComplaintTypeComplete &&
    isNarrativeValid;

  // Mutation to submit report
  const createMutation = useMutation({
    mutationFn: api.createReport,
    onSuccess: (newReport) => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['heatmap'] });
      setSubmittedReport(newReport);
    },
    onError: (err: any) => {
      setFormError(err.message || (lang === 'bn' ? 'অভিযোগ দাখিল ব্যর্থ হয়েছে' : 'Failed to submit report'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!isLocationComplete) {
      setFormError(
        lang === 'bn'
          ? 'অনুগ্রহ করে বিভাগ, জেলা ও থানা/উপজেলা নির্বাচন করুন।'
          : 'Please select Division, District, and Upazila/Thana.'
      );
      return;
    }

    if (!isDepartmentComplete) {
      setFormError(
        lang === 'bn'
          ? 'অনুগ্রহ করে অভিযুক্ত সরকারি দপ্তর নির্বাচন করুন।'
          : 'Please select the concerned government department.'
      );
      return;
    }

    if (!isComplaintTypeComplete) {
      setFormError(
        lang === 'bn'
          ? 'অনুগ্রহ করে অভিযোগের ধরন নির্বাচন করুন।'
          : 'Please select the specific category of complaint.'
      );
      return;
    }

    if (!isNarrativeValid) {
      setFormError(
        lang === 'bn'
          ? 'ঘটনার বিবরণ অন্তত ২০ অক্ষরের হতে হবে।'
          : 'Incident narrative must be at least 20 characters.'
      );
      return;
    }

    // Include officer / date details in narrative if provided
    let fullDescription = description.trim();
    if (officerInfo.trim()) {
      fullDescription += `\n\n[সংশ্লিষ্ট কর্মকর্তা / সূত্র]: ${officerInfo.trim()}`;
    }
    if (incidentDate.trim()) {
      fullDescription += `\n[ঘটনার সময়কাল]: ${incidentDate.trim()}`;
    }

    const parsedBribe = bribeAmount ? parseFloat(bribeAmount) : null;

    createMutation.mutate({
      upazilaId,
      departmentId,
      complaintTypeId,
      description: fullDescription,
      bribeAmount: parsedBribe && parsedBribe > 0 ? parsedBribe : null,
      lossType: parsedBribe && parsedBribe > 0 ? lossType : undefined,
    });
  };

  const handleReset = () => {
    setDivisionId('');
    setDistrictId('');
    setUpazilaId('');
    setDepartmentId('');
    setComplaintTypeId('');
    setBribeAmount('');
    setLossType('DIRECT_BRIBE');
    setDescription('');
    setOfficerInfo('');
    setIncidentDate('');
    setFormError(null);
    setSubmittedReport(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 pb-20 transition-colors font-sans">
      <BreadcrumbJsonLd
        items={[
          {
            name: lang === 'bn' ? 'বেনামী অভিযোগ দাখিল' : 'Report Corruption Anonymously',
            url: '/report',
          },
        ]}
      />
      <Header />

      <main className="flex-1 w-full max-w-[1720px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-12 py-5 sm:py-7 space-y-6 sm:space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors bg-white dark:bg-[#121824] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'ফিডে ফিরে যান' : 'Back to Live Feed'}</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 font-semibold">
              <Radio className="w-3 h-3 animate-pulse" />
              {lang === 'bn' ? 'লাইভ পাবলিক খতিয়ান' : 'Live Civic Ledger'}
            </span>
          </div>
        </div>

        {/* ── Success Celebration View ── */}
        {submittedReport ? (
          <div className="rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 p-6 sm:p-10 shadow-lg dark:shadow-2xl text-center space-y-6 animate-in fade-in zoom-in-95 duration-300">
            <div className="w-20 h-20 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-2 border-emerald-500/30 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div className="space-y-2 max-w-lg mx-auto">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {lang === 'bn' ? 'অভিযোগ সফলভাবে দাখিল হয়েছে' : 'Incident Report Received'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'আপনার পরিচয় সম্পূর্ণ সুরক্ষিত ও এনক্রিপ্ট করা হয়েছে। তথ্যের সত্যতা নিশ্চিতের জন্য এটি বর্তমানে মডারেশন পর্যালোচনায় রয়েছে এবং যাচাই শেষে লাইভ পাবলিক খতিয়ানে প্রকাশিত হবে।'
                  : 'Your identity is fully anonymous. Your report has been submitted to the moderation queue for review before public verification.'}
              </p>
            </div>

            {/* Cryptographic Case Seal */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 max-w-md mx-auto text-left space-y-2 font-mono text-xs">
              <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-white/10 pb-2">
                <span>CASE ID</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  #{submittedReport.id ? submittedReport.id.slice(0, 8).toUpperCase() : 'SUBMITTED'}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
                <span>TIMESTAMP</span>
                <span className="text-slate-800 dark:text-slate-200">
                  {new Date().toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
                <span>STATUS</span>
                <span className="text-amber-600 dark:text-amber-400 font-bold">
                  UNDER_MODERATION_REVIEW
                </span>
              </div>
            </div>

            {/* Post-submission Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                variant="signal"
                size="md"
                onClick={() => router.push('/')}
                className="w-full sm:w-auto font-medium"
              >
                <Radio className="w-4 h-4 mr-1.5" />
                {lang === 'bn' ? 'লাইভ ফিডে অভিযোগটি দেখুন' : 'View in Live Feed'}
              </Button>
              <Button
                variant="outline"
                size="md"
                onClick={handleReset}
                className="w-full sm:w-auto text-slate-700 dark:text-slate-300"
              >
                {t.submitAnother}
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Header Hero Section */}
            <section className="space-y-4">
              <div className="flex items-center gap-2.5 text-red-600 dark:text-red-500">
                <Sparkles className="w-6 h-6" />
                <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {lang === 'bn' ? 'নাগরিক দুর্নীতি ও অনিয়ম অভিযোগ খতিয়ান' : 'Civic Incident Forensic Report'}
                </h1>
              </div>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed font-sans">
                {lang === 'bn'
                  ? 'নিচে ক্রমানুসারে ভৌগোলিক অবস্থান, সংশ্লিষ্ট সরকারি দপ্তর এবং সুনির্দিষ্ট অভিযোগের বিবরণ প্রদান করুন। আপনার সকল তথ্য ১০০% পরিচয়হীন এবং এনক্রিপ্ট করে সরাসরি লাইভ পাবলিক খতিয়ানে সংরক্ষণ করা হবে।'
                  : 'Complete the progressive incident ledger below. All submissions are 100% anonymous, encrypted, and recorded immutably to the public civic ledger.'}
              </p>

              {/* Security & Privacy Pillars */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="flex items-center gap-2 p-3 rounded-xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm text-xs font-medium text-slate-700 dark:text-slate-300">
                  <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{lang === 'bn' ? 'জিরো আইপি লগ' : 'Zero IP Logs'}</span>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm text-xs font-medium text-slate-700 dark:text-slate-300">
                  <EyeOff className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{lang === 'bn' ? 'সম্পূর্ণ বেনামী' : '100% Anonymous'}</span>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm text-xs font-medium text-slate-700 dark:text-slate-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{lang === 'bn' ? 'টেম্পার-প্রুফ' : 'Tamper Proof'}</span>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm text-xs font-medium text-slate-700 dark:text-slate-300">
                  <Radio className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{lang === 'bn' ? 'লাইভ খতিয়ান' : 'Live Ledger'}</span>
                </div>
              </div>
            </section>

            {/* Error Banner */}
            {formError && (
              <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 text-sm flex items-center gap-3 animate-in fade-in duration-200">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span className="font-medium">{formError}</span>
              </div>
            )}

            {/* ── UNIFIED PROGRESSIVE FORM ── */}
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* ─────────────────────────────────────────────────────────────
                  STEP 1: LOCATION HIERARCHY
              ────────────────────────────────────────────────────────────── */}
              <div className="rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 p-5 sm:p-7 shadow-sm dark:shadow-xl space-y-5 transition-colors">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center font-bold text-sm">
                      {toBanglaNumber(1)}
                    </div>
                    <div>
                      <h2 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                        {lang === 'bn' ? 'ঘটনাস্থলের ভৌগোলিক অবস্থান' : 'Geographic Jurisdiction & Location'}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {lang === 'bn'
                          ? 'বিভাগ নির্বাচন করলে স্বয়ংক্রিয়ভাবে সংশ্লিষ্ট জেলা ও থানা/উপজেলা লোড হবে'
                          : 'Selecting a division will dynamically load its districts and upazilas'}
                      </p>
                    </div>
                  </div>

                  {isLocationComplete && (
                    <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                      <Check className="w-3.5 h-3.5" />
                      <span>{lang === 'bn' ? 'সম্পন্ন' : 'Selected'}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Division Select */}
                  <div className="space-y-1.5">
                    <label htmlFor="report-division-select" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      {t.selectDivision} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="report-division-select"
                        name="divisionId"
                        aria-label={t.selectDivision}
                        title={t.selectDivision}
                        value={divisionId}
                        onChange={(e) => {
                          setDivisionId(e.target.value);
                          setDistrictId('');
                          setUpazilaId('');
                        }}
                        className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl text-base sm:text-sm bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 font-sans cursor-pointer touch-manipulation appearance-none pr-10"
                      >
                        <option value="" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.selectDivision}</option>
                        {Array.isArray(divisions) &&
                          divisions.map((div) => (
                            <option key={div.id} value={div.id} className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
                              {lang === 'bn' ? (div.nameBn || div.nameEn) : (div.nameEn || div.nameBn)}
                            </option>
                          ))}
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* District Select (Cascading) */}
                  <div className="space-y-1.5">
                    <label htmlFor="report-district-select" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      {t.selectDistrict} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="report-district-select"
                        name="districtId"
                        aria-label={t.selectDistrict}
                        title={t.selectDistrict}
                        value={districtId}
                        disabled={!divisionId || loadingDistricts}
                        onChange={(e) => {
                          setDistrictId(e.target.value);
                          setUpazilaId('');
                        }}
                        className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl text-base sm:text-sm bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 font-sans disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer touch-manipulation appearance-none pr-10"
                      >
                        <option value="" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
                          {loadingDistricts
                            ? lang === 'bn' ? 'জেলা লোড হচ্ছে...' : 'Loading districts...'
                            : t.selectDistrict}
                        </option>
                        {Array.isArray(districts) &&
                          districts.map((dist) => (
                            <option key={dist.id} value={dist.id} className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
                              {lang === 'bn' ? (dist.nameBn || dist.nameEn) : (dist.nameEn || dist.nameBn)}
                            </option>
                          ))}
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Upazila / Thana Select (Cascading) */}
                  <div className="space-y-1.5">
                    <label htmlFor="report-upazila-select" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      {t.selectUpazila} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="report-upazila-select"
                        name="upazilaId"
                        aria-label={t.selectUpazila}
                        title={t.selectUpazila}
                        value={upazilaId}
                        disabled={!districtId || loadingUpazilas}
                        onChange={(e) => setUpazilaId(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl text-base sm:text-sm bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 font-sans disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer touch-manipulation appearance-none pr-10"
                      >
                        <option value="" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
                          {loadingUpazilas
                            ? lang === 'bn' ? 'থানা লোড হচ্ছে...' : 'Loading upazilas...'
                            : t.selectUpazila}
                        </option>
                        {Array.isArray(upazilas) &&
                          upazilas.map((upa) => (
                            <option key={upa.id} value={upa.id} className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
                              {lang === 'bn' ? (upa.nameBn || upa.nameEn) : (upa.nameEn || upa.nameBn)}
                            </option>
                          ))}
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Location Selection Path pill */}
                {selectedDivision && (
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-[#0B0F17]/60 p-2.5 rounded-lg border border-slate-200 dark:border-white/5 font-sans">
                    <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{lang === 'bn' ? selectedDivision.nameBn : selectedDivision.nameEn}</span>
                    {selectedDistrict && (
                      <>
                        <ChevronRight className="w-3 h-3 text-slate-400" />
                        <span>{lang === 'bn' ? selectedDistrict.nameBn : selectedDistrict.nameEn}</span>
                      </>
                    )}
                    {selectedUpazila && (
                      <>
                        <ChevronRight className="w-3 h-3 text-slate-400" />
                        <span className="font-bold text-slate-900 dark:text-white">
                          {lang === 'bn' ? selectedUpazila.nameBn : selectedUpazila.nameEn}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* ─────────────────────────────────────────────────────────────
                  STEP 2: TARGET DEPARTMENT & AGENCY
              ────────────────────────────────────────────────────────────── */}
              <div className="rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 p-5 sm:p-7 shadow-sm dark:shadow-xl space-y-5 transition-colors">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center font-bold text-sm">
                      {toBanglaNumber(2)}
                    </div>
                    <div>
                      <h2 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                        {lang === 'bn' ? 'অভিযুক্ত সরকারি দপ্তর ও বিভাগ' : 'Accused Department & Agency'}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {lang === 'bn'
                          ? 'কোন সরকারি দপ্তরে অনিয়ম বা ঘুষ দাবির ঘটনা ঘটেছে তা নির্বাচন করুন'
                          : 'Select the institutional sector or public service department'}
                      </p>
                    </div>
                  </div>

                  {isDepartmentComplete && (
                    <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                      <Check className="w-3.5 h-3.5" />
                      <span>{lang === 'bn' ? 'বাছাইকৃত' : 'Selected'}</span>
                    </div>
                  )}
                </div>

                {/* Department Interactive Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                  {Array.isArray(departments) &&
                    departments.map((dept) => {
                      const isSelected = departmentId === dept.id;
                      return (
                        <button
                          key={dept.id}
                          type="button"
                          onClick={() => {
                            setDepartmentId(dept.id);
                            setComplaintTypeId(''); // Reset complaint type to force fresh match
                          }}
                          className={`p-3.5 rounded-xl text-left border transition-all flex items-center sm:flex-col sm:items-start justify-between gap-3 cursor-pointer ${
                            isSelected
                              ? 'bg-red-500/10 dark:bg-red-500/20 border-red-500 text-red-600 dark:text-white shadow-sm ring-1 ring-red-500'
                              : 'bg-slate-50 dark:bg-[#0B0F17] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-3 sm:justify-between sm:w-full">
                            <Building2
                              className={`w-5 h-5 shrink-0 ${
                                isSelected ? 'text-red-500' : 'text-slate-400'
                              }`}
                            />
                            <span className="text-xs sm:text-sm font-semibold font-sans leading-snug break-words">
                              {lang === 'bn' ? (dept.nameBn || dept.nameEn) : (dept.nameEn || dept.nameBn)}
                            </span>
                          </div>
                          {isSelected && (
                            <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0 sm:self-end" />
                          )}
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* ─────────────────────────────────────────────────────────────
                  STEP 3: COMPLAINT TYPE & CATEGORY (Dynamically Loaded)
              ────────────────────────────────────────────────────────────── */}
              <div className="rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 p-5 sm:p-7 shadow-sm dark:shadow-xl space-y-5 transition-colors">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center font-bold text-sm">
                      {toBanglaNumber(3)}
                    </div>
                    <div>
                      <h2 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                        {lang === 'bn' ? 'সুনির্দিষ্ট অভিযোগের শ্রেণি' : 'Specific Incident Category'}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {departmentId
                          ? lang === 'bn'
                            ? `নির্বাচিত দপ্তরের জন্য প্রযোজ্য অভিযোগের ধরনসমূহ লোড হয়েছে`
                            : `Dynamic categories loaded for selected department`
                          : lang === 'bn'
                          ? `(আগে ২য় ধাপে সরকারি দপ্তর নির্বাচন করুন)`
                          : `(Select a department in Step 2 first)`}
                      </p>
                    </div>
                  </div>

                  {isComplaintTypeComplete && (
                    <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                      <Check className="w-3.5 h-3.5" />
                      <span>{lang === 'bn' ? 'বাছাইকৃত' : 'Selected'}</span>
                    </div>
                  )}
                </div>

                {!departmentId ? (
                  <div className="py-8 text-center rounded-xl bg-slate-50 dark:bg-[#0B0F17]/50 border border-dashed border-slate-300 dark:border-white/15 p-6 space-y-2">
                    <Layers className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
                      {lang === 'bn'
                        ? 'অভিযোগের ধরন দেখতে প্রথমে উপরে সংশ্লিষ্ট সরকারি দপ্তর নির্বাচন করুন।'
                        : 'Please choose an institution in Step 2 to view associated allegation categories.'}
                    </p>
                  </div>
                ) : loadingComplaintTypes ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 animate-pulse">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/5"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {Array.isArray(complaintTypes) &&
                      complaintTypes.map((type) => {
                        const isSelected = complaintTypeId === type.id;
                        return (
                          <button
                            key={type.id}
                            type="button"
                            onClick={() => setComplaintTypeId(type.id)}
                            className={`p-3.5 rounded-xl text-left text-xs sm:text-sm font-medium border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                              isSelected
                                ? 'bg-red-500/10 dark:bg-red-500/20 border-red-500 text-red-600 dark:text-white font-semibold ring-1 ring-red-500 shadow-sm'
                                : 'bg-slate-50 dark:bg-[#0B0F17] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <span className="font-sans leading-snug break-words">
                              {lang === 'bn' ? (type.nameBn || type.nameEn) : (type.nameEn || type.nameBn)}
                            </span>
                            {type.isUniversal && (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-white/10 shrink-0">
                                {lang === 'bn' ? 'সাধারণ' : 'Universal'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* ─────────────────────────────────────────────────────────────
                  STEP 4: FINANCIAL EXTORTION & BRIBE AMOUNT (Optional)
              ────────────────────────────────────────────────────────────── */}
              <div className="rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 p-5 sm:p-7 shadow-sm dark:shadow-xl space-y-5 transition-colors">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 flex items-center justify-center font-bold text-sm">
                      {toBanglaNumber(4)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                          {lang === 'bn' ? 'আর্থিক দাবি বা ঘুষের পরিমাণ' : 'Financial Bribe or Extortion Amount'}
                        </h2>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/10">
                          {lang === 'bn' ? 'ঐচ্ছিক / Optional' : 'Optional'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {lang === 'bn'
                          ? 'সরকারি সেবা পাওয়ার বিনিময়ে আপনার কাছে কত টাকা দাবি বা আদায় করা হয়েছিল'
                          : 'Specify the amount demanded or extorted for public service delivery in BDT'}
                      </p>
                    </div>
                  </div>

                  {bribeAmount && parseFloat(bribeAmount) > 0 && (
                    <div className="flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20 font-mono">
                      <Banknote className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'bn'
                          ? `৳ ${toBanglaNumber(parseFloat(bribeAmount).toLocaleString())}`
                          : `৳ ${parseFloat(bribeAmount).toLocaleString()}`}
                      </span>
                    </div>
                  )}
                </div>

                {/* Preset Chips */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                    {lang === 'bn' ? 'দ্রুত পরিমাণ নির্বাচন করুন (টাকা)' : 'Quick Preset Values (BDT ৳)'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[500, 1000, 2500, 5000, 10000, 25000, 50000, 100000].map((amt) => {
                      const isSelected = bribeAmount === String(amt);
                      return (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setBribeAmount(isSelected ? '' : String(amt))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all border cursor-pointer ${
                            isSelected
                              ? 'bg-rose-500 text-white border-rose-600 shadow-sm ring-1 ring-rose-500'
                              : 'bg-slate-50 dark:bg-[#0B0F17] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {lang === 'bn' ? `৳ ${toBanglaNumber(amt.toLocaleString())}` : `৳ ${amt.toLocaleString()}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Amount Input & Nature of Loss */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                      {lang === 'bn' ? 'নির্দিষ্ট টাকার পরিমাণ (টাকা)' : 'Custom Exact Amount (BDT ৳)'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold font-mono text-base">
                        ৳
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={1000000000}
                        value={bribeAmount}
                        onChange={(e) => setBribeAmount(e.target.value)}
                        placeholder="e.g. 5000"
                        className="w-full pl-9 pr-4 py-3 min-h-[46px] rounded-xl text-base sm:text-lg font-mono bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 font-bold"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="report-loss-type-select" className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                      {lang === 'bn' ? 'আর্থিক দাবির ধরন' : 'Nature of Financial Demand'}
                    </label>
                    <div className="relative">
                      <select
                        id="report-loss-type-select"
                        name="lossType"
                        aria-label={lang === 'bn' ? 'আর্থিক দাবির ধরন' : 'Nature of Financial Demand'}
                        title={lang === 'bn' ? 'আর্থিক দাবির ধরন' : 'Nature of Financial Demand'}
                        value={lossType}
                        onChange={(e) => setLossType(e.target.value as any)}
                        className="w-full px-3.5 py-3 min-h-[46px] rounded-xl text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 font-sans cursor-pointer appearance-none pr-10 font-medium"
                      >
                        <option value="DIRECT_BRIBE">
                          {lang === 'bn' ? 'সরাসরি ঘুষ / উৎকোচ (Direct Bribe)' : 'Direct Bribe / Kickback'}
                        </option>
                        <option value="SPEED_MONEY">
                          {lang === 'bn' ? 'স্পিড মানি / ফাইল ছাড় (Speed Money)' : 'Speed Money / File Movement'}
                        </option>
                        <option value="EXTORTION">
                          {lang === 'bn' ? 'চাঁদাবাজি ও হুমকি (Extortion)' : 'Extortion / Threat Fee'}
                        </option>
                        <option value="UNOFFICIAL_FEE">
                          {lang === 'bn' ? 'অতিরিক্ত বা অবৈধ ফি (Unofficial Fee)' : 'Unofficial / Extra Counter Fee'}
                        </option>
                        <option value="HARASSMENT_COST">
                          {lang === 'bn' ? 'ভোগান্তি ও বিলম্ব ক্ষতি (Harassment Cost)' : 'Service Delay & Harassment Cost'}
                        </option>
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* ─────────────────────────────────────────────────────────────
                  STEP 5: INCIDENT NARRATIVE & DETAILS
              ────────────────────────────────────────────────────────────── */}
              <div className="rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 p-5 sm:p-7 shadow-sm dark:shadow-xl space-y-5 transition-colors">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center font-bold text-sm">
                      {toBanglaNumber(5)}
                    </div>
                    <div>
                      <h2 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                        {lang === 'bn' ? 'ঘটনার প্রত্যক্ষ বিবরণ ও খতিয়ান' : 'Incident Narrative & Forensic Evidence'}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        {lang === 'bn'
                          ? 'কী ঘটেছিল এবং পরিস্থিতির বিস্তারিত সুস্পষ্টভাবে লিখুন'
                          : 'Detail exactly what transpired, dates, and administrative contexts'}
                      </p>
                    </div>
                  </div>

                  {isNarrativeValid && (
                    <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                      <Check className="w-3.5 h-3.5" />
                      <span>{lang === 'bn' ? 'বৈধ বিবরণ' : 'Valid'}</span>
                    </div>
                  )}
                </div>

                {/* Primary Narrative Textarea */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                      {t.descriptionLabel} <span className="text-red-500">*</span>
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
                    rows={7}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t.descriptionPlaceholder}
                    maxLength={2000}
                    className="w-full p-4 rounded-xl text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 font-sans leading-relaxed resize-none shadow-inner"
                  />

                  {description.length > 0 && description.length < 20 && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1.5 font-medium">
                      <AlertCircle className="w-4 h-4" />
                      {t.charMinNotice}
                    </p>
                  )}
                </div>

                {/* Optional Forensic Contexts (Officer name / date) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-white/5">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400">
                      {lang === 'bn' ? 'কর্মকর্তা / ব্যক্তির নাম বা পদবি (ঐচ্ছিক)' : 'Officer / Desk Title (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={officerInfo}
                      onChange={(e) => setOfficerInfo(e.target.value)}
                      placeholder={lang === 'bn' ? 'যেমন: এসআই করিম / সহকারী কমিশনার' : 'e.g. Sub-Inspector / Land Surveyor Desk 4'}
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 font-sans"
                    />
                  </div>

                  <div>
                    <DateTimePicker
                      label={lang === 'bn' ? 'ঘটনার তারিখ (ঐচ্ছিক)' : 'Date of Incident (Optional)'}
                      value={incidentDate}
                      onChange={setIncidentDate}
                    />
                  </div>
                </div>
              </div>

              {/* ─────────────────────────────────────────────────────────────
                  STEP 6: FORENSIC LEDGER PREVIEW & FINAL DISPATCH
              ────────────────────────────────────────────────────────────── */}
              <div className="rounded-2xl bg-slate-100 bg-linear-to-br from-slate-100 to-slate-200 dark:bg-[#131929] dark:from-[#131929] dark:to-[#0B0F17] border border-slate-300 dark:border-white/15 p-6 sm:p-8 space-y-6 shadow-md dark:shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-300 dark:border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                      {lang === 'bn' ? 'দাখিলের পূর্ববর্তী সারসংক্ষেপ ও সত্যতা যাচাই' : 'Pre-Dispatch Ledger Review'}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs sm:text-sm text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 font-semibold font-mono">
                    <Lock className="w-3.5 h-3.5" />
                    <span>ENCRYPTED_ANONYMOUS</span>
                  </div>
                </div>

                {/* Ledger Dynamic Compilation Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs sm:text-sm">
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 space-y-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-mono">
                      {lang === 'bn' ? 'অবস্থান' : 'Location'}
                    </span>
                    <p className="font-bold text-slate-900 dark:text-white truncate text-sm sm:text-base">
                      {selectedUpazila
                        ? (lang === 'bn' ? selectedUpazila.nameBn : selectedUpazila.nameEn)
                        : (lang === 'bn' ? 'অনিবার্য' : 'Pending')}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 space-y-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-mono">
                      {lang === 'bn' ? 'দপ্তর' : 'Department'}
                    </span>
                    <p className="font-bold text-slate-900 dark:text-white truncate text-sm sm:text-base">
                      {selectedDepartment
                        ? (lang === 'bn' ? selectedDepartment.nameBn : selectedDepartment.nameEn)
                        : (lang === 'bn' ? 'অনিবার্য' : 'Pending')}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 space-y-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-mono">
                      {lang === 'bn' ? 'অভিযোগের ধরন' : 'Category'}
                    </span>
                    <p className="font-bold text-slate-900 dark:text-white truncate text-sm sm:text-base">
                      {selectedComplaintType
                        ? (lang === 'bn' ? selectedComplaintType.nameBn : selectedComplaintType.nameEn)
                        : (lang === 'bn' ? 'অনিবার্য' : 'Pending')}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 space-y-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-mono">
                      {lang === 'bn' ? 'ঘুষের পরিমাণ' : 'Bribe Amount'}
                    </span>
                    <p className="font-bold font-mono text-emerald-600 dark:text-emerald-400 truncate text-sm sm:text-base">
                      {bribeAmount && Number(bribeAmount) > 0
                        ? `৳${toBanglaNumber(Number(bribeAmount).toLocaleString('en-IN'))}`
                        : (lang === 'bn' ? 'প্রযোজ্য নয়' : 'N/A')}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 space-y-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-mono">
                      {lang === 'bn' ? 'বিবরণ দৈর্ঘ্য' : 'Narrative Size'}
                    </span>
                    <p className="font-bold font-mono text-slate-900 dark:text-white text-sm sm:text-base">
                      {toBanglaNumber(description.trim().length)} {lang === 'bn' ? 'অক্ষর' : 'chars'}
                    </p>
                  </div>
                </div>

                {/* Submissions Paused Warning */}
                {isSubmissionsPaused && (
                  <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 shrink-0 text-amber-500" />
                    <span>
                      {lang === 'bn'
                        ? 'নোটিশ: প্ল্যাটফর্ম রক্ষণাবেক্ষণের জন্য বর্তমানে নতুন অভিযোগ দাখিল সাময়িকভাবে স্থগিত রয়েছে। অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন।'
                        : 'Notice: Public report submissions are temporarily paused for routine maintenance. Please check back shortly.'}
                    </span>
                  </div>
                )}

                {/* Final Submit Trigger */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-sans">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>
                      {lang === 'bn'
                        ? 'দাখিল বাটনে ক্লিক করামাত্র কোনো আইপি বা কুকিজ ছাড়াই এটি সরাসরি লাইভ হবে।'
                        : 'Instant immutable broadcast upon clicking dispatch.'}
                    </span>
                  </div>

                  <Button
                    type="submit"
                    variant="signal"
                    size="lg"
                    isLoading={createMutation.isPending}
                    disabled={!isFormValid || createMutation.isPending || isSubmissionsPaused}
                    className="w-full sm:w-auto px-8 py-3.5 text-base sm:text-lg font-bold shadow-lg shadow-red-600/30 active:scale-95 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-5 h-5 mr-2" />
                    {isSubmissionsPaused
                      ? lang === 'bn' ? 'দাখিল সাময়িকভাবে স্থগিত' : 'Submissions Paused'
                      : createMutation.isPending
                      ? t.submittingButton
                      : lang === 'bn'
                      ? 'পাবলিক খতিয়ানে দাখিল করুন'
                      : 'Dispatch to Public Ledger'}
                  </Button>
                </div>
              </div>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
