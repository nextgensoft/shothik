'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, ChevronDown } from 'lucide-react';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { DirectoryEntry } from '@/types';
import { Header } from '@/components/common/Header';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { BottomNav } from '@/components/common/BottomNav';
import { DirectoryCard } from '@/components/directory/DirectoryCard';
import { SuggestEditModal } from '@/components/directory/SuggestEditModal';
import { Skeleton } from '@/components/ui/Skeleton';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/Sheet';
import { CascadingReportForm } from '@/components/form/CascadingReportForm';

export default function DirectoryPage() {
  const { lang, t } = useI18n();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDivisionId, setSelectedDivisionId] = useState('');
  const [selectedDistrictId, setSelectedDistrictId] = useState('');
  const [selectedUpazilaId, setSelectedUpazilaId] = useState('');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('');
  const [editingEntry, setEditingEntry] = useState<DirectoryEntry | null>(null);

  // Load Divisions
  const { data: divisions } = useQuery({
    queryKey: ['divisions'],
    queryFn: () => api.getDivisions(),
    staleTime: Infinity,
  });

  // Load Districts
  const { data: districts } = useQuery({
    queryKey: ['districts', selectedDivisionId],
    queryFn: () => api.getDistricts(selectedDivisionId),
    enabled: !!selectedDivisionId,
    staleTime: Infinity,
  });

  // Load Upazilas
  const { data: upazilas } = useQuery({
    queryKey: ['upazilas', selectedDistrictId],
    queryFn: () => api.getUpazilas(selectedDistrictId),
    enabled: !!selectedDistrictId,
    staleTime: Infinity,
  });

  // Load Departments
  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.getDepartments(),
    staleTime: Infinity,
  });

  // Load Directory Entries
  const { data: directoryEntries, isLoading, isError, refetch } = useQuery({
    queryKey: ['directory', selectedUpazilaId, selectedDepartmentId],
    queryFn: () =>
      api.getDirectory({
        upazilaId: selectedUpazilaId || undefined,
        departmentId: selectedDepartmentId || undefined,
      }),
  });

  // Filter entries client-side for verified status and search term
  const filteredEntries = (directoryEntries || []).filter((entry) => {
    if (entry.isVerified !== true) return false;
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      entry.officerName.toLowerCase().includes(q) ||
      (entry.officerTitle || entry.title || '').toLowerCase().includes(q) ||
      (entry.phone && entry.phone.includes(q)) ||
      (entry.mobile && entry.mobile.includes(q)) ||
      (entry.email && entry.email.toLowerCase().includes(q)) ||
      (entry.office && entry.office.toLowerCase().includes(q)) ||
      (entry.department &&
        (entry.department.nameEn.toLowerCase().includes(q) ||
          entry.department.nameBn.includes(q))) ||
      (entry.upazila &&
        (entry.upazila.nameEn.toLowerCase().includes(q) ||
          entry.upazila.nameBn.includes(q)))
    );
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 pb-20 md:pb-8 transition-colors">
      <BreadcrumbJsonLd
        items={[
          {
            name: lang === 'bn' ? 'সরকারি দপ্তর তালিকা' : 'Public Department Directory',
            url: '/directory',
          },
        ]}
      />
      <Header onOpenReportDrawer={() => setIsDrawerOpen(true)} />

      <main className="publicPage directory flex-1 w-full max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-12 py-5 sm:py-7 space-y-6 sm:space-y-8">
        <div className="pageIntro banner">
          <h1>{t.directoryTitle}</h1>
          <p>{t.directorySubtitle}</p>
        </div>

        {/* Filter Controls Bar */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-4 shadow-sm transition-colors">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              id="directory-search-input"
              name="directory-search"
              aria-label={t.directorySearchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.directorySearchPlaceholder}
              className="w-full pl-11 pr-4 py-3 rounded-xl text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-sans"
            />
          </div>

          {/* Cascade Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Division */}
            <div className="relative">
              <select
                id="directory-filter-division"
                name="division"
                aria-label={t.filterAllDivisions}
                title={t.filterAllDivisions}
                value={selectedDivisionId}
                onChange={(e) => {
                  setSelectedDivisionId(e.target.value);
                  setSelectedDistrictId('');
                  setSelectedUpazilaId('');
                }}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 truncate appearance-none pr-9 cursor-pointer touch-manipulation font-medium"
              >
                <option value="" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.filterAllDivisions}</option>
                {Array.isArray(divisions) &&
                  divisions.map((div) => (
                    <option key={div.id} value={div.id} className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
                      {lang === 'bn' ? (div.nameBn || div.nameEn) : (div.nameEn || div.nameBn)}
                    </option>
                  ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>

            {/* District */}
            <div className="relative">
              <select
                id="directory-filter-district"
                name="district"
                aria-label={t.filterAllDistricts}
                title={t.filterAllDistricts}
                value={selectedDistrictId}
                disabled={!selectedDivisionId}
                onChange={(e) => {
                  setSelectedDistrictId(e.target.value);
                  setSelectedUpazilaId('');
                }}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 truncate disabled:opacity-40 disabled:cursor-not-allowed appearance-none pr-9 cursor-pointer touch-manipulation font-medium"
              >
                <option value="" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.filterAllDistricts}</option>
                {Array.isArray(districts) &&
                  districts.map((dist) => (
                    <option key={dist.id} value={dist.id} className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
                      {lang === 'bn' ? (dist.nameBn || dist.nameEn) : (dist.nameEn || dist.nameBn)}
                    </option>
                  ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>

            {/* Upazila */}
            <div className="relative">
              <select
                id="directory-filter-upazila"
                name="upazila"
                aria-label={t.selectUpazila}
                title={t.selectUpazila}
                value={selectedUpazilaId}
                disabled={!selectedDistrictId}
                onChange={(e) => setSelectedUpazilaId(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 truncate disabled:opacity-40 disabled:cursor-not-allowed appearance-none pr-9 cursor-pointer touch-manipulation font-medium"
              >
                <option value="" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.selectUpazila}</option>
                {Array.isArray(upazilas) &&
                  upazilas.map((upa) => (
                    <option key={upa.id} value={upa.id} className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
                      {lang === 'bn' ? (upa.nameBn || upa.nameEn) : (upa.nameEn || upa.nameBn)}
                    </option>
                  ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>

            {/* Department */}
            <div className="relative">
              <select
                id="directory-filter-department"
                name="department"
                aria-label={t.filterAllDepts}
                title={t.filterAllDepts}
                value={selectedDepartmentId}
                onChange={(e) => setSelectedDepartmentId(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 truncate appearance-none pr-9 cursor-pointer touch-manipulation font-medium"
              >
                <option value="" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.filterAllDepts}</option>
                {Array.isArray(departments) &&
                  departments.map((dept) => (
                    <option key={dept.id} value={dept.id} className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
                      {lang === 'bn' ? (dept.nameBn || dept.nameEn) : (dept.nameEn || dept.nameBn)}
                    </option>
                  ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Directory Cards Grid */}
        {isError ? <p role="alert">{lang==='bn'?'তথ্য লোড করা যায়নি।':'Could not load the directory.'} <button className="subtle" onClick={()=>refetch()}>{lang==='bn'?'আবার চেষ্টা করুন':'Retry'}</button></p> : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="p-5 rounded-xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-3 shadow-sm"
              >
                <div className="flex justify-between">
                  <Skeleton className="w-24 h-4" />
                  <Skeleton className="w-16 h-4" />
                </div>
                <div className="flex gap-3">
                  <Skeleton className="w-10 h-10 rounded-xl" />
                  <div className="space-y-1.5 flex-1">
                    <Skeleton className="w-3/4 h-4" />
                    <Skeleton className="w-1/2 h-3" />
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-white/5 flex justify-between">
                  <Skeleton className="w-28 h-8 rounded-lg" />
                  <Skeleton className="w-8 h-8 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredEntries && filteredEntries.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEntries.map((entry) => (
              <DirectoryCard
                key={entry.id}
                entry={entry}
                onSuggestEdit={(e) => setEditingEntry(e)}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center rounded-2xl bg-white dark:bg-[#121824]/50 border border-dashed border-slate-300 dark:border-white/15 p-8 space-y-3">
            <Search className="w-10 h-10 text-slate-400 dark:text-slate-500 mx-auto" />
            <h4 className="font-bold text-slate-900 dark:text-white text-base">
              {t.directoryEmpty}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {lang === 'bn'
                ? 'অনুসন্ধান বা ফিল্টারের সাথে মিলে এমন কোনো কর্মকর্তা তথ্য পাওয়া যায়নি।'
                : 'No officer records matched your active query or selected location.'}
            </p>
            {(searchTerm||selectedDivisionId||selectedDepartmentId)&&<button className="subtle mx-auto" onClick={()=>{setSearchTerm('');setSelectedDivisionId('');setSelectedDistrictId('');setSelectedUpazilaId('');setSelectedDepartmentId('')}}>{lang==='bn'?'ফিল্টার মুছুন':'Clear filters'}</button>}
          </div>
        )}
      </main>

      {/* Suggest Edit Crowdsourcing Modal */}
      <SuggestEditModal
        entry={editingEntry}
        isOpen={!!editingEntry}
        onClose={() => setEditingEntry(null)}
      />

      {/* Report Drawer for quick submission */}
      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent className="reportSheet sm:w-full" side="bottom">
          <SheetHeader>
            <SheetTitle>{t.formTitle}</SheetTitle>
            <SheetDescription>{t.formSubtitle}</SheetDescription>
          </SheetHeader>
          <CascadingReportForm onSuccess={() => setIsDrawerOpen(false)} />
        </SheetContent>
      </Sheet>

      <BottomNav onOpenReportDrawer={() => setIsDrawerOpen(true)} />
    </div>
  );
}
