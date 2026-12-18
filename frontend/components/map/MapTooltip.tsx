import React from 'react';
import { DistrictGeo } from '@/lib/bangladesh-geo';
import { useI18n } from '@/lib/i18n';

interface MapTooltipProps {
  district: DistrictGeo | null;
  count: number;
  topDepartment?: string | null;
  topDepartmentBn?: string | null;
  totalBribeAmount?: number;
  position: { x: number; y: number };
}

export function MapTooltip({
  district,
  count,
  topDepartment,
  topDepartmentBn,
  totalBribeAmount,
  position,
}: MapTooltipProps) {
  const { lang, t, toBanglaNumber } = useI18n();

  if (!district) return null;

  return (
    <div
      className="absolute pointer-events-none z-30 transition-all duration-75 bg-[#0B0F17]/95 border border-red-500/40 text-white p-3.5 rounded-xl shadow-2xl backdrop-blur-md min-w-[210px]"
      style={{
        left: `${position.x + 15}px`,
        top: `${position.y - 45}px`,
      }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 mb-2">
        <div>
          <h4 className="font-bold text-base text-white">
            {lang === 'bn' ? district.nameBn : district.nameEn}
          </h4>
          <span className="text-xs text-slate-400 font-mono">
            {lang === 'bn' ? district.divisionBn : district.divisionEn}{' '}
            {lang === 'bn' ? 'বিভাগ' : 'Division'}
          </span>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-xs sm:text-sm font-mono font-bold bg-red-500/20 text-red-400 border border-red-500/40">
          {toBanglaNumber(count)}
        </span>
      </div>

      <div className="space-y-1.5 text-xs sm:text-sm">
        <div>
          <div className="text-slate-400 text-xs">{t.mapTopSector}</div>
          <div className="font-semibold text-amber-400 truncate max-w-[200px] text-xs sm:text-sm">
            {lang === 'bn'
              ? topDepartmentBn || 'বিভিন্ন দপ্তর'
              : topDepartment || 'General Public Sector'}
          </div>
        </div>

        {totalBribeAmount !== undefined && totalBribeAmount > 0 && (
          <div className="pt-1.5 border-t border-white/10 flex items-center justify-between">
            <span className="text-slate-400 text-xs">
              {lang === 'bn' ? 'মোট নথিভুক্ত ঘুষ' : 'Total Bribery'}
            </span>
            <span className="font-mono font-bold text-emerald-400 text-xs sm:text-sm">
              ৳{toBanglaNumber(Number(totalBribeAmount).toLocaleString('en-IN'))}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

