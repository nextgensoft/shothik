'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  FolderTree,
  MapPin,
  Search,
  ChevronRight,
  ChevronDown,
  Building2,
  Users,
  Compass,
  Layers,
  ArrowLeft,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Division, District, Upazila } from '@/types';
import { Button } from '@/components/ui/Button';

export default function AdminHierarchyPage() {
  const [selectedDivisionId, setSelectedDivisionId] = useState<string>('');
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileTab, setMobileTab] = useState<'DIVISIONS' | 'DISTRICTS' | 'UPAZILAS'>('DIVISIONS');

  // Fetch divisions
  const { data: divisions = [], isLoading: loadingDivisions } = useQuery({
    queryKey: ['admin-hierarchy-divisions'],
    queryFn: () => api.getDivisions(),
  });

  // Fetch districts
  const { data: districts = [], isLoading: loadingDistricts } = useQuery({
    queryKey: ['admin-hierarchy-districts', selectedDivisionId],
    queryFn: () => (selectedDivisionId ? api.getDistricts(selectedDivisionId) : Promise.resolve([])),
    enabled: Boolean(selectedDivisionId),
  });

  // Fetch upazilas
  const { data: upazilas = [], isLoading: loadingUpazilas } = useQuery({
    queryKey: ['admin-hierarchy-upazilas', selectedDistrictId],
    queryFn: () => (selectedDistrictId ? api.getUpazilas(selectedDistrictId) : Promise.resolve([])),
    enabled: Boolean(selectedDistrictId),
  });

  const activeDivision = divisions.find((d) => d.id === selectedDivisionId);
  const activeDistrict = districts.find((d) => d.id === selectedDistrictId);

  const filteredUpazilas = upazilas.filter(
    (u) =>
      !searchQuery.trim() ||
      u.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.nameBn.includes(searchQuery)
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/directory"
              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 shrink-0"
            >
              <ArrowLeft size={18} />
            </Link>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <span>Geographic Hierarchy</span>
            </h1>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 ml-8">
            Explore 8 Divisions → 64 Districts → 495 Upazilas.
          </p>
        </div>
      </div>

      {/* ── Mobile Tab Navigation (< md screens) ── */}
      <div className="md:hidden flex items-center gap-1 border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto pb-1 font-mono text-xs">
        <button
          onClick={() => setMobileTab('DIVISIONS')}
          className={`px-3 py-2 border-b-2 font-semibold transition-colors shrink-0 ${
            mobileTab === 'DIVISIONS'
              ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100'
              : 'border-transparent text-zinc-500'
          }`}
        >
          1. Divisions ({divisions.length})
        </button>

        <button
          onClick={() => setMobileTab('DISTRICTS')}
          disabled={!selectedDivisionId}
          className={`px-3 py-2 border-b-2 font-semibold transition-colors shrink-0 ${
            mobileTab === 'DISTRICTS'
              ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100'
              : 'border-transparent text-zinc-500 disabled:opacity-40'
          }`}
        >
          2. Districts {activeDivision ? `(${activeDivision.nameEn})` : ''}
        </button>

        <button
          onClick={() => setMobileTab('UPAZILAS')}
          disabled={!selectedDistrictId}
          className={`px-3 py-2 border-b-2 font-semibold transition-colors shrink-0 ${
            mobileTab === 'UPAZILAS'
              ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100'
              : 'border-transparent text-zinc-500 disabled:opacity-40'
          }`}
        >
          3. Upazilas {activeDistrict ? `(${activeDistrict.nameEn})` : ''}
        </button>
      </div>

      {/* ── Drill-Down Explorer (Tabs on mobile, 3-columns on desktop) ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        {/* Col 1: Divisions */}
        <div
          className={`bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-xs flex-col h-[480px] sm:h-[520px] ${
            mobileTab === 'DIVISIONS' ? 'flex' : 'hidden md:flex'
          }`}
        >
          <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-mono text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center justify-between shrink-0">
            <span>1. DIVISIONS ({divisions.length})</span>
            <Layers size={14} className="text-zinc-400" />
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1 touch-manipulation">
            {loadingDivisions ? (
              <div className="p-4 text-center text-xs text-zinc-500 font-mono">Loading divisions...</div>
            ) : (
              divisions.map((div) => {
                const isSelected = selectedDivisionId === div.id;
                return (
                  <button
                    key={div.id}
                    onClick={() => {
                      setSelectedDivisionId(div.id);
                      setSelectedDistrictId('');
                      setMobileTab('DISTRICTS');
                    }}
                    className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-xs transition-colors text-left min-h-[44px] ${
                      isSelected
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <div>
                      <div className="font-medium">{div.nameEn}</div>
                      <div
                        className={`text-[11px] ${
                          isSelected ? 'text-zinc-300 dark:text-zinc-700' : 'text-zinc-400'
                        }`}
                      >
                        {div.nameBn}
                      </div>
                    </div>
                    <ChevronRight
                      size={15}
                      className={isSelected ? 'text-white dark:text-zinc-950' : 'text-zinc-400'}
                    />
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Col 2: Districts */}
        <div
          className={`bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-xs flex-col h-[480px] sm:h-[520px] ${
            mobileTab === 'DISTRICTS' ? 'flex' : 'hidden md:flex'
          }`}
        >
          <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-mono text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center justify-between shrink-0">
            <span>2. DISTRICTS {activeDivision ? `(${activeDivision.nameEn})` : ''}</span>
            <MapPin size={14} className="text-zinc-400" />
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1 touch-manipulation">
            {!selectedDivisionId ? (
              <div className="p-8 text-center text-xs text-zinc-400 font-mono">
                ← Select a Division first
              </div>
            ) : loadingDistricts ? (
              <div className="p-4 text-center text-xs text-zinc-500 font-mono">Loading districts...</div>
            ) : districts.length === 0 ? (
              <div className="p-4 text-center text-xs text-zinc-500">No districts found.</div>
            ) : (
              districts.map((dist) => {
                const isSelected = selectedDistrictId === dist.id;
                return (
                  <button
                    key={dist.id}
                    onClick={() => {
                      setSelectedDistrictId(dist.id);
                      setMobileTab('UPAZILAS');
                    }}
                    className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-xs transition-colors text-left min-h-[44px] ${
                      isSelected
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <div>
                      <div className="font-medium">{dist.nameEn}</div>
                      <div
                        className={`text-[11px] ${
                          isSelected ? 'text-zinc-300 dark:text-zinc-700' : 'text-zinc-400'
                        }`}
                      >
                        {dist.nameBn}
                      </div>
                    </div>
                    <ChevronRight
                      size={15}
                      className={isSelected ? 'text-white dark:text-zinc-950' : 'text-zinc-400'}
                    />
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Col 3: Upazilas & Coordinates */}
        <div
          className={`bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-xs flex-col h-[480px] sm:h-[520px] ${
            mobileTab === 'UPAZILAS' ? 'flex' : 'hidden md:flex'
          }`}
        >
          <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-mono text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center justify-between shrink-0">
            <span>3. UPAZILAS {activeDistrict ? `(${activeDistrict.nameEn})` : ''}</span>
            <Compass size={14} className="text-zinc-400" />
          </div>

          {selectedDistrictId && (
            <div className="p-2 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
              <div className="relative">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter upazila..."
                  className="w-full pl-7 pr-2 py-1.5 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-900 dark:text-zinc-100 focus:outline-none min-h-[36px]"
                />
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-2 space-y-2 touch-manipulation">
            {!selectedDistrictId ? (
              <div className="p-8 text-center text-xs text-zinc-400 font-mono">
                ← Select a District to inspect upazilas
              </div>
            ) : loadingUpazilas ? (
              <div className="p-4 text-center text-xs text-zinc-500 font-mono">Loading upazilas...</div>
            ) : filteredUpazilas.length === 0 ? (
              <div className="p-4 text-center text-xs text-zinc-500">No upazilas matched filter.</div>
            ) : (
              filteredUpazilas.map((upazila) => (
                <div
                  key={upazila.id}
                  className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 text-xs hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{upazila.nameEn}</span>
                    <span className="text-[11px] font-mono text-zinc-400">{upazila.nameBn}</span>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-zinc-500 flex-wrap gap-2">
                    <span>
                      Geo: {upazila.latitude?.toFixed(2)}, {upazila.longitude?.toFixed(2)}
                    </span>

                    <Link
                      href={`/admin/directory?upazilaId=${upazila.id}`}
                      className="text-zinc-700 dark:text-zinc-300 hover:underline flex items-center gap-1 font-sans font-medium min-h-[28px]"
                    >
                      <span>View Officers</span>
                      <ExternalLink size={11} />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
