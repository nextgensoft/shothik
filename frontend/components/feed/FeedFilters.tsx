'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, X, ChevronDown } from 'lucide-react';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/Button';

export interface FeedFilterState {
  search?: string;
  divisionId?: string;
  districtId?: string;
  departmentId?: string;
  status?: string;
}

interface FeedFiltersProps {
  filters: FeedFilterState;
  onFilterChange: (newFilters: FeedFilterState) => void;
}

export function FeedFilters({ filters, onFilterChange }: FeedFiltersProps) {
  const { lang, t } = useI18n();

  // Load Divisions (static metadata, cached permanently)
  const { data: divisions } = useQuery({
    queryKey: ['divisions'],
    queryFn: () => api.getDivisions(),
    staleTime: Infinity,
  });

  // Load Districts for selected division (cached permanently per division)
  const { data: districts } = useQuery({
    queryKey: ['districts', filters.divisionId],
    queryFn: () => api.getDistricts(filters.divisionId!),
    enabled: !!filters.divisionId,
    staleTime: Infinity,
  });

  // Load Departments (static metadata, cached permanently)
  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.getDepartments(),
    staleTime: Infinity,
  });

  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.divisionId) ||
    Boolean(filters.districtId) ||
    Boolean(filters.departmentId) ||
    Boolean(filters.status);

  const clearAllFilters = () => {
    onFilterChange({
      search: '',
      divisionId: '',
      districtId: '',
      departmentId: '',
      status: '',
    });
  };

  return (
    <div className="flex flex-col gap-3.5 p-4 sm:p-5 rounded-xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm transition-colors">
      {/* Search Input Bar */}
      <div className="relative w-full">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
        <input
          type="text"
          id="feed-search-input"
          name="feed-search"
          aria-label={t.filterSearchPlaceholder}
          value={filters.search || ''}
          onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
          placeholder={t.filterSearchPlaceholder}
          className="w-full pl-10 sm:pl-11 pr-4 py-3 rounded-lg text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all font-sans"
        />
        {filters.search && (
          <button
            onClick={() => onFilterChange({ ...filters, search: '' })}
            aria-label="ফিল্টার মুছুন / Clear search"
            title="Clear search"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        )}
      </div>

      {/* Cascading Filter Dropdowns */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {/* Division Filter */}
        <div className="relative">
          <select
            id="feed-filter-division"
            name="division"
            aria-label={t.filterAllDivisions}
            title={t.filterAllDivisions}
            value={filters.divisionId || ''}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                divisionId: e.target.value || undefined,
                districtId: undefined, // Reset district when division changes
              })
            }
            className="w-full px-3 py-2.5 min-h-[44px] rounded-lg text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-red-500 font-sans truncate appearance-none pr-8 cursor-pointer touch-manipulation"
          >
            <option value="" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.filterAllDivisions}</option>
            {Array.isArray(divisions) &&
              divisions.map((div) => (
                <option key={div.id} value={div.id} className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
                  {lang === 'bn' ? (div.nameBn || div.nameEn) : (div.nameEn || div.nameBn)}
                </option>
              ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>

        {/* District Filter */}
        <div className="relative">
          <select
            id="feed-filter-district"
            name="district"
            aria-label={t.filterAllDistricts}
            title={t.filterAllDistricts}
            value={filters.districtId || ''}
            disabled={!filters.divisionId}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                districtId: e.target.value || undefined,
              })
            }
            className="w-full px-3 py-2.5 min-h-[44px] rounded-lg text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-red-500 font-sans truncate disabled:opacity-40 disabled:cursor-not-allowed appearance-none pr-8 cursor-pointer touch-manipulation"
          >
            <option value="" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.filterAllDistricts}</option>
            {Array.isArray(districts) &&
              districts.map((dist) => (
                <option key={dist.id} value={dist.id} className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
                  {lang === 'bn' ? (dist.nameBn || dist.nameEn) : (dist.nameEn || dist.nameBn)}
                </option>
              ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>

        {/* Department Filter */}
        <div className="relative">
          <select
            id="feed-filter-department"
            name="department"
            aria-label={t.filterAllDepts}
            title={t.filterAllDepts}
            value={filters.departmentId || ''}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                departmentId: e.target.value || undefined,
              })
            }
            className="w-full px-3 py-2.5 min-h-[44px] rounded-lg text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-red-500 font-sans truncate appearance-none pr-8 cursor-pointer touch-manipulation"
          >
            <option value="" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.filterAllDepts}</option>
            {Array.isArray(departments) &&
              departments.map((dept) => (
                <option key={dept.id} value={dept.id} className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
                  {lang === 'bn' ? (dept.nameBn || dept.nameEn) : (dept.nameEn || dept.nameBn)}
                </option>
              ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>

        {/* Status Filter */}
        <div className="relative">
          <select
            id="feed-filter-status"
            name="status"
            aria-label={t.filterAllStatus}
            title={t.filterAllStatus}
            value={filters.status || ''}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                status: e.target.value || undefined,
              })
            }
            className="w-full px-3 py-2.5 min-h-[44px] rounded-lg text-sm sm:text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-red-500 font-sans truncate appearance-none pr-8 cursor-pointer touch-manipulation"
          >
            <option value="" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.filterAllStatus}</option>
            <option value="PENDING" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.statusPending}</option>
            <option value="UNDER_INVESTIGATION" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.statusUnderInvestigation}</option>
            <option value="RESOLVED" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.statusResolved}</option>
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Clear Filters Indicator */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between pt-1 text-xs sm:text-sm">
          <span className="text-slate-500 dark:text-slate-400 font-mono font-medium">
            {lang === 'bn' ? 'ফিল্টার সক্রিয় রয়েছে' : 'Filters Active'}
          </span>
          <button
            onClick={clearAllFilters}
            className="flex items-center gap-1.5 text-red-600 dark:text-red-400 hover:underline font-bold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>{t.clearFilters}</span>
          </button>
        </div>
      )}
    </div>
  );
}
