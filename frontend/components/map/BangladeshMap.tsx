'use client';

import React, { useState, useMemo, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RotateCcw, MapIcon, MapPin } from 'lucide-react';
import { BANGLADESH_DISTRICTS, DistrictGeo } from '@/lib/bangladesh-geo';
import { useI18n } from '@/lib/i18n';
import { api } from '@/lib/api';
import { MapTooltip } from './MapTooltip';
import { Button } from '@/components/ui/Button';

interface BangladeshMapProps {
  selectedDistrict: string | null;
  onSelectDistrict: (districtName: string | null) => void;
  selectedDepartmentId?: string;
}

export function BangladeshMap({
  selectedDistrict,
  onSelectDistrict,
  selectedDepartmentId,
}: BangladeshMapProps) {
  const { lang, t, toBanglaNumber } = useI18n();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [hoveredDistrict, setHoveredDistrict] = useState<DistrictGeo | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [chosenDivision, setActiveDivision] = useState<string | null>(null);

  // Fetch heatmap data from backend (shares cache with HomePage)
  const { data: heatmapData } = useQuery({
    queryKey: ['heatmap', selectedDepartmentId],
    queryFn: () => api.getHeatmap(selectedDepartmentId),
    staleTime: 2 * 60 * 1000,
  });

  // Find selected district object to resolve Bengali name and division
  const selectedDistrictObj = useMemo(() => {
    if (!selectedDistrict) return null;
    const target = selectedDistrict.toLowerCase();
    return (
      BANGLADESH_DISTRICTS.find(
        (d) =>
          d.nameEn.toLowerCase() === target ||
          d.id.toLowerCase() === target ||
          d.nameBn === selectedDistrict
      ) || null
    );
  }, [selectedDistrict]);

  const activeDivision = selectedDistrictObj?.divisionEn ?? chosenDivision;

  // Aggregate points by district
  const districtStats = useMemo(() => {
    const map = new Map<
      string,
      { count: number; topDept: string | null; topDeptBn: string | null; totalBribe: number }
    >();

    if (heatmapData?.points && Array.isArray(heatmapData.points)) {
      heatmapData.points.forEach((point) => {
        const districtName = point.districtNameEn || point.nameEn || '';
        const matched = BANGLADESH_DISTRICTS.find(
          (d) =>
            districtName &&
            (d.nameEn.toLowerCase() === districtName.toLowerCase() ||
              d.id.toLowerCase() === districtName.toLowerCase() ||
              districtName.toLowerCase().includes(d.nameEn.toLowerCase()) ||
              d.nameEn.toLowerCase().includes(districtName.toLowerCase()))
        );

        const key = matched ? matched.id : (districtName.toLowerCase() || point.upazilaId);
        const current = map.get(key) || {
          count: 0,
          topDept: point.topDepartmentNameEn || point.topDepartment || null,
          topDeptBn: point.topDepartmentNameBn || point.topDepartmentBn || null,
          totalBribe: 0,
        };

        current.count += point.reportCount || 0;
        current.totalBribe += point.totalBribeAmount || 0;
        map.set(key, current);
      });
    }

    return map;
  }, [heatmapData]);

  const divisions = [
    { en: 'Dhaka', bn: 'ঢাকা' },
    { en: 'Chittagong', bn: 'চট্টগ্রাম' },
    { en: 'Rajshahi', bn: 'রাজশাহী' },
    { en: 'Khulna', bn: 'খুলনা' },
    { en: 'Barishal', bn: 'বরিশাল' },
    { en: 'Sylhet', bn: 'সিলেট' },
    { en: 'Rangpur', bn: 'রংপুর' },
    { en: 'Mymensingh', bn: 'ময়মনসিংহ' },
  ];

  const handleMouseMove = (e: React.MouseEvent, district: DistrictGeo) => {
    const rect =
      mapContainerRef.current?.getBoundingClientRect() ??
      e.currentTarget.closest('svg')?.getBoundingClientRect();
    if (rect) {
      setTooltipPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
      setContainerSize({
        width: rect.width,
        height: rect.height,
      });
    }
    setHoveredDistrict(district);
  };

  const handleDistrictClick = (district: DistrictGeo) => {
    const isAlreadySelected =
      selectedDistrict?.toLowerCase() === district.nameEn.toLowerCase() ||
      selectedDistrict?.toLowerCase() === district.id.toLowerCase();

    if (isAlreadySelected) {
      onSelectDistrict(null);
      setActiveDivision(null);
    } else {
      onSelectDistrict(district.nameEn);
      setActiveDivision(district.divisionEn);
    }
  };

  const handleResetMap = () => {
    onSelectDistrict(null);
    setActiveDivision(null);
  };

  /**
   * Standard Cartographic Choropleth Scale based on Incident Count:
   * - 0 reports: Neutral base polygon (CSS handled)
   * - 1 - 2 reports: Soft yellow-gold (#eab308)
   * - 3 - 5 reports: Vivid amber-orange (#f97316)
   * - 6 - 9 reports: Intense vermilion-red (#dc2626)
   * - 10+ reports: Deep critical crimson (#991b1b)
   */
  const getDistrictFill = (district: DistrictGeo, isSelected: boolean, isHovered: boolean, count: number) => {
    if (isSelected) {
      return '#ef4444'; // Signal crimson for selected
    }

    if (isHovered) {
      return '#0284c7'; // Vibrant sky blue on hover
    }

    if (count >= 10) return '#991b1b'; // Tier 4: Critical Hotspot
    if (count >= 6) return '#dc2626';  // Tier 3: High
    if (count >= 3) return '#f97316';  // Tier 2: Moderate
    if (count >= 1) return '#eab308';  // Tier 1: Low

    return undefined; // Tier 0: Handled by dual-theme CSS
  };

  return (
    <div className="relative rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 p-4 sm:p-6 overflow-hidden shadow-sm dark:shadow-2xl transition-colors">
      {/* Background Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Header (Clean & Uncrowded) */}
      <div className="mb-4 z-10 relative">
        <div className="flex items-center gap-2">
          <MapIcon className="w-5 h-5 text-emerald-700 dark:text-emerald-300" />
          <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white tracking-tight">
            {t.mapTitle}
          </h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.mapSubtitle}</p>
      </div>

      {/* Filtered District & Reset Bar (Positioned cleanly right above division pills) */}
      {selectedDistrictObj && (
        <div className="flex items-center justify-between gap-2 p-2.5 sm:px-3.5 mb-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 z-10 relative animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-full bg-red-500/15 flex items-center justify-center shrink-0">
              <MapPin className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
            </div>
            <div className="text-xs truncate">
              <span className="text-slate-600 dark:text-slate-300 font-medium">
                {t.mapActiveDistrict}{' '}
              </span>
              <span className="font-bold text-red-600 dark:text-red-400">
                {lang === 'bn' ? selectedDistrictObj.nameBn : selectedDistrictObj.nameEn}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-1.5 hidden sm:inline">
                ({lang === 'bn' ? `${selectedDistrictObj.divisionBn} বিভাগ` : `${selectedDistrictObj.divisionEn} Division`})
              </span>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleResetMap}
            className="text-xs h-7 px-2.5 shrink-0 whitespace-nowrap bg-white dark:bg-[#1a2335] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1 text-slate-500 dark:text-slate-400" />
            <span>{t.mapResetSelection}</span>
          </Button>
        </div>
      )}

      {/* Division Selector Pills */}
      <div className="flex flex-wrap gap-1.5 mb-4 z-10 relative">
        <button
          onClick={() => {
            setActiveDivision(null);
            onSelectDistrict(null);
          }}
          className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
            activeDivision === null
              ? 'bg-emerald-800 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-[#131929] text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/5'
          }`}
        >
          {lang === 'bn' ? 'সমগ্র দেশ' : 'All Divisions'}
        </button>
        {divisions.map((div) => {
          const isDivActive = activeDivision === div.en;
          return (
            <button
              key={div.en}
              onClick={() => {
                const nextDiv = isDivActive ? null : div.en;
                setActiveDivision(nextDiv);
                // If user clicks a different division, clear district filter if it belongs elsewhere
                if (selectedDistrictObj && selectedDistrictObj.divisionEn !== div.en) {
                  onSelectDistrict(null);
                }
              }}
              className={`text-xs sm:text-sm px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                isDivActive
                  ? 'bg-slate-800 dark:bg-slate-700 text-white border border-slate-700 dark:border-white/20 shadow-sm'
                  : 'bg-slate-100 dark:bg-[#131929] text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/5'
              }`}
            >
              {lang === 'bn' ? div.bn : div.en}
            </button>
          );
        })}
      </div>

      {/* MapSVG-Style Interactive Vector Polygon Map (Fluid Responsive Viewport Scaling) */}
      <div
        ref={mapContainerRef}
        className="relative w-full min-h-[440px] sm:min-h-[560px] md:min-h-[640px] lg:min-h-[720px] xl:min-h-[780px] max-h-[840px] flex items-center justify-center select-none py-2"
        onMouseLeave={() => setHoveredDistrict(null)}
      >
        <svg
          viewBox="0 0 600 740"
          className="w-full h-full max-h-[820px] filter drop-shadow-[0_8px_30px_rgba(0,0,0,0.1)] dark:drop-shadow-[0_12px_40px_rgba(0,0,0,0.65)] transition-all duration-300"
        >
          <defs>
            {/* Hotspot Radar Glow Filter */}
            <filter id="vectorHotspotGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Radial Gradient for Active Hotspot Beacons */}
            <radialGradient id="hotspotPulseGrad">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#ef4444" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* 1. All 64 Geographic District Polygons */}
          <g>
            {BANGLADESH_DISTRICTS.map((district) => {
              const stats = districtStats.get(district.id);
              const count = stats?.count || 0;
              const isSelected =
                selectedDistrict?.toLowerCase() === district.nameEn.toLowerCase() ||
                selectedDistrict?.toLowerCase() === district.id.toLowerCase();
              const isHovered = hoveredDistrict?.id === district.id;
              const isDimmed = activeDivision !== null && activeDivision !== district.divisionEn;
              const customFill = getDistrictFill(district, isSelected, isHovered, count);

              return (
                <path
                  key={`poly-${district.id}`}
                  d={district.path}
                  fill={customFill}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={(lang==='bn'?district.nameBn:district.nameEn)+' · '+toBanglaNumber(count)}
                  onKeyDown={e=>{
                    if(e.key==='Enter'||e.key===' '){
                      e.preventDefault();
                      handleDistrictClick(district);
                    }
                  }}
                  onClick={() => handleDistrictClick(district)}
                  onMouseEnter={(e) => handleMouseMove(e, district)}
                  onMouseMove={(e) => handleMouseMove(e, district)}
                  className={`transition-all duration-150 cursor-pointer ${
                    !customFill
                      ? 'fill-emerald-100 dark:fill-[#1a2335] hover:fill-sky-400 dark:hover:fill-sky-600'
                      : ''
                  } ${
                    isSelected
                      ? 'stroke-white stroke-[2.5] z-30 drop-shadow-md'
                      : isHovered
                      ? 'stroke-white dark:stroke-sky-300 stroke-[2] z-20 drop-shadow-md'
                      : 'stroke-white dark:stroke-[#0e1420] stroke-[1]'
                  } ${
                    isDimmed ? 'opacity-25' : 'opacity-100'
                  }`}
                  filter={isSelected || (isHovered && count > 0) ? 'url(#vectorHotspotGlow)' : undefined}
                />
              );
            })}
          </g>

          {/* 2. Hotspot Radar Beacons & Incident Badges */}
          <g className="pointer-events-none">
            {BANGLADESH_DISTRICTS.map((district) => {
              const stats = districtStats.get(district.id);
              const count = stats?.count || 0;
              if (count === 0) return null;

              const isSelected =
                selectedDistrict?.toLowerCase() === district.nameEn.toLowerCase() ||
                selectedDistrict?.toLowerCase() === district.id.toLowerCase();
              const isHovered = hoveredDistrict?.id === district.id;
              const isDimmed = activeDivision !== null && activeDivision !== district.divisionEn;

              return (
                <g
                  key={`beacon-${district.id}`}
                  className={`transition-opacity duration-200 ${isDimmed ? 'opacity-20' : 'opacity-100'}`}
                >
                  {/* Pulsing Radar Ring */}
                  <circle
                    cx={district.x}
                    cy={district.y - 3}
                    r={isSelected || isHovered ? 18 : 13}
                    fill="url(#hotspotPulseGrad)"
                    className="animate-pulse"
                  />
                  <circle
                    cx={district.x}
                    cy={district.y - 3}
                    r={isSelected || isHovered ? 13 : 9}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={isSelected ? 2 : 1}
                    strokeDasharray={isSelected ? '2 2' : 'none'}
                    opacity="0.8"
                  />

                  {/* Incident Counter Pill */}
                  <g transform={`translate(${district.x - (count > 9 ? 10 : 8)}, ${district.y - 9})`}>
                    <rect
                      x="0"
                      y="0"
                      width={count > 9 ? 20 : 16}
                      height="12"
                      rx="6"
                      fill={count >= 10 ? '#7f1d1d' : count >= 6 ? '#b91c1c' : '#ea580c'}
                      stroke="#ffffff"
                      strokeWidth="1.2"
                      className="shadow-sm"
                    />
                    <text
                      x={count > 9 ? 10 : 8}
                      y="9"
                      textAnchor="middle"
                      className="text-[8px] font-mono font-black fill-white"
                    >
                      {toBanglaNumber(count)}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>

          {/* 3. District Name Labels (Rendered for ALL 64 Districts) */}
          <g className="pointer-events-none select-none">
            {BANGLADESH_DISTRICTS.map((district) => {
              const stats = districtStats.get(district.id);
              const count = stats?.count || 0;
              const isSelected =
                selectedDistrict?.toLowerCase() === district.nameEn.toLowerCase() ||
                selectedDistrict?.toLowerCase() === district.id.toLowerCase();
              const isHovered = hoveredDistrict?.id === district.id;
              const isDimmed = activeDivision !== null && activeDivision !== district.divisionEn;

              // Text position: slightly below centroid if incident badge is present
              const textY = count > 0 ? district.y + 11 : district.y + 3;

              return (
                <text
                  key={`label-${district.id}`}
                  x={district.x}
                  y={textY}
                  textAnchor="middle"
                  className={`font-sans tracking-tight transition-all duration-150 ${
                    isHovered
                      ? 'fill-white font-black text-[12px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]'
                      : isSelected
                      ? 'fill-white font-extrabold text-[11px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]'
                      : count >= 6
                      ? 'fill-white font-bold text-[9px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]'
                      : count > 0
                      ? 'fill-slate-950 dark:fill-white font-bold text-[8.5px] drop-shadow-sm'
                      : 'fill-slate-700 dark:fill-slate-300 font-semibold text-[8px]'
                  } ${isDimmed ? 'opacity-25' : 'opacity-100'}`}
                >
                  {lang === 'bn' ? district.nameBn : district.nameEn}
                </text>
              );
            })}
          </g>
        </svg>

        {/* Floating Tooltip */}
        {hoveredDistrict && (
          <MapTooltip
            district={hoveredDistrict}
            count={districtStats.get(hoveredDistrict.id)?.count || 0}
            topDepartment={districtStats.get(hoveredDistrict.id)?.topDept}
            topDepartmentBn={districtStats.get(hoveredDistrict.id)?.topDeptBn}
            totalBribeAmount={districtStats.get(hoveredDistrict.id)?.totalBribe}
            position={tooltipPos}
            containerSize={containerSize}
          />
        )}
      </div>

      {/* Accurate Standard Heatmap Scale Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="font-bold text-slate-700 dark:text-slate-300 text-xs sm:text-sm">
            {lang === 'bn' ? 'অভিযোগের মাত্রা:' : 'Heatmap Scale:'}
          </span>
          
          {/* 0 Reports */}
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm bg-emerald-100 dark:bg-[#1a2335] border border-slate-300 dark:border-slate-700" />
            <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {toBanglaNumber(0)} {lang === 'bn' ? '(শান্ত)' : '(Quiet)'}
            </span>
          </div>

          {/* 1 - 2 Reports */}
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm bg-[#eab308]" />
            <span className="text-xs sm:text-sm text-amber-700 dark:text-amber-300 font-medium">
              {toBanglaNumber('1-2')} {lang === 'bn' ? '(স্বল্প)' : '(Low)'}
            </span>
          </div>

          {/* 3 - 5 Reports */}
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm bg-[#f97316]" />
            <span className="text-xs sm:text-sm text-orange-700 dark:text-orange-300 font-medium">
              {toBanglaNumber('3-5')} {lang === 'bn' ? '(মাঝারি)' : '(Mod)'}
            </span>
          </div>

          {/* 6 - 9 Reports */}
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm bg-[#dc2626]" />
            <span className="text-xs sm:text-sm text-red-600 dark:text-red-400 font-semibold">
              {toBanglaNumber('6-9')} {lang === 'bn' ? '(উচ্চ)' : '(High)'}
            </span>
          </div>

          {/* 10+ Reports */}
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm bg-[#991b1b] shadow-sm shadow-red-600/50 animate-pulse" />
            <span className="text-xs sm:text-sm text-red-700 dark:text-red-400 font-bold">
              {toBanglaNumber('10+')} {lang === 'bn' ? '(হটস্পট)' : '(Hotspot)'}
            </span>
          </div>
        </div>

        <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-mono font-bold">
          {toBanglaNumber(heatmapData?.meta?.totalReports || 0)} {lang === 'bn' ? 'টি মোট অভিযোগ' : 'total incidents'}
        </div>
      </div>
    </div>
  );
}
